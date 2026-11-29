import { forwardRef, memo, useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

import { checkPost, platformById, type PlatformProfile } from '@/features/journal/model/platforms';
import { addPost, deletePost, duplicatePost, fitPost, mergeWithNext, movePostBy, pushTextToNext, removeRefFromPost, splitPost, updatePost } from '@/features/journal/model/thread';
import type { EntityKey, Post, RefLink } from '@/features/journal/model/types';

import { AttachmentThumb, IconBtn, RefCard, TextButton } from './kit';

export type ThreadChange = (posts: Post[], coalesceKey?: string | null) => void;

export interface ThreadRequests {
  pickImages: (postId: string) => void;
  pickReference: (postId: string) => void;
  editAttachment: (postId: string, attachmentId: string) => void;
  annotate: (postId: string, ref: RefLink) => void;
  confirmDelete: (run: () => void) => void;
}

type Act = 'split' | 'merge' | 'up' | 'down' | 'duplicate' | 'delete' | 'next' | 'image' | 'ref' | 'fit' | 'add';

export interface ThreadComposerHandle { scrollTo: (postId: string) => void; focused: () => string | null }

function autosize(el: HTMLTextAreaElement | null) {
  if (!el || CSS.supports?.('field-sizing', 'content')) return;
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight}px`;
}

/**
 * The thread composer (desktop port of features/journal/editor/ThreadComposer).
 * Every structural action has a button and a shortcut: Ctrl+Enter splits at the
 * cursor, Ctrl+Shift+Enter adds a post after, Alt+↑/↓ moves the post, Ctrl+Shift+M merges with the next.
 */
export const ThreadComposer = forwardRef<ThreadComposerHandle, {
  posts: Post[]; platformId: string; onChange: ThreadChange; req: ThreadRequests; onDropImages?: (files: File[], postId: string) => void;
}>(function ThreadComposer({ posts, platformId, onChange, req, onDropImages }, ref) {
  const profile = platformById(platformId);
  const [focused, setFocused] = useState<string | null>(null);
  const inputs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const latest = useRef(posts);
  useLayoutEffect(() => { latest.current = posts; }, [posts]);

  const pending = useRef<{ id: string; at?: number } | null>(null);
  const applyFocus = useCallback(() => {
    const p = pending.current;
    const el = p ? inputs.current[p.id] : null;
    if (!p || !el) return;
    pending.current = null;
    el.focus({ preventScroll: true });
    if (p.at != null) el.setSelectionRange(p.at, p.at);
    el.scrollIntoView({ block: 'nearest' });
  }, []);
  useLayoutEffect(applyFocus);
  const focus = useCallback((id: string, at?: number) => {
    pending.current = { id, at };
    setFocused(id);
    applyFocus();
  }, [applyFocus]);

  useImperativeHandle(ref, () => ({ scrollTo: (id) => focus(id), focused: () => focused }), [focus, focused]);

  const onText = useCallback((id: string, text: string) => onChange(updatePost(latest.current, id, { text }), `post:${id}`), [onChange]);
  const register = useCallback((id: string, r: HTMLTextAreaElement | null) => { inputs.current[id] = r; autosize(r); }, []);
  const removeRef = useCallback((id: string, key: EntityKey) => onChange(removeRefFromPost(latest.current, id, key)), [onChange]);

  const act = useCallback((id: string, a: Act) => {
    const ps = latest.current;
    const at = inputs.current[id]?.selectionStart ?? ps.find((p) => p.id === id)?.text.length ?? 0;
    switch (a) {
      case 'add': { const r = addPost(ps, id); onChange(r.posts); focus(r.id); break; }
      case 'split': { const r = splitPost(ps, id, at); onChange(r.posts); focus(r.id, 0); break; }
      case 'merge': onChange(mergeWithNext(ps, id)); focus(id); break;
      case 'up': onChange(movePostBy(ps, id, -1)); focus(id); break;
      case 'down': onChange(movePostBy(ps, id, 1)); focus(id); break;
      case 'duplicate': { const r = duplicatePost(ps, id); onChange(r.posts); focus(r.id); break; }
      case 'next': { const r = pushTextToNext(ps, id, at); onChange(r.posts); focus(r.id, 0); break; }
      case 'fit': onChange(fitPost(ps, id, profile, 6)); break;
      case 'image': req.pickImages(id); break;
      case 'ref': req.pickReference(id); break;
      case 'delete': {
        const p = ps.find((x) => x.id === id);
        const run = () => onChange(deletePost(latest.current, id));
        if (p && (p.text.trim() || p.attachments.length)) req.confirmDelete(run); else run();
        break;
      }
    }
  }, [onChange, focus, profile, req]);

  const onKey = useCallback((id: string, e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') { e.preventDefault(); act(id, e.shiftKey ? 'add' : 'split'); return; }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); act(id, e.key === 'ArrowUp' ? 'up' : 'down'); return; }
    if (mod && e.shiftKey && e.key.toLowerCase() === 'm') { e.preventDefault(); act(id, 'merge'); }
  }, [act]);

  return (
    <div className="j-posts">
      {posts.map((p, i) => (
        <PostCard key={p.id} post={p} index={i} total={posts.length} profile={profile} focused={focused === p.id}
          onFocus={setFocused} onText={onText} onKey={onKey} act={act} req={req} register={register} removeRef={removeRef} onDropImages={onDropImages} />
      ))}
      <div><TextButton label="+ Add a post at the end" onPress={() => act(posts[posts.length - 1]!.id, 'add')} /></div>
    </div>
  );
});

const PostCard = memo(function PostCard({ post, index, total, profile, focused, onFocus, onText, onKey, act, req, register, removeRef, onDropImages }: {
  post: Post; index: number; total: number; profile: PlatformProfile; focused: boolean;
  onFocus: (id: string) => void; onText: (id: string, t: string) => void; onKey: (id: string, e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  act: (id: string, a: Act) => void; req: ThreadRequests; register: (id: string, r: HTMLTextAreaElement | null) => void; removeRef: (id: string, key: EntityKey) => void;
  onDropImages?: (files: File[], postId: string) => void;
}) {
  const c = checkPost(post.text, post.attachments.length, profile);
  const tint = c.over ? 'var(--c-seal)' : c.near ? 'var(--c-estimate)' : 'var(--c-text-muted)';
  return (
    <div className="j-postcard" data-on={focused || undefined} data-over={c.over || undefined}
      onDragOver={(e) => { if (onDropImages && e.dataTransfer.types.includes('Files')) e.preventDefault(); }}
      onDrop={(e) => { if (!onDropImages) return; e.preventDefault(); onDropImages(Array.from(e.dataTransfer.files), post.id); }}>
      <div className="j-postcard__top">
        <span className="label j-paper">{`${index + 1} / ${total}`}</span>
        <span className="j-grow" />
        <span className="caption" style={{ color: tint }} aria-label={c.limit == null ? `${c.count} characters` : `${c.count} of ${c.limit} characters, ${c.remaining} remaining`}>
          {c.limit == null ? `${c.count} chars` : `${c.remaining}`}
        </span>
        <span className="j-meter"><i style={{ width: `${Math.min(100, c.limit ? (c.count / c.limit) * 100 : 0)}%`, background: tint }} /></span>
      </div>
      <textarea ref={(r) => register(post.id, r)} className="j-postcard__input" rows={3} value={post.text}
        placeholder={index === 0 ? 'Start your thread…' : 'Continue…'} aria-label={`Post ${index + 1} of ${total}`}
        onFocus={() => onFocus(post.id)} onChange={(e) => { onText(post.id, e.target.value); autosize(e.currentTarget); }} onKeyDown={(e) => onKey(post.id, e)} />
      {c.over ? (
        <div className="j-postcard__warn">
          <span className="caption" style={{ color: 'var(--c-seal)' }}>{`${-c.remaining!} over the ${profile.label} limit. Nothing is cut — split it or trim it.`}</span>
          <TextButton label="Split to fit" onPress={() => act(post.id, 'fit')} />
        </div>
      ) : null}
      {c.imagesOver ? <span className="caption" style={{ color: 'var(--c-estimate)' }}>{`${post.attachments.length} images — ${profile.label} allows ${profile.maxImages} per post.`}</span> : null}
      {post.attachments.length ? (
        <div className="j-thumbs">
          {post.attachments.map((a) => (
            <div key={a} className="j-stack-1"><AttachmentThumb id={a} size={84} /><IconBtn icon="more" label="Edit image" onPress={() => req.editAttachment(post.id, a)} /></div>
          ))}
        </div>
      ) : null}
      {post.refs.length ? (
        <div className="j-stack-2">
          {post.refs.map((r) => <RefCard key={`${r.key.kind}:${r.key.id}`} refKey={r.key} label={r.label} annotation={r.annotation} compact onAnnotate={() => req.annotate(post.id, r)} onRemove={() => removeRef(post.id, r.key)} />)}
        </div>
      ) : null}
      <div className="j-postcard__actions" data-visible={focused || undefined}>
        <IconBtn icon="image" label="Attach images (or drop them on the post)" onPress={() => act(post.id, 'image')} />
        <IconBtn icon="link" label="Insert reference" onPress={() => act(post.id, 'ref')} />
        <IconBtn icon="split" label="Split at cursor (Ctrl+Enter)" onPress={() => act(post.id, 'split')} />
        <IconBtn icon="arrow" label="Move text after cursor to next post" onPress={() => act(post.id, 'next')} />
        <IconBtn icon="merge" label="Merge with next post (Ctrl+Shift+M)" disabled={index === total - 1} onPress={() => act(post.id, 'merge')} />
        <IconBtn icon="up" label="Move post up (Alt+↑)" disabled={index === 0} onPress={() => act(post.id, 'up')} />
        <IconBtn icon="down" label="Move post down (Alt+↓)" disabled={index === total - 1} onPress={() => act(post.id, 'down')} />
        <IconBtn icon="copy" label="Duplicate post" onPress={() => act(post.id, 'duplicate')} />
        <IconBtn icon="trash" label="Delete post" onPress={() => act(post.id, 'delete')} />
        <IconBtn icon="plus" label="Add a post after this one (Ctrl+Shift+Enter)" onPress={() => act(post.id, 'add')} />
      </div>
    </div>
  );
});
