import {expect,it} from "vitest";
import {parseMindMap} from "../webview/sync/parser";
import {wrapText} from "../webview/model/textWrap";
import {computeLayout,DEFAULT_LAYOUT_CONFIG} from "../webview/layout/layoutEngine";

it("keeps the last node in Windows files",()=>{
 const {root}=parseMindMap("# 测试\r\n- 一\r\n- 二\r\n","root");
 expect(root.children.map(n=>n.text)).toEqual(["一","二"]);
});
it("wraps Chinese without inserting spaces",()=>{
 const lines=wrapText("流体仿真知识树",6);
 expect(lines.map(l=>l.map(t=>(t.spaceBefore?" ":"")+t.text).join(""))).toEqual(["流体仿","真知识","树"]);
});
it("places downward children below their parents",()=>{
 const {root}=parseMindMap("# 测试\n- 一\n- 二","root");
 computeLayout(root,{...DEFAULT_LAYOUT_CONFIG,mode:"down"});
 expect(root.children[0].layout!.y).toBeGreaterThan(root.layout!.h);
 expect(root.children[0].layout!.x).toBeLessThan(root.children[1].layout!.x);
});
