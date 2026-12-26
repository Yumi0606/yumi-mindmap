import { MindNode } from "../model/types";

export interface NodeMeta {
	folded?: boolean;
	width?: number;
	/** Durable twin of `MindNode.externalRelationTarget` — see that field's doc comment (model/types.ts) for why a cross-doc relation target needs frontmatter persistence instead of a recomputed-on-parse flag like `isRelationTarget`. */
	externalRef?: boolean;
	/** Durable twin of `MindNode.statusBadge` — a plain string, not `BadgeKey`, so a value written by a newer plugin version round-trips even if this version's `BADGE_DEFS` (model/statusBadges.ts) doesn't recognize it yet. */
	badge?: string;
}

export interface MindmapFrontmatterData {
	nodes: Record<string, NodeMeta>; // keyed by block id, without the leading '^'
}

function hasMeta(meta: NodeMeta): boolean {
	return meta.folded === true || meta.width !== undefined || meta.externalRef === true || meta.badge !== undefined;
}

/**
 * True if a node currently has metadata worth persisting: R13 fold state,
 * drag-resized width, or one of two relation-target
 * cases that otherwise have no fold/pos/width of their own (so
 * `collectMeta`'s frontmatter entry for them would be empty and get
 * filtered out by `hasMeta` — only the plain ` ^blockid` line suffix,
 * written by `serializeNode` off this same predicate, is what actually
 * needs to survive):
 * - `isRelationTarget` (R1a item 2) — a *same-doc* relation's target,
 *   re-derived from scratch on every parse by `model/relations.ts`'s
 *   `resolveRelations` scanning this file's own link text. Self-justifying
 *   every time, so no frontmatter storage is needed for it.
 * - `externalRelationTarget` (R4 durability fix) — a *cross-doc* relation's
 *   target, authored by another file. Nothing in *this* file's own content
 *   re-derives that fact on parse, so unlike `isRelationTarget` it can't
 *   just be recomputed — it's loaded from/written to this file's own
 *   `mindmap:` frontmatter (`NodeMeta.externalRef`) instead, the same
 *   durability mechanism `folded`/`pos`/`width` already use. This is a
 *   separate field rather than a reuse of `isRelationTarget` specifically
 *   because `resolveRelations` unconditionally resets `isRelationTarget` to
 *   `false` at the start of every walk before re-deriving it — reusing that
 *   field would have a frontmatter-loaded `true` stomped the moment
 *   `resolveRelations` next runs, before anything else could act on it.
 */
export function nodeHasPersistableMeta(node: MindNode): boolean {
	return (
		node.folded === true ||
		node.manualWidth !== undefined ||
		node.isRelationTarget === true ||
		node.externalRelationTarget === true ||
		node.statusBadge !== undefined
	);
}

const SYNTHETIC_ID_RE = /^n\d+$/;

export function isSyntheticId(id: string): boolean {
	return SYNTHETIC_ID_RE.test(id);
}

/**
 * Mints a fresh persistent block id. Injectable so tests can get
 * deterministic output instead of `Math.random()`.
 */
export function defaultMintBlockId(): string {
	return "m" + Math.random().toString(36).slice(2, 10);
}

/** Runtime ids key the DOM, selection and undo operations. Mint only the Markdown suffix. */
export function ensurePersistentIds(root: MindNode, byId: Map<string, MindNode>, mint = defaultMintBlockId): void {
	const used = new Set(byId.keys());
	for (const n of byId.values()) if (n.blockId) used.add(n.blockId);
	const walk = (node: MindNode) => {
		if (!node.blockId && nodeHasPersistableMeta(node) && isSyntheticId(node.id)) {
			let id = mint();
			while (used.has(id)) id = mint();
			node.blockId = id;
			used.add(id);
		}
		node.children.forEach(walk);
	};
	walk(root);
}

export function forcePersistentId(node: MindNode, byId: Map<string, MindNode>, mint = defaultMintBlockId): string {
	if (node.blockId) return node.blockId;
	if (!isSyntheticId(node.id)) return node.id;
	let id = mint();
	while (findByBlockId(byId, id)) id = mint();
	return node.blockId = id;
}

export function findByBlockId(byId: Map<string, MindNode>, id: string): MindNode | undefined {
	const direct = byId.get(id);
	if (direct) return direct;
	for (const node of byId.values()) if (node.blockId === id) return node;
	return undefined;
}

const MINDMAP_LINE_RE = /^mindmap:\s*$/;
const NODES_LINE_RE = /^ {2}nodes:\s*$/;
const NODE_ENTRY_RE = /^ {4}\^([A-Za-z0-9_-]+):\s*\{([^}]*)\}\s*$/;
const WIDTH_RE = /\bwidth:\s*(-?\d+(?:\.\d+)?)/;
const EXTERNAL_REF_RE = /\bexternalRef:\s*true\b/;
const BADGE_RE = /\bbadge:\s*([A-Za-z0-9_-]+)\b/;

