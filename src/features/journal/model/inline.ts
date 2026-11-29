/**
 * Inline marks inside a block or post: **bold**, _italic_ and
 * [label](https://link). Mobile text inputs cannot hold rich text, so the
 * marks stay visible while writing (like most mobile writing apps) and are
 * rendered in previews and exports. The formatting toolbar wraps the current
 * selection; nothing else in the editor depends on the syntax.
 */

export type Span =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; text: string }
  | { kind: 'italic'; text: string }
  | { kind: 'link'; text: string; url: string };

// No lookbehind (kept portable across JS engines): the italic form captures the preceding character instead.
const TOKEN = /\*\*([^*\n]+?)\*\*|(^|[^\w_])_([^_\n]+?)_(?![\w_])|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g;

export function parseInline(text: string): Span[] {
  const out: Span[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    let at = m.index ?? 0;
    if (m[3] !== undefined) at += m[2].length; // skip the captured preceding character
    if (at > last) out.push({ kind: 'text', text: text.slice(last, at) });
    if (m[1] !== undefined) out.push({ kind: 'bold', text: m[1] });
    else if (m[3] !== undefined) out.push({ kind: 'italic', text: m[3] });
    else out.push({ kind: 'link', text: m[4], url: m[5] });
    last = (m.index ?? 0) + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

/** Text without marks — what a reader sees and what most platforms receive. */
export function plainInline(text: string): string {
  return parseInline(text).map((s) => (s.kind === 'link' ? `${s.text} (${s.url})` : s.text)).join('');
}

/** For platforms without formatting: drop marks, keep link URLs visible. */
export function threadText(text: string): string {
  return parseInline(text).map((s) => (s.kind === 'link' ? (s.text === s.url ? s.url : `${s.text} ${s.url}`) : s.text)).join('');
}

/** Wraps the selected range in a mark and returns the new text and selection. */
export function wrapSelection(
  text: string, start: number, end: number, mark: 'bold' | 'italic' | 'link', url = 'https://',
): { text: string; selection: { start: number; end: number } } {
  const a = Math.max(0, Math.min(start, end));
  const b = Math.min(text.length, Math.max(start, end));
  const inner = text.slice(a, b) || (mark === 'link' ? 'link' : 'text');
  const [open, close] = mark === 'bold' ? ['**', '**'] : mark === 'italic' ? ['_', '_'] : ['[', `](${url})`];
  const next = `${text.slice(0, a)}${open}${inner}${close}${text.slice(b)}`;
  return { text: next, selection: { start: a + open.length, end: a + open.length + inner.length } };
}

/** Minimal HTML escaping for exports. */
export const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function inlineToHtml(text: string): string {
  return parseInline(text).map((s) => {
    const t = escapeHtml(s.text);
    if (s.kind === 'bold') return `<strong>${t}</strong>`;
    if (s.kind === 'italic') return `<em>${t}</em>`;
    if (s.kind === 'link') return `<a href="${escapeHtml(s.url)}">${t}</a>`;
    return t;
  }).join('');
}

/** Inline marks are already Markdown; only the italic form differs in nothing. Kept for symmetry. */
export const inlineToMarkdown = (text: string) => text;
