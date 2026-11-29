/**
 * Thread composer operations. Pure and immutable: every function returns a
 * new post list and leaves untouched posts as the same objects, so the
 * editor re-renders only the post that changed — a 30-post thread stays as
 * quick as a single post.
 *
 * Nothing here ever drops text. Over-long posts are flagged by
 * platforms.ts; `fitToLimit` only proposes splits at sentence or word
 * boundaries and is applied by the user.
 */
import { newBlockId } from './ids.ts';
import { countFor, type PlatformProfile } from './platforms.ts';
import { sameKey, type Post, type RefLink } from './types.ts';

export const blankPost = (text = ''): Post => ({ id: newBlockId(), text, attachments: [], refs: [] });

const indexOf = (posts: Post[], id: string) => posts.findIndex((p) => p.id === id);

export function ensureOnePost(posts: Post[]): Post[] {
  return posts.length ? posts : [blankPost()];
}

export function addPost(posts: Post[], afterId?: string, text = ''): { posts: Post[]; id: string } {
  const p = blankPost(text);
  const i = afterId ? indexOf(posts, afterId) : posts.length - 1;
  const next = [...posts.slice(0, i + 1), p, ...posts.slice(i + 1)];
  return { posts: next, id: p.id };
}

/** Removes a post. A thread always keeps at least one (empty) post. */
export function deletePost(posts: Post[], id: string): Post[] {
  return ensureOnePost(posts.filter((p) => p.id !== id));
}

export function duplicatePost(posts: Post[], id: string): { posts: Post[]; id: string } {
  const i = indexOf(posts, id);
  if (i < 0) return { posts, id };
  const copy: Post = { ...posts[i], id: newBlockId(), attachments: [...posts[i].attachments], refs: posts[i].refs.map((r) => ({ ...r })) };
  return { posts: [...posts.slice(0, i + 1), copy, ...posts.slice(i + 1)], id: copy.id };
}

export function movePost(posts: Post[], id: string, to: number): Post[] {
  const from = indexOf(posts, id);
  if (from < 0) return posts;
  const target = Math.max(0, Math.min(posts.length - 1, to));
  if (target === from) return posts;
  const next = posts.slice();
  const [p] = next.splice(from, 1);
  next.splice(target, 0, p);
  return next;
}

export const movePostBy = (posts: Post[], id: string, delta: number) => movePost(posts, id, indexOf(posts, id) + delta);

export function updatePost(posts: Post[], id: string, patch: Partial<Omit<Post, 'id'>>): Post[] {
  return posts.map((p) => (p.id === id ? { ...p, ...patch } : p));
}

/** Splits a post at a cursor position. Images and references stay with the first half. */
export function splitPost(posts: Post[], id: string, at: number): { posts: Post[]; id: string } {
  const i = indexOf(posts, id);
  if (i < 0) return { posts, id };
  const p = posts[i];
  const cut = Math.max(0, Math.min(p.text.length, at));
  const head = p.text.slice(0, cut).replace(/\s+$/, '');
  const tail = p.text.slice(cut).replace(/^\s+/, '');
  const second = blankPost(tail);
  return { posts: [...posts.slice(0, i), { ...p, text: head }, second, ...posts.slice(i + 1)], id: second.id };
}

const mergeRefs = (a: RefLink[], b: RefLink[]) => [...a, ...b.filter((r) => !a.some((x) => sameKey(x.key, r.key)))];

/** Joins a post with the one after it. */
export function mergeWithNext(posts: Post[], id: string): Post[] {
  const i = indexOf(posts, id);
  if (i < 0 || i === posts.length - 1) return posts;
  const a = posts[i];
  const b = posts[i + 1];
  const text = [a.text.trimEnd(), b.text.trimStart()].filter(Boolean).join('\n\n');
  const merged: Post = { ...a, text, attachments: [...a.attachments, ...b.attachments], refs: mergeRefs(a.refs, b.refs) };
  return [...posts.slice(0, i), merged, ...posts.slice(i + 2)];
}

/** Moves the text after the cursor to the start of the next post (creating one if needed). */
export function pushTextToNext(posts: Post[], id: string, at: number): { posts: Post[]; id: string } {
  const i = indexOf(posts, id);
  if (i < 0) return { posts, id };
  const p = posts[i];
  const moved = p.text.slice(at).trim();
  if (!moved) return { posts, id };
  const kept = { ...p, text: p.text.slice(0, at).trimEnd() };
  if (i === posts.length - 1) {
    const n = blankPost(moved);
    return { posts: [...posts.slice(0, i), kept, n], id: n.id };
  }
  const n = posts[i + 1];
  const nn = { ...n, text: [moved, n.text.trim()].filter(Boolean).join(' ') };
  return { posts: [...posts.slice(0, i), kept, nn, ...posts.slice(i + 2)], id: n.id };
}

