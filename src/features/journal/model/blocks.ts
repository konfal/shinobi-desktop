/**
 * Notes and essays: block operations, outline, statistics and the plain
 * text used for search. Pure and immutable, like thread.ts.
 */
import { newBlockId } from './ids.ts';
import { plainInline } from './inline.ts';
import { sameKey, type Block, type BlockType, type DocContent, type EntityKey, type RefLink } from './types.ts';

export const blankBlock = (type: BlockType = 'paragraph', text = ''): Block => ({ id: newBlockId(), type, text });

const at = (blocks: Block[], id: string) => blocks.findIndex((b) => b.id === id);

export function insertBlock(blocks: Block[], afterId: string | null, block: Block): Block[] {
  if (afterId == null) return [...blocks, block];
  const i = at(blocks, afterId);
  return i < 0 ? [...blocks, block] : [...blocks.slice(0, i + 1), block, ...blocks.slice(i + 1)];
}

export function updateBlock(blocks: Block[], id: string, patch: Partial<Omit<Block, 'id'>>): Block[] {
  return blocks.map((b) => (b.id === id ? { ...b, ...patch } : b));
}

export function removeBlock(blocks: Block[], id: string): Block[] {
  return blocks.filter((b) => b.id !== id);
}

export function moveBlock(blocks: Block[], id: string, delta: number): Block[] {
  const i = at(blocks, id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= blocks.length) return blocks;
  const next = blocks.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Changes a block's type, keeping its text (dividers drop to paragraphs when text is typed). */
export function setBlockType(blocks: Block[], id: string, type: BlockType): Block[] {
  return blocks.map((b) => (b.id === id ? { ...b, type, checked: type === 'check' ? b.checked ?? false : undefined } : b));
}

/**
 * Enter at a cursor position: splits a text block in two. List blocks
 * continue as the same type; an empty list item turns back into a paragraph
 * (the usual way to leave a list).
 */
export function splitBlock(blocks: Block[], id: string, cursor: number): { blocks: Block[]; focus: string } {
  const i = at(blocks, id);
  if (i < 0) return { blocks, focus: id };
  const b = blocks[i];
  const list = b.type === 'bullet' || b.type === 'numbered' || b.type === 'check';
  if (list && !b.text.trim()) return { blocks: setBlockType(blocks, id, 'paragraph'), focus: id };
  const nextType: BlockType = list ? b.type : 'paragraph';
  const head = { ...b, text: b.text.slice(0, cursor) };
  const tail: Block = { id: newBlockId(), type: nextType, text: b.text.slice(cursor), ...(nextType === 'check' ? { checked: false } : {}) };
  return { blocks: [...blocks.slice(0, i), head, tail, ...blocks.slice(i + 1)], focus: tail.id };
}

/** Backspace at the start of a block: joins it to the previous text block. */
export function joinWithPrevious(blocks: Block[], id: string): { blocks: Block[]; focus: string; cursor: number } {
  const i = at(blocks, id);
  if (i <= 0) return { blocks, focus: id, cursor: 0 };
  const prev = blocks[i - 1];
  const cur = blocks[i];
  if (prev.type === 'divider' || prev.type === 'image' || prev.type === 'reference') {
    return { blocks: [...blocks.slice(0, i - 1), ...blocks.slice(i)], focus: id, cursor: 0 };
  }
  const joined = { ...prev, text: prev.text + cur.text };
  return { blocks: [...blocks.slice(0, i - 1), joined, ...blocks.slice(i + 1)], focus: prev.id, cursor: prev.text.length };
}

export function referenceBlock(ref: RefLink): Block {
  return { id: newBlockId(), type: 'reference', text: '', ref };
}

/* ------------------------------------------------------------------ */
/* Reading the document                                               */
/* ------------------------------------------------------------------ */

const TEXT_TYPES: BlockType[] = ['paragraph', 'heading', 'subheading', 'bullet', 'numbered', 'check', 'quote'];
export const isTextBlock = (b: Block) => TEXT_TYPES.includes(b.type);

/** The number shown beside each numbered-list block (0 for other blocks); lists restart after any other block. */
export function listNumbers(blocks: Block[]): number[] {
  const out: number[] = [];
  let n = 0;
  for (const b of blocks) { n = b.type === 'numbered' ? n + 1 : 0; out.push(n); }
  return out;
}

export interface OutlineItem { id: string; level: 1 | 2; text: string }
export function outline(blocks: Block[]): OutlineItem[] {
  return blocks
    .filter((b) => (b.type === 'heading' || b.type === 'subheading') && b.text.trim())
    .map((b) => ({ id: b.id, level: b.type === 'heading' ? 1 : 2, text: plainInline(b.text).trim() }));
}

const words = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;

/** All the readable text of a document, in order. Used for search, counts and previews. */
export function documentText(content: DocContent, kind: 'note' | 'essay' | 'thread'): string {
  if (kind === 'thread') return content.posts.map((p) => plainInline(p.text)).join('\n\n');
  return content.blocks
    .map((b) => (isTextBlock(b) ? plainInline(b.text) : b.type === 'reference' ? [b.ref?.label, b.ref?.annotation].filter(Boolean).join(' — ') : b.type === 'image' ? b.text : ''))
    .filter(Boolean)
    .join('\n');
}

export interface DocStats { words: number; characters: number; readingMinutes: number; posts: number; images: number; references: number }

/** Reading time at ~230 words per minute, never below one minute for non-empty text. */
export function stats(content: DocContent, kind: 'note' | 'essay' | 'thread'): DocStats {
  const text = documentText(content, kind);
  const w = words(text);
  const images = kind === 'thread'
    ? content.posts.reduce((n, p) => n + p.attachments.length, 0)
    : content.blocks.filter((b) => b.type === 'image').length;
  return {
    words: w,
    characters: Array.from(text).length,
    readingMinutes: w ? Math.max(1, Math.round(w / 230)) : 0,
    posts: kind === 'thread' ? content.posts.length : 0,
    images,
    references: referencesIn(content).length,
  };
}

/** Every distinct canonical reference used in the document, in order of first use. */
export function referencesIn(content: DocContent): RefLink[] {
  const out: RefLink[] = [];
  const add = (r?: RefLink) => { if (r && !out.some((x) => sameKey(x.key, r.key))) out.push(r); };
  for (const b of content.blocks) if (b.type === 'reference') add(b.ref);
  for (const p of content.posts) for (const r of p.refs) add(r);
  return out;
}

/** Every attachment used, in order. */
export function attachmentsIn(content: DocContent): string[] {
  const out: string[] = [];
  for (const b of content.blocks) if (b.type === 'image' && b.attachmentId && !out.includes(b.attachmentId)) out.push(b.attachmentId);
  for (const p of content.posts) for (const a of p.attachments) if (!out.includes(a)) out.push(a);
  return out;
}

/** Removes every use of a reference (blocks and post chips). */
export function removeReference(content: DocContent, key: EntityKey): DocContent {
  return {
    ...content,
    blocks: content.blocks.filter((b) => !(b.type === 'reference' && b.ref && sameKey(b.ref.key, key))),
    posts: content.posts.map((p) => (p.refs.some((r) => sameKey(r.key, key)) ? { ...p, refs: p.refs.filter((r) => !sameKey(r.key, key)) } : p)),
  };
}

/** Sets the annotation on every use of a reference. */
export function annotateReference(content: DocContent, key: EntityKey, annotation: string): DocContent {
  return {
    ...content,
    blocks: content.blocks.map((b) => (b.type === 'reference' && b.ref && sameKey(b.ref.key, key) ? { ...b, ref: { ...b.ref, annotation } } : b)),
    posts: content.posts.map((p) => (p.refs.some((r) => sameKey(r.key, key)) ? { ...p, refs: p.refs.map((r) => (sameKey(r.key, key) ? { ...r, annotation } : r)) } : p)),
  };
}

/** A short preview line for lists. */
export function previewLine(content: DocContent, kind: 'note' | 'essay' | 'thread', max = 140): string {
  // The reader's own words. A reference's saved name is left out: its record may be behind protection now.
  const own = kind === 'thread' ? content : { ...content, blocks: content.blocks.filter((b) => b.type !== 'reference') };
  const t = documentText(own, kind).replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** Positions of every match of `query` in the document (case-insensitive), for in-document search. */
export function findInDocument(content: DocContent, kind: 'note' | 'essay' | 'thread', query: string): { id: string; index: number }[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out: { id: string; index: number }[] = [];
  const scan = (id: string, text: string) => {
    const lower = text.toLowerCase();
    let i = lower.indexOf(q);
    while (i >= 0) { out.push({ id, index: i }); i = lower.indexOf(q, i + q.length); }
  };
  if (kind === 'thread') for (const p of content.posts) scan(p.id, p.text);
  else for (const b of content.blocks) scan(b.id, b.type === 'reference' ? `${b.ref?.label ?? ''} ${b.ref?.annotation ?? ''}` : b.text);
  return out;
}
