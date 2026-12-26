import { expect, it } from "vitest";
import { Controller } from "../webview/controller/Controller";
import { parseMindMap } from "../webview/sync/parser";
import { serializeMindMap } from "../webview/sync/serializer";
import { ensurePersistentIds } from "../webview/sync/metadata";
import { computeLayout, DEFAULT_LAYOUT_CONFIG } from "../webview/layout/layoutEngine";

it.each(["right-only","left-only","balanced","down"] as const)("moves a subtree as one unit in %s",mode=>{
	const m=parseMindMap("# Root\n- A\n  - child\n- B\n","test");
	const c=new Controller(m);
	const [a,b]=m.root.children;
	const child=a.children[0];
	c.moveNode(a.id,child.id);
	expect(c.canUndo()).toBe(false);
	c.moveNode(a.id,b.id);
	computeLayout(m.root,{...DEFAULT_LAYOUT_CONFIG,mode});
	expect(child.parent).toBe(a);
	expect(child.depth).toBe(3);
	expect(a.parent).toBe(b);
	expect(child.layout).toBeDefined();
	c.undo();
	expect(a.parent).toBe(m.root);
	expect(child.depth).toBe(2);
	c.redo();
	expect(a.parent).toBe(b);
});

it("undo and redo survive first resize, serialization and node recreation",()=>{
	const m=parseMindMap("# Root\n","test");
	const c=new Controller(m);
	c.addChildToSelected();
	const a=m.root.children[0];
	const id=a.id;
	c.setManualWidth(id,320);
	ensurePersistentIds(m.root,m.byId);
	expect(a.id).toBe(id);
	expect(serializeMindMap(m)).toContain("width: 320");
	c.undo();
	expect(a.manualWidth).toBeUndefined();
	c.undo();
	expect(m.byId.has(id)).toBe(false);
	c.redo();
	c.redo();
	expect(m.byId.get(id)?.manualWidth).toBe(320);
});

it("preserves root width across reopening",()=>{
	const m=parseMindMap("# Root\n- A","test");
	new Controller(m).setManualWidth(m.root.id,320);
	ensurePersistentIds(m.root,m.byId);
	expect(parseMindMap(serializeMindMap(m),"test").root.manualWidth).toBe(320);
});

it("unfolds a drop destination and restores its folded state with one undo",()=>{
	const m=parseMindMap("# Root\n- A\n- B\n  - C\n","test");
	const c=new Controller(m);
	const [a,b]=m.root.children;
	b.folded=true;
	c.moveNode(a.id,b.id);
	expect(b.folded).toBe(false);
	expect(b.children[1]).toBe(a);
	c.undo();
	expect(b.folded).toBe(true);
	expect(m.root.children[0]).toBe(a);
});