/** Moves the text before the cursor to the end of the previous post. */
export function pullTextToPrevious(posts: Post[], id: string, at: number): { posts: Post[]; id: string } {
  const i = indexOf(posts, id);
  if (i <= 0) return { posts, id };
  const p = posts[i];
  const moved = p.text.slice(0, at).trim();
  if (!moved) return { posts, id };
  const prev = posts[i - 1];
  const np = { ...prev, text: [prev.text.trimEnd(), moved].filter(Boolean).join(' ') };
  return { posts: [...posts.slice(0, i - 1), np, { ...p, text: p.text.slice(at).trimStart() }, ...posts.slice(i + 1)], id: prev.id };
}

export function attachToPost(posts: Post[], id: string, attachmentId: string): Post[] {
  return posts.map((p) => (p.id === id && !p.attachments.includes(attachmentId) ? { ...p, attachments: [...p.attachments, attachmentId] } : p));
}
export function detachFromPost(posts: Post[], id: string, attachmentId: string): Post[] {
  return posts.map((p) => (p.id === id ? { ...p, attachments: p.attachments.filter((a) => a !== attachmentId) } : p));
}
export function moveAttachment(posts: Post[], id: string, attachmentId: string, delta: number): Post[] {
  return posts.map((p) => {
    if (p.id !== id) return p;
    const i = p.attachments.indexOf(attachmentId);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= p.attachments.length) return p;
    const a = p.attachments.slice();
    [a[i], a[j]] = [a[j], a[i]];
    return { ...p, attachments: a };
  });
}

export function addRefToPost(posts: Post[], id: string, ref: RefLink): Post[] {
  return posts.map((p) => (p.id === id && !p.refs.some((r) => sameKey(r.key, ref.key)) ? { ...p, refs: [...p.refs, ref] } : p));
}
export function removeRefFromPost(posts: Post[], id: string, key: RefLink['key']): Post[] {
  return posts.map((p) => (p.id === id ? { ...p, refs: p.refs.filter((r) => !sameKey(r.key, key)) } : p));
}
export function annotateRefInPost(posts: Post[], id: string, key: RefLink['key'], annotation: string): Post[] {
  return posts.map((p) => (p.id === id ? { ...p, refs: p.refs.map((r) => (sameKey(r.key, key) ? { ...r, annotation } : r)) } : p));
}

/* ------------------------------------------------------------------ */
/* Splitting long text into posts                                     */
/* ------------------------------------------------------------------ */

/** Sentence-ish pieces, keeping their trailing punctuation and spacing. */
function pieces(text: string): string[] {
  const out: string[] = [];
  const re = /[^.!?…\n]+(?:[.!?…]+["'”’)]*|\n+|$)\s*/g;
  for (const m of text.matchAll(re)) if (m[0]) out.push(m[0]);
  return out.length ? out : [text];
}

/**
 * Splits text into chunks that each fit the profile's limit, preferring
 * paragraph, then sentence, then word boundaries. A single word longer than
 * the limit is split by characters as a last resort. Returns the text
 * unchanged (one chunk) when there is no limit. Concatenating the chunks
 * with spaces gives back every word of the input.
 */
export function fitToLimit(text: string, profile: PlatformProfile, reserve = 0): string[] {
  const limit = profile.limit == null ? null : Math.max(20, profile.limit - reserve);
  const clean = text.trim();
  if (limit == null || countFor(clean, profile) <= limit) return clean ? [clean] : [];
  const fits = (s: string) => countFor(s, profile) <= limit;
  const chunks: string[] = [];
  let cur = '';
  const flush = () => { if (cur.trim()) chunks.push(cur.trim()); cur = ''; };
  const add = (piece: string) => {
    if (fits((cur + piece).trim())) { cur += piece; return; }
    flush();
    if (fits(piece.trim())) { cur = piece; return; }
    // The piece alone is too long: fall back to words, then characters.
    for (const word of piece.split(/(\s+)/)) {
      if (fits((cur + word).trim())) { cur += word; continue; }
      flush();
      if (fits(word.trim())) { cur = word; continue; }
      let w = word;
      while (w && !fits(w)) {
        let n = w.length;
        while (n > 1 && !fits(w.slice(0, n))) n--;
        chunks.push(w.slice(0, n));
        w = w.slice(n);
      }
      cur = w;
    }
  };
  for (const para of clean.split(/\n{2,}/)) {
    if (cur && fits(`${cur.trim()}\n\n${para}`)) { cur = `${cur.trim()}\n\n${para}`; continue; }
    flush();
    for (const s of pieces(para)) add(s);
    flush();
  }
  flush();
  return chunks;
}

/** Splits one over-long post into as many posts as needed, in place. */
export function fitPost(posts: Post[], id: string, profile: PlatformProfile, reserve = 0): Post[] {
  const i = indexOf(posts, id);
  if (i < 0) return posts;
  const chunks = fitToLimit(posts[i].text, profile, reserve);
  if (chunks.length <= 1) return posts;
  const first = { ...posts[i], text: chunks[0] };
  return [...posts.slice(0, i), first, ...chunks.slice(1).map((c) => blankPost(c)), ...posts.slice(i + 1)];
}
