/**
 * Exports. Each function returns the exported text plus a manifest that
 * says exactly what the export contains and what it could not include, so
 * the export screen can tell the user — nothing is dropped silently.
 */
import { documentText, isTextBlock, referencesIn, stats } from './blocks.ts';
import { escapeHtml, inlineToHtml, threadText } from './inline.ts';
import { checkPost, numbering, platformById } from './platforms.ts';
import {
  DOC_KIND_LABEL, INV_ITEM_STATUS_LABEL, PROVENANCE_LABEL, type Block, type EntityKey, type InvestigationItem,
  type JournalAttachment, type JournalDocument, type JournalInvestigation, type RefLink,
} from './types.ts';

export interface ExportContext {
  attachment: (id: string) => JournalAttachment | undefined;
  /** Live canonical label for a reference, or null when the record is no longer available. */
  refLabel: (key: EntityKey) => string | null;
  kindLabel: (kind: EntityKey['kind']) => string;
  /** File name an image will have inside an export package. */
  imageName?: (a: JournalAttachment) => string;
}

export interface ExportManifest {
  format: string;
  posts?: number;
  words: number;
  images: { included: number; missing: number; names: string[] };
  references: { total: number; unavailable: number };
  warnings: string[];
}

const imageName = (ctx: ExportContext, a: JournalAttachment) => ctx.imageName?.(a) ?? `${a.id}.${a.mime.split('/')[1] ?? 'jpg'}`;

function refLine(r: RefLink, ctx: ExportContext): { text: string; unavailable: boolean } {
  const live = ctx.refLabel(r.key);
  const name = live ?? `${r.label} (no longer in the SHINOBI archive)`;
  return { text: `${name} · ${ctx.kindLabel(r.key.kind)}`, unavailable: live == null };
}

/* ------------------------------------------------------------------ */
/* Threads                                                             */
/* ------------------------------------------------------------------ */

export interface ThreadExport {
  posts: { text: string; images: JournalAttachment[]; altTexts: string[] }[];
  /** Whole thread, posts separated by blank lines — for pasting into notes or a scheduler. */
  full: string;
  manifest: ExportManifest;
}

