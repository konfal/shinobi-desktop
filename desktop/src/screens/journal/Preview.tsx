import { listNumbers } from '@/features/journal/model/blocks';
import { parseInline } from '@/features/journal/model/inline';
import { checkPost, numbering, platformById } from '@/features/journal/model/platforms';
import type { Block, JournalDocument, Post } from '@/features/journal/model/types';

import { openExternal } from '../../platform/external';
import { AttachmentThumb, RefCard } from './kit';

/** Inline marks as styled text: bold, italic, links (opened in the system browser). */
export function Inline({ text, className = 'body' }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {parseInline(text).map((s, i) => {
        if (s.kind === 'bold') return <strong key={i}>{s.text}</strong>;
        if (s.kind === 'italic') return <em key={i}>{s.text}</em>;
        if (s.kind === 'link') return <a key={i} href={s.url} className="j-link" onClick={(e) => { e.preventDefault(); void openExternal(s.url); }}>{s.text}</a>;
        return s.text;
      })}
    </span>
  );
}

export function BlocksPreview({ blocks }: { blocks: Block[] }) {
  const numbers = listNumbers(blocks);
  return (
    <div className="j-preview">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'heading': return <h2 key={b.id} className="heading"><Inline text={b.text} className="" /></h2>;
          case 'subheading': return <h3 key={b.id} className="subheading"><Inline text={b.text} className="" /></h3>;
          case 'bullet': return <div key={b.id} className="j-li"><span className="secondary">•</span><Inline text={b.text} /></div>;
          case 'numbered': return <div key={b.id} className="j-li"><span className="secondary">{`${numbers[i]}.`}</span><Inline text={b.text} /></div>;
          case 'check': return <div key={b.id} className="j-li" data-done={b.checked || undefined}><span style={{ color: b.checked ? 'var(--c-canon)' : undefined }}>{b.checked ? '☑' : '☐'}</span><Inline text={b.text} /></div>;
          case 'quote': return <blockquote key={b.id} className="j-quote"><Inline text={b.text} /></blockquote>;
          case 'divider': return <hr key={b.id} className="j-divider" />;
          case 'image': return b.attachmentId ? (
            <figure key={b.id} className="j-figure"><AttachmentThumb id={b.attachmentId} full />{b.text ? <figcaption className="caption secondary">{b.text}</figcaption> : null}</figure>
          ) : null;
          case 'reference': return b.ref ? <RefCard key={b.id} refKey={b.ref.key} label={b.ref.label} annotation={b.ref.annotation} /> : null;
          default: return b.text ? <p key={b.id}><Inline text={b.text} /></p> : null;
        }
      })}
    </div>
  );
}

/** The thread as its posts would read, in order, with numbering and limit warnings. */
export function ThreadPreview({ posts, platformId, numbered }: { posts: Post[]; platformId: string; numbered: boolean }) {
  const profile = platformById(platformId);
  const real = posts.filter((p) => p.text.trim() || p.attachments.length);
  return (
    <div className="j-thread">
      {real.map((p, i) => {
        const text = numbered && real.length > 1 ? `${p.text}\n\n${numbering(i, real.length)}` : p.text;
        const c = checkPost(text, p.attachments.length, profile);
        return (
          <div key={p.id} className="j-post">
            <div className="j-post__rail"><span className="j-post__avatar jp-small">忍</span>{i < real.length - 1 ? <i /> : null}</div>
            <div className="j-post__body">
              <Inline text={text} className="body j-pre" />
              {p.attachments.length ? <div className="j-thumbs">{p.attachments.map((a) => <AttachmentThumb key={a} id={a} size={p.attachments.length === 1 ? 260 : 128} />)}</div> : null}
              {p.refs.length ? <span className="caption" style={{ color: 'var(--c-canon)' }}>{`References: ${p.refs.map((r) => r.label).join(', ')}`}</span> : null}
              <span className="caption" style={{ color: c.over ? 'var(--c-seal)' : 'var(--c-text-muted)' }}>
                {c.limit == null ? `${c.count} characters` : `${c.count}/${c.limit}${c.over ? ' — over the limit' : ''}`}{c.imagesOver ? ` · too many images for ${profile.short}` : ''}
              </span>
            </div>
          </div>
        );
      })}
      {!real.length ? <span className="small muted">Nothing written yet.</span> : null}
    </div>
  );
}

export function DocumentPreview({ doc, numbered = true }: { doc: Pick<JournalDocument, 'kind' | 'title' | 'subtitle' | 'content' | 'platform'>; numbered?: boolean }) {
  return (
    <article className="j-doc-preview">
      <header><h1 className="title">{doc.title || 'Untitled'}</h1>{doc.subtitle ? <p className="subheading secondary">{doc.subtitle}</p> : null}</header>
      {doc.kind === 'thread' ? <ThreadPreview posts={doc.content.posts} platformId={doc.platform} numbered={numbered} /> : <BlocksPreview blocks={doc.content.blocks} />}
    </article>
  );
}
