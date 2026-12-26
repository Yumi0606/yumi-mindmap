const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

async function check(browser, layoutMode) {
	const page = await browser.newPage({ viewport: {width: 1500, height: 850} });
	page.setDefaultTimeout(4000);
	const errors = [];
	page.on("pageerror", error => errors.push(error.message));
	await page.setContent('<div class="mindmap-view-container"></div>');
	await page.addStyleTag({ path: "media/mindmap.css" });
	await page.evaluate(() => {
		window.writes = [];
		window.acquireVsCodeApi = () => ({
			getState: () => window.saved,
			setState: s => window.saved = s,
			postMessage: m => { if (m.type === "writeDocument") writes.push(m.text); },
		});
	});
	await page.addScriptTag({ path: "media/webview.js" });
	const text = "# 根\n- 流体仿真基础知识的详细说明与计算方法\n  - 子节点\n- 短句\n- 另一组\n";
	await page.evaluate(({layoutMode,text}) => {
		window.postMessage({type:"setConfig",config:{layoutMode,headingDepth:0,writeDebounceMs:400,animationNodeThreshold:500,showRelations:true}});
		window.postMessage({type:"setDocument",text,title:"示例",version:1});
	}, {layoutMode,text});
	const frame = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
	const settle = async () => {
		await frame();
		await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
	};
	const flush = async () => {
		await page.evaluate(() => window.dispatchEvent(new MessageEvent("message",{data:{type:"command",name:"flushWrite"}})));
		return page.evaluate(() => writes);
	};
	const node = label => page.locator(".mm-nodes > .mm-node").filter({hasText:label});
	const rect = label => node(label).locator(".mm-node-rect").evaluate(el => {const {x,y,width,height}=el.getBoundingClientRect();return {x,y,width,height};});
	const handle = label => node(label).locator(".mm-resize-handle").boundingBox();
	const center = b => [b.x+b.width/2,b.y+b.height/2];
	const mouse = page.mouse;
	const drag = async (b,x,y) => {
		await mouse.move(...center(b));
		await mouse.down();
		await mouse.move(x,y,{steps:6});
		await frame();
	};
	const release = async () => { await mouse.up(); await settle(); };
	const button = async name => { await page.getByTitle(name,{exact:true}).click(); await settle(); };
	await node("流体").waitFor();
	await settle();
	const before = await rect("流体");
	const child = await rect("子节点");
	const [x,y] = center(await handle("流体"));
	const dir = x < before.x + before.width/2 ? -1 : 1;
	await drag(await handle("流体"),x-dir*130,y);
	const preview = await rect("流体");
	assert(preview.height > before.height,"live wrapping");
	assert.notDeepEqual(await rect("子节点"),child,"live child layout");
	assert.equal((await flush()).length,0,"no preview writes");
	await release();
	assert.deepEqual(await rect("流体"),preview,"no release jump");
	assert.equal((await flush()).length,1);
	await button("撤销");
	assert.deepEqual(await rect("流体"),before,"first resize undo");
	await button("重做");
	assert.deepEqual(await rect("流体"),preview);
	await button("撤销");
	const short = await rect("短句");
	const [sx,sy] = center(await handle("短句"));
	const grow = sx < short.x+short.width/2 ? -1 : 1;
	await drag(await handle("短句"),sx+grow*80,sy);
	await release();
	const wide = await rect("短句");
	assert(wide.width > short.width+70,"fixed width survives release");
	await drag(await handle("短句"),sx+grow*145,sy);
	await page.keyboard.press("Escape");
	await release();
	assert.deepEqual(await rect("短句"),wide,"Escape restores committed width");
	await node("短句").click({button:"right"});
	await page.getByText("恢复自动宽度",{exact:true}).click();
	await settle();
	assert.deepEqual(await rect("短句"),short);
	const count = (await flush()).length;
	// Releasing outside the editor must cancel an unfinished width preview.
	await drag(await handle("短句"),sx+grow*50,sy);
	await mouse.move(-8,sy);
	await release();
	assert.deepEqual(await rect("短句"),short);
	assert.equal((await flush()).length,count);
	await page.keyboard.down("Alt");
	await drag(await rect("流体"),300,160);
	assert.equal(await page.locator(".mm-ghost .mm-node").count(),2);
	await release();
	await page.keyboard.up("Alt");
	assert.equal((await flush()).length,count,"blank drop cancelled");
	await drag(await rect("流体"),...center(await rect("子节点")));
	await release();
	assert.equal((await flush()).length,count,"descendant drop cancelled");
	await drag(await rect("流体"),...center(await rect("短句")));
	await release();
	assert.match((await flush()).at(-1),/- 短句\n  - 流体.*\n    - 子节点/);
	await button("撤销");
	assert.equal((await flush()).at(-1),text);
	const destination = await rect("短句");
	const down = layoutMode === "down";
	await drag(await rect("另一组"),destination.x+destination.width*(down ? 0.1 : 0.5),destination.y+destination.height*(down ? 0.5 : 0.1));
	await release();
	assert.match((await flush()).at(-1),/- 另一组\n- 短句/);
	// Click slightly off-center and reuse the same screen pixel throughout.
	const branches = Array.from({length: 6}, (_, i) =>
		"- 组" + i + "\n" + ["甲","乙","丙","丁"].map(t => "  - " + t + "\n").join(""));
	await page.evaluate(text => window.dispatchEvent(new MessageEvent("message", {
		data: { type: "setDocument", version: 2, title: "示例", text },
	})), "# 根\n" + branches.join(""));
	await button("定位中心主题");
	const badge = node("组0").locator(".mm-fold-badge");
	const point = () => badge.evaluate(el => {
		const m = el.getScreenCTM();
		return [m.e,m.f];
	});
	for (const zoom of [false,true]) {
		if (zoom) {
			await mouse.move(750,425);
			await page.keyboard.down("Control");
			await mouse.wheel(0,100);
			await page.keyboard.up("Control");
			await settle();
		}
		const [bx,by] = await point();
		const checkAnchor = async () => {
			const [px,py] = await point();
			assert(Math.hypot(bx-px,by-py)<0.5, layoutMode+" badge moved "+[bx,by]+" -> "+[px,py]);
		};
		for (let i=0; i<4; i++) {
			await mouse.click(bx+2,by-1);
			await frame();
			await checkAnchor();
			assert.equal(await badge.evaluate(el => el.classList.contains("mm-fold-badge-folded")), i%2===0);
		}
		await settle();
		await checkAnchor();
	}

	assert.deepEqual(errors,[]);
	console.log(layoutMode,"passed");
	await page.close();
}

(async () => {
	const browser = await chromium.launch({channel:"msedge",headless:true});
	try {
		for (const layout of ["right-only","left-only","balanced","down"]) await check(browser,layout);
	} finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode=1;});