export function exportThread(doc: JournalDocument, ctx: ExportContext, opts: { numbered: boolean; platformId?: string }): ThreadExport {
  const profile = platformById(opts.platformId ?? doc.platform);
  const total = doc.content.posts.filter((p) => p.text.trim() || p.attachments.length).length;
  const warnings: string[] = [];
  let missing = 0;
  const names: string[] = [];
  let i = 0;
  const posts = doc.content.posts.filter((p) => p.text.trim() || p.attachments.length).map((p) => {
    const body = threadText(p.text).trim();
    const text = opts.numbered && total > 1 ? `${body}${body ? '\n\n' : ''}${numbering(i, total)}` : body;
    const check = checkPost(text, p.attachments.length, profile);
    if (check.over) warnings.push(`Post ${i + 1} is ${-check.remaining!} over the ${profile.label} limit (${check.count}/${check.limit}).`);
    if (check.imagesOver) warnings.push(`Post ${i + 1} has ${p.attachments.length} images; ${profile.label} allows ${profile.maxImages}.`);
    const images: JournalAttachment[] = [];
    for (const id of p.attachments) {
      const a = ctx.attachment(id);
      if (!a) { missing += 1; warnings.push(`Post ${i + 1}: an attached image is missing from this device.`); continue; }
      images.push(a);
      names.push(imageName(ctx, a));
      if (!a.alt.trim()) warnings.push(`Post ${i + 1}: an image has no description (alt text).`);
    }
    i += 1;
    return { text, images, altTexts: images.map((a) => a.alt) };
  });
  const refs = referencesIn(doc.content);
  const unavailable = refs.filter((r) => ctx.refLabel(r.key) == null).length;
  if (unavailable) warnings.push(`${unavailable} linked reference${unavailable === 1 ? ' is' : 's are'} no longer in the archive; the saved names are used.`);
  return {
    posts,
    full: posts.map((p) => p.text).join('\n\n———\n\n'),
    manifest: {
      format: `Thread for ${profile.label}`, posts: posts.length, words: stats(doc.content, 'thread').words,
      images: { included: names.length, missing, names },
      references: { total: refs.length, unavailable },
      warnings,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Long form                                                           */
/* ------------------------------------------------------------------ */

function blocksToMarkdown(blocks: Block[], ctx: ExportContext, collect: { images: string[]; missing: number }): string {
  const out: string[] = [];
  let n = 0;
  for (const b of blocks) {
    n = b.type === 'numbered' ? n + 1 : 0;
    switch (b.type) {
      case 'heading': out.push(`## ${b.text}`); break;
      case 'subheading': out.push(`### ${b.text}`); break;
      case 'bullet': out.push(`- ${b.text}`); break;
      case 'numbered': out.push(`${n}. ${b.text}`); break;
      case 'check': out.push(`- [${b.checked ? 'x' : ' '}] ${b.text}`); break;
      case 'quote': out.push(b.text.split('\n').map((l) => `> ${l}`).join('\n')); break;
      case 'divider': out.push('---'); break;
      case 'image': {
        const a = b.attachmentId ? ctx.attachment(b.attachmentId) : undefined;
        if (!a) { collect.missing += 1; out.push(`*[Image missing from this device]*`); break; }
        const name = imageName(ctx, a);
        collect.images.push(name);
        out.push(`![${a.alt || a.caption || 'Image'}](images/${name})${b.text || a.caption ? `\n*${b.text || a.caption}*` : ''}`);
        break;
      }
      case 'reference': {
        if (!b.ref) break;
        const { text } = refLine(b.ref, ctx);
        out.push(`> **SHINOBI reference:** ${text}${b.ref.annotation ? `\n> *My note:* ${b.ref.annotation}` : ''}`);
        break;
      }
      default: if (b.text.trim()) out.push(b.text);
    }
  }
  // Consecutive list items stay together; everything else is separated by a blank line.
  return out.reduce((acc, line, i) => {
    const list = /^(- |\d+\. )/.test(line) && i > 0 && /^(- |\d+\. )/.test(out[i - 1]);
    return acc + (i === 0 ? '' : list ? '\n' : '\n\n') + line;
  }, '');
}

function referencesSection(doc: JournalDocument, ctx: ExportContext): { md: string; total: number; unavailable: number } {
  const refs = referencesIn(doc.content);
  if (!refs.length) return { md: '', total: 0, unavailable: 0 };
  let unavailable = 0;
  const lines = refs.map((r) => {
    const l = refLine(r, ctx);
    if (l.unavailable) unavailable += 1;
    return `- ${l.text}${r.annotation ? ` — *my note:* ${r.annotation}` : ''}`;
  });
  return { md: `\n\n---\n\n## References\n\nCanonical SHINOBI records linked in this piece. Notes marked *my note* are the author's own.\n\n${lines.join('\n')}`, total: refs.length, unavailable };
}

export function exportMarkdown(doc: JournalDocument, ctx: ExportContext): { text: string; manifest: ExportManifest } {
  const collect = { images: [] as string[], missing: 0 };
  const head = [`# ${doc.title || 'Untitled'}`, doc.subtitle ? `*${doc.subtitle}*` : ''].filter(Boolean).join('\n\n');
  const body = doc.kind === 'thread'
    ? doc.content.posts.map((p, i) => {
      const imgs = p.attachments.map((id) => {
        const a = ctx.attachment(id);
        if (!a) { collect.missing += 1; return '*[Image missing from this device]*'; }
        const name = imageName(ctx, a);
        collect.images.push(name);
        return `![${a.alt || 'Image'}](images/${name})`;
      });
      return [`**${i + 1}.** ${p.text}`, ...imgs].join('\n\n');
    }).join('\n\n')
    : blocksToMarkdown(doc.content.blocks, ctx, collect);
  const refs = referencesSection(doc, ctx);
  const warnings: string[] = [];
  if (collect.missing) warnings.push(`${collect.missing} image${collect.missing === 1 ? ' is' : 's are'} missing from this device and marked in the text.`);
  if (refs.unavailable) warnings.push(`${refs.unavailable} reference${refs.unavailable === 1 ? ' is' : 's are'} no longer in the archive; saved names are used.`);
  if (collect.images.length) warnings.push(`Images are referenced as images/<file>. Export images separately to keep them with the text.`);
  return {
    text: `${head}\n\n${body}${refs.md}\n`,
    manifest: {
      format: 'Markdown', words: stats(doc.content, doc.kind).words,
      images: { included: collect.images.length, missing: collect.missing, names: collect.images },
      references: { total: refs.total, unavailable: refs.unavailable }, warnings,
    },
  };
}

export function exportPlainText(doc: JournalDocument, ctx: ExportContext): string {
  const refs = referencesIn(doc.content);
  const body = documentText(doc.content, doc.kind);
  const refText = refs.length ? `\n\nReferences\n${refs.map((r) => `- ${refLine(r, ctx).text}`).join('\n')}` : '';
  return `${doc.title || 'Untitled'}${doc.subtitle ? `\n${doc.subtitle}` : ''}\n\n${body}${refText}\n`;
}

/** HTML for printing to PDF. `imageSrc` returns a data URI or file URI for an attachment (null = missing). */
export function exportHtml(doc: JournalDocument, ctx: ExportContext, imageSrc: (a: JournalAttachment) => string | null): { html: string; manifest: ExportManifest } {
  let missing = 0;
  const names: string[] = [];
  const img = (id: string | undefined, caption?: string) => {
    const a = id ? ctx.attachment(id) : undefined;
    const src = a ? imageSrc(a) : null;
    if (!a || !src) { missing += 1; return `<p class="missing">[Image missing from this device]</p>`; }
    names.push(imageName(ctx, a));
    const cap = caption || a.caption;
    return `<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(a.alt)}"/>${cap ? `<figcaption>${escapeHtml(cap)}</figcaption>` : ''}</figure>`;
  };
  const parts: string[] = [];
  if (doc.kind === 'thread') {
    doc.content.posts.forEach((p, i) => {
      parts.push(`<section class="post"><span class="n">${i + 1}</span><p>${inlineToHtml(p.text).replace(/\n/g, '<br/>')}</p>${p.attachments.map((a) => img(a)).join('')}</section>`);
    });
  } else {
    let list: 'ul' | 'ol' | null = null;
    const close = () => { if (list) { parts.push(`</${list}>`); list = null; } };
    for (const b of doc.content.blocks) {
      const want = b.type === 'bullet' || b.type === 'check' ? 'ul' : b.type === 'numbered' ? 'ol' : null;
      if (want !== list) { close(); if (want) { parts.push(`<${want}>`); list = want; } }
      if (want) { parts.push(`<li>${b.type === 'check' ? (b.checked ? '☑ ' : '☐ ') : ''}${inlineToHtml(b.text)}</li>`); continue; }
      if (b.type === 'heading') parts.push(`<h2>${inlineToHtml(b.text)}</h2>`);
      else if (b.type === 'subheading') parts.push(`<h3>${inlineToHtml(b.text)}</h3>`);
      else if (b.type === 'quote') parts.push(`<blockquote>${inlineToHtml(b.text)}</blockquote>`);
      else if (b.type === 'divider') parts.push('<hr/>');
      else if (b.type === 'image') parts.push(img(b.attachmentId, b.text));
      else if (b.type === 'reference' && b.ref) {
        parts.push(`<aside class="ref"><b>SHINOBI reference</b> ${escapeHtml(refLine(b.ref, ctx).text)}${b.ref.annotation ? `<br/><i>My note:</i> ${escapeHtml(b.ref.annotation)}` : ''}</aside>`);
      } else if (isTextBlock(b) && b.text.trim()) parts.push(`<p>${inlineToHtml(b.text)}</p>`);
    }
    close();
  }
  const refs = referencesIn(doc.content);
  let unavailable = 0;
  const refList = refs.map((r) => { const l = refLine(r, ctx); if (l.unavailable) unavailable += 1; return `<li>${escapeHtml(l.text)}</li>`; }).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"/><style>
body{font-family:Georgia,serif;color:#1a1a1a;max-width:680px;margin:40px auto;padding:0 24px;line-height:1.6}
h1{font-size:30px;margin-bottom:4px}.sub{color:#555;font-style:italic;margin-top:0}
figure{margin:24px 0}img{max-width:100%}figcaption{font-size:13px;color:#555}
blockquote{border-left:3px solid #999;margin:16px 0;padding-left:14px;color:#333}
aside.ref{border:1px solid #ccc;padding:8px 12px;margin:16px 0;font-size:14px}
.post{border-top:1px solid #ddd;padding:12px 0}.n{color:#888;font-size:12px}.missing{color:#a33}
.meta{color:#777;font-size:12px}</style></head><body>
<h1>${escapeHtml(doc.title || 'Untitled')}</h1>${doc.subtitle ? `<p class="sub">${escapeHtml(doc.subtitle)}</p>` : ''}
<p class="meta">${DOC_KIND_LABEL[doc.kind]} · written in the SHINOBI Journal</p>
${parts.join('\n')}
${refs.length ? `<h2>References</h2><p class="meta">Canonical SHINOBI records linked in this piece. “My note” marks the author’s own words.</p><ul>${refList}</ul>` : ''}
</body></html>`;
  const warnings: string[] = [];
  if (missing) warnings.push(`${missing} image${missing === 1 ? ' is' : 's are'} missing from this device and marked in the PDF.`);
  if (unavailable) warnings.push(`${unavailable} reference${unavailable === 1 ? ' is' : 's are'} no longer in the archive.`);
  return { html, manifest: { format: 'PDF', words: stats(doc.content, doc.kind).words, images: { included: names.length, missing, names }, references: { total: refs.length, unavailable }, warnings } };
}

/* ------------------------------------------------------------------ */
/* Investigations                                                      */
/* ------------------------------------------------------------------ */

export function exportInvestigation(
  inv: JournalInvestigation, items: InvestigationItem[], ctx: ExportContext & { documentTitle: (id: string) => string | null },
): { text: string; manifest: ExportManifest } {
  const warnings: string[] = [];
  let unavailable = 0;
  let missing = 0;
  const names: string[] = [];
  const line = (it: InvestigationItem) => {
    const tag = `*${PROVENANCE_LABEL[it.provenance]} · ${INV_ITEM_STATUS_LABEL[it.status]}*`;
    if (it.kind === 'reference' && it.target) {
      const [kind, ...rest] = it.target.split(':');
      const key = { kind, id: rest.join(':') } as EntityKey;
      const live = ctx.refLabel(key);
      if (live == null) unavailable += 1;
      return `- **${live ?? `${it.body || rest.join(':')} (no longer in the archive)`}** · ${ctx.kindLabel(key.kind)}${it.body && live ? ` — ${it.body}` : ''}`;
    }
    if (it.kind === 'document' && it.target) return `- Note: **${ctx.documentTitle(it.target) ?? 'Deleted note'}**${it.body ? ` — ${it.body}` : ''} ${tag}`;
    if (it.kind === 'image' && it.target) {
      const a = ctx.attachment(it.target);
      if (!a) { missing += 1; return `- Image missing from this device ${tag}`; }
      names.push(imageName(ctx, a));
      return `- Image: images/${imageName(ctx, a)}${a.caption ? ` — ${a.caption}` : ''}${it.body ? ` — ${it.body}` : ''} ${tag}`;
    }
    return `- ${it.body} ${tag}`;
  };
  const groups: { title: string; kinds: InvestigationItem['kind'][] }[] = [
    { title: 'Canonical references', kinds: ['reference'] },
    { title: 'Notes and images', kinds: ['document', 'image', 'observation'] },
    { title: 'Questions', kinds: ['question'] },
    { title: 'Hypotheses (unverified)', kinds: ['hypothesis'] },
    { title: 'Arguments', kinds: ['argument'] },
    { title: 'Findings', kinds: ['finding'] },
    { title: 'Conclusions', kinds: ['conclusion'] },
  ];
  const live = items.filter((i) => !i.deletedAt).sort((a, b) => a.position - b.position);
  const sections = groups
    .map((g) => ({ g, rows: live.filter((i) => g.kinds.includes(i.kind)) }))
    .filter((s) => s.rows.length)
    .map((s) => `## ${s.g.title}\n\n${s.rows.map(line).join('\n')}`);
  if (unavailable) warnings.push(`${unavailable} reference${unavailable === 1 ? ' is' : 's are'} no longer in the archive.`);
  if (missing) warnings.push(`${missing} image${missing === 1 ? ' is' : 's are'} missing from this device.`);
  const text = `# ${inv.title}\n\n${inv.question ? `**Research question:** ${inv.question}\n\n` : ''}${inv.description ? `${inv.description}\n\n` : ''}`
    + `*Canon references point to SHINOBI records. Everything else is the investigator's own work and is labelled as interpretation, hypothesis or opinion.*\n\n${sections.join('\n\n')}\n`;
  return {
    text,
    manifest: {
      format: 'Investigation summary (Markdown)', words: text.split(/\s+/).length,
      images: { included: names.length, missing, names },
      references: { total: live.filter((i) => i.kind === 'reference').length, unavailable }, warnings,
    },
  };
}
