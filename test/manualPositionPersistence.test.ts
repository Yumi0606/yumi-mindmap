import { expect, it } from "vitest";
import { parseMindMap } from "../webview/sync/parser";
import { serializeMindMap } from "../webview/sync/serializer";
import { computeLayout } from "../webview/layout/layoutEngine";

it("ignores legacy coordinates and removes only position data on save", () => {
	const md = "---\ntags: [topic]\nmindmap:\n  nodes:\n    ^pin: { pos: [420, -180], width: 222, folded: true }\n---\n# Root\n## A ^pin\n- child\n";
	const model = parseMindMap(md, "test");
	computeLayout(model.root);
	const a = model.root.children[0];
	expect(a.layout!.x).not.toBe(420);
	expect(a.layout!.w).toBe(222);
	expect(a.folded).toBe(true);
	const out = serializeMindMap(model);
	expect(out).not.toContain("pos:");
	expect(out).toContain("tags: [topic]");
	expect(out).toContain("^pin: { folded: true, width: 222 }");
	expect(out).toContain("- child");
});
