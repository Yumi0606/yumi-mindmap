import { LinkKind, parseTextSegments } from "./links";

export interface WordToken {
	text: string;
	link: { kind: LinkKind; target: string } | null;
	/** Whether a single space precedes this token when re-joined onto its line (false for the first token on a line). */
	spaceBefore: boolean;
}

/** Approximate half-width units, shared by layout and SVG rendering. */
function units(text: string): number {
	let n = 0;
	for (const ch of text) n += /[\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff01-\uff60]|\p{Extended_Pictographic}/u.test(ch) ? 2 : 1;
	return n;
}

function tokenize(text: string): WordToken[] {
	const segments = parseTextSegments(text);
	const tokens: WordToken[] = [];
	for (const seg of segments) {
		for (const word of seg.text.split(/\s+/)) {
			if (word.length === 0) continue;
			// Preserve actual spaces, but allow breaks within Chinese sentences.
			const pieces = word.match(/[「『（【《“]*(?:[a-zA-Z0-9_.+-]+|.)[，。、：；！？）】》」』”]*/gu) ?? [word];
			const parts = /[\u2e80-\u9fff]/u.test(word) ? pieces : [word];
			parts.forEach((part, i) => tokens.push({ text: part, link: seg.link, spaceBefore: i === 0 && tokens.length > 0 }));
		}
	}
	return tokens;
}

/**
 * Greedy word-wrap: packs tokens onto a line while the running character
 * count (each word plus one space before it, except the first on a line)
 * stays within `maxCharsPerLine`. A single token longer than the limit is
 * left whole on its own line rather than hyphenated — out of scope (not
 * requested; real complexity for an edge case a user is unlikely to hit).
 */
export function wrapTokens(tokens: WordToken[], maxCharsPerLine: number): WordToken[][] {
	if (tokens.length === 0) return [[]];
	const limit = Math.max(1, maxCharsPerLine);
	const lines: WordToken[][] = [];
	let current: WordToken[] = [];
	let currentLen = 0;
	for (const tok of tokens) {
		const isFirstOnLine = current.length === 0;
		const addLen = units(tok.text) + (!isFirstOnLine && tok.spaceBefore ? 1 : 0);
		if (!isFirstOnLine && currentLen + addLen > limit) {
			lines.push(current);
			current = [{ ...tok, spaceBefore: false }];
			currentLen = units(tok.text);
		} else {
			current.push(isFirstOnLine ? { ...tok, spaceBefore: false } : tok);
			currentLen += addLen;
		}
	}
	lines.push(current);
	return lines;
}

export function wrapText(text: string, maxCharsPerLine: number, fixed = false): WordToken[][] {
	const tokens = tokenize(text);
	if (!fixed) return wrapTokens(tokens, maxCharsPerLine);
	// A manually narrowed node must also fit long API names and link labels.
	const parts = tokens.flatMap(token => {
		if (units(token.text) <= maxCharsPerLine) return [token];
		return Array.from(token.text, (ch, i) => ({
			text: ch, link: token.link, spaceBefore: i === 0 && token.spaceBefore,
		}));
	});
	return wrapTokens(parts, maxCharsPerLine);
}

/** Character length of a line as it would actually be displayed (words + one space between each). */
export function lineLength(line: WordToken[]): number {
	return line.reduce((sum, t) => sum + units(t.text) + (t.spaceBefore ? 1 : 0), 0);
}