/**
 * Reads our `mindmap:` subtree out of a raw frontmatter block (verbatim
 * text between `---` delimiters, delimiters included) without parsing or
 * touching any other key — see DECISIONS.md ("surgical text patching, not
 * full YAML round-trip") for why.
 */
export function extractMindmapData(frontmatterRaw: string | null): MindmapFrontmatterData {
	const nodes: Record<string, NodeMeta> = {};
	if (!frontmatterRaw) return { nodes };

	const lines = frontmatterRaw.split(/\r?\n/);
	let inMindmap = false;
	let inNodes = false;
	for (const line of lines) {
		if (MINDMAP_LINE_RE.test(line)) {
			inMindmap = true;
			inNodes = false;
			continue;
		}
		if (inMindmap && /^\S/.test(line)) {
			inMindmap = false;
			inNodes = false;
		}
		if (!inMindmap) continue;
		if (NODES_LINE_RE.test(line)) {
			inNodes = true;
			continue;
		}
		if (inNodes) {
			const m = NODE_ENTRY_RE.exec(line);
			if (m) {
				const [, id, body] = m;
				const meta: NodeMeta = {};
				if (/\bfolded:\s*true\b/.test(body)) meta.folded = true;
				const widthMatch = WIDTH_RE.exec(body);
				if (widthMatch && Number.isFinite(+widthMatch[1]) && +widthMatch[1] > 0) meta.width = +widthMatch[1];
				if (EXTERNAL_REF_RE.test(body)) meta.externalRef = true;
				const badgeMatch = BADGE_RE.exec(body);
				if (badgeMatch) meta.badge = badgeMatch[1];
				if (hasMeta(meta)) nodes[id] = meta;
			}
		}
	}
	return { nodes };
}

/** Applies extracted metadata onto the freshly-parsed tree by block id (nodes without a matching id, e.g. new/unpersisted ones, are untouched). */
export function applyMindmapDataToTree(byId: Map<string, MindNode>, data: MindmapFrontmatterData): void {
	for (const [id, meta] of Object.entries(data.nodes)) {
		const node = byId.get(id);
		if (!node) continue;
		if (meta.folded) node.folded = true;
		if (meta.width !== undefined) node.manualWidth = meta.width;
		if (meta.externalRef) node.externalRelationTarget = true;
		if (meta.badge !== undefined) node.statusBadge = meta.badge;
	}
}

/**
 * Builds new frontmatter text with our `mindmap:` subtree replaced,
 * inserted, or removed — every other key is left byte-identical. Returns
 * null when there's neither metadata to write nor pre-existing frontmatter
 * to preserve.
 */
export function applyMindmapData(existingFrontmatterRaw: string | null, data: MindmapFrontmatterData): string | null {
	const entries = Object.entries(data.nodes).filter(([, meta]) => hasMeta(meta));
	const ourBlockLines: string[] = [];
	if (entries.length > 0) {
		ourBlockLines.push("mindmap:");
		ourBlockLines.push("  nodes:");
		for (const [id, meta] of entries) {
			const parts: string[] = [];
			if (meta.folded) parts.push("folded: true");
			if (meta.width !== undefined) parts.push(`width: ${meta.width}`);
			if (meta.externalRef) parts.push("externalRef: true");
			if (meta.badge !== undefined) parts.push(`badge: ${meta.badge}`);
			ourBlockLines.push(`    ^${id}: { ${parts.join(", ")} }`);
		}
	}

	if (!existingFrontmatterRaw) {
		if (ourBlockLines.length === 0) return null;
		return ["---", ...ourBlockLines, "---"].join("\n");
	}

	const lines = existingFrontmatterRaw.split(/\r?\n/);
	const result: string[] = [];
	let i = 0;
	let replaced = false;
	while (i < lines.length) {
		const line = lines[i];
		if (MINDMAP_LINE_RE.test(line)) {
			i++;
			while (i < lines.length && (lines[i] === "" || /^\s/.test(lines[i]))) i++;
			if (ourBlockLines.length > 0) {
				result.push(...ourBlockLines);
				replaced = true;
			}
			continue;
		}
		result.push(line);
		i++;
	}

	if (!replaced && ourBlockLines.length > 0) {
		// No existing mindmap: key — insert right after the opening delimiter.
		result.splice(1, 0, ...ourBlockLines);
	}

	// Nothing left besides the delimiters -> drop the frontmatter block entirely.
	if (result.every((l) => l === "---")) return null;

	return result.join("\n");
}
