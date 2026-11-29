/**
 * Converting between formats. Conversions always produce new content for a
 * new document; the source document is never touched. Every word, image and
 * reference of the source appears in the result.
 */
import { blankBlock, isTextBlock, referenceBlock } from './blocks.ts';
import { newBlockId } from './ids.ts';
import { platformById } from './platforms.ts';
import { blankPost, fitToLimit } from './thread.ts';
import { sameKey, type Block, type DocContent, type DocKind, type Post, type RefLink } from './types.ts';

const prefix: Partial<Record<Block['type'], (b: Block, n: number) => string>> = {
  heading: (b) => b.text,
  subheading: (b) => b.text,
  bullet: (b) => `• ${b.text}`,
  numbered: (b, n) => `${n}. ${b.text}`,
  check: (b) => `${b.checked ? '☑' : '☐'} ${b.text}`,
  quote: (b) => `“${b.text}”`,
};

/** Blocks → thread posts, splitting long passages to the platform's limit. */
export function blocksToPosts(blocks: Block[], platformId: string): Post[] {
  const profile = platformById(platformId);
  const posts: Post[] = [];
  let buffer: string[] = [];
  let pendingImages: string[] = [];
  let pendingRefs: RefLink[] = [];
  let n = 0;

  const flush = () => {
    const text = buffer.join('\n').trim();
    buffer = [];
    const chunks = text ? fitToLimit(text, profile, 6) : [];
    if (!chunks.length && (pendingImages.length || pendingRefs.length)) chunks.push('');
    chunks.forEach((c, i) => {
      const p = blankPost(c);
      if (i === chunks.length - 1) { p.attachments = pendingImages; p.refs = pendingRefs; pendingImages = []; pendingRefs = []; }
      posts.push(p);
    });
  };

  for (const b of blocks) {
    if (b.type === 'numbered') n += 1; else n = 0;
    if (b.type === 'heading' || b.type === 'divider') { flush(); if (b.type === 'heading' && b.text.trim()) buffer.push(b.text); continue; }
    if (b.type === 'image' && b.attachmentId) {
      pendingImages.push(b.attachmentId);
      if (b.text.trim()) buffer.push(b.text);
      if (pendingImages.length >= profile.maxImages) flush();
      continue;
    }
    if (b.type === 'reference' && b.ref) {
      if (!pendingRefs.some((r) => sameKey(r.key, b.ref!.key))) pendingRefs.push(b.ref);
      continue;
    }
    if (isTextBlock(b) && b.text.trim()) {
      buffer.push((prefix[b.type] ?? ((x: Block) => x.text))(b, n));
      if (b.type === 'paragraph' || b.type === 'quote') flush();
    }
  }
  flush();
  return posts.length ? posts : [blankPost()];
}

/** Thread posts → essay blocks: each post becomes a paragraph followed by its images and references. */
export function postsToBlocks(posts: Post[]): Block[] {
  const out: Block[] = [];
  const seen: RefLink[] = [];
  for (const p of posts) {
    for (const para of p.text.split(/\n{2,}/)) if (para.trim()) out.push(blankBlock('paragraph', para.trim()));
    for (const a of p.attachments) out.push({ id: newBlockId(), type: 'image', text: '', attachmentId: a });
    for (const r of p.refs) {
      if (seen.some((s) => sameKey(s.key, r.key))) continue;
      seen.push(r);
      out.push(referenceBlock(r));
    }
  }
  return out;
}

/** Fresh content for a document of `to` kind made from `from` content. The source content is not modified. */
export function convertContent(content: DocContent, from: DocKind, to: DocKind, platformId: string): DocContent {
  const clone: DocContent = JSON.parse(JSON.stringify(content));
  if (to === 'thread') {
    const posts = from === 'thread' ? clone.posts : blocksToPosts(clone.blocks, platformId);
    return { v: 1, blocks: [], posts };
  }
  const blocks = from === 'thread' ? postsToBlocks(clone.posts) : clone.blocks;
  return { v: 1, blocks: blocks.map((b) => ({ ...b, id: newBlockId() })), posts: [] };
}
