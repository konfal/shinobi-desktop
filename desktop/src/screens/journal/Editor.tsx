import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { galleryImages } from '@/database/repository';
import type { EntityRef } from '@/database/types';
import type { JournalStore } from '@/features/journal/data/store';
import { annotateReference, attachmentsIn, findInDocument, insertBlock, outline, referenceBlock, referencesIn, removeReference, stats, updateBlock } from '@/features/journal/model/blocks';
import { formatWhen, plural } from '@/features/journal/model/format';
import { canRedo, canUndo, initUndo, record, redo, undo, type UndoState } from '@/features/journal/model/history';
import { newBlockId } from '@/features/journal/model/ids';
import { PLATFORMS, platformById } from '@/features/journal/model/platforms';
import { addRefToPost, annotateRefInPost, attachToPost, detachFromPost, moveAttachment } from '@/features/journal/model/thread';
import { DOC_KIND_LABEL, DOC_STATUS_LABEL, DOC_STATUSES, keyString, parseKey, type Block, type DocContent, type DocKind, type JournalDocument, type RefLink } from '@/features/journal/model/types';
import { useJournalQuery } from '@/features/journal/state/journal';
import { useUser } from '@/store/user';

import { goBack, navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { imageSrc } from '../../platform/images';
import { useAutosave } from './autosave';
import { BlockEditor, type BlockEditorHandle } from './BlockEditor';
import {
  Action, AddToCollectionSheet, AttachmentThumb, Chips, Empty, Field, IconBtn, JournalPage, Notice, ReferencePicker, RefCard, Row, SaveStatus, Section, Sheet, Tag, useConfirm, WithJournal,
  type PickedRef,
} from './kit';
import { importImageFiles, importShinobiImage, pickDeviceImages, useAttachmentUrl } from './media';
import { DocumentPreview } from './Preview';
import { ThreadComposer, type ThreadComposerHandle } from './ThreadComposer';

interface DocState { title: string; subtitle: string; content: DocContent }

/** The Journal editor for notes, essays and threads (mobile /journal/doc/[id]). */
export function JournalEditor({ id }: { id: string }) {
  return <WithJournal>{(store) => <Loader key={id} store={store} id={id} />}</WithJournal>;
}

function Loader({ store, id }: { store: JournalStore; id: string }) {
  const [, bump] = useState(0);
  const doc = store.getDocument(id);
  if (!doc) return <JournalPage label="Journal" title="Not found"><Empty kanji="無" title="This document does not exist" body="It may have been deleted." /></JournalPage>;
  if (doc.deletedAt) {
    return (
      <JournalPage label={DOC_KIND_LABEL[doc.kind]} title={doc.title || 'Untitled'}>
        <Empty kanji="消" title="In Recently deleted" body={`Deleted ${formatWhen(doc.deletedAt)}. Restore it to keep writing.`} action={{ label: 'Restore', onPress: () => { store.restoreDocument(id); bump((n) => n + 1); } }} />
      </JournalPage>
    );
  }
  return <Editor key={doc.id} store={store} initial={doc} />;
}

type Target = { kind: 'post'; id: string } | { kind: 'block'; afterId: string | null };
type Panel = null | 'more' | 'outline' | 'find' | 'status' | 'collections' | 'convert';

function Editor({ store, initial }: { store: JournalStore; initial: JournalDocument }) {
  const id = initial.id;
  const kind: DocKind = initial.kind;
  const [hist, setHist] = useState<UndoState<DocState>>(() => initUndo({ title: initial.title, subtitle: initial.subtitle, content: initial.content }));
  const doc = useJournalQuery((s) => s.getDocument(id), [id], initial)!;
  const [panel, setPanel] = useState<Panel>(null);
  const [research, setResearch] = useState(() => window.innerWidth >= 1280);
  const [preview, setPreview] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [picking, setPicking] = useState<Target | null>(null);
  const [imageTarget, setImageTarget] = useState<Target | null>(null);
  const [annotating, setAnnotating] = useState<{ target: Target; ref: RefLink } | null>(null);
  const [editingImage, setEditingImage] = useState<{ owner: string; attachmentId: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [findQ, setFindQ] = useState('');
  const blockRef = useRef<BlockEditorHandle>(null);
  const threadRef = useRef<ThreadComposerHandle>(null);
  const { ask, dialog } = useConfirm();

  const cur = hist.present;
  const save = useAutosave(() => { store.updateDocument(id, { title: cur.title, subtitle: cur.subtitle, content: cur.content }, { checkpoint: 'auto' }); });
  const { schedule } = save;
  const change = useCallback((next: DocState, key: string | null = null) => { setHist((h) => record(h, next, key)); schedule(); }, [schedule]);
  const setContent = useCallback((content: DocContent, key: string | null = null) => { setHist((h) => record(h, { ...h.present, content }, key)); schedule(); }, [schedule]);
  const setBlocks = useCallback((blocks: Block[], key?: string | null) => { setHist((h) => record(h, { ...h.present, content: { ...h.present.content, blocks } }, key ?? null)); schedule(); }, [schedule]);
  const setPosts = useCallback((posts: DocContent['posts'], key?: string | null) => { setHist((h) => record(h, { ...h.present, content: { ...h.present.content, posts } }, key ?? null)); schedule(); }, [schedule]);
  const leaveTo = (to: Route) => { save.flush(); navigate(to); };
  const reload = () => { const d = store.getDocument(id)!; setHist((h) => record(h, { title: d.title, subtitle: d.subtitle, content: d.content })); };

  const req = useMemo(() => ({
    pickImages: (target: string | null) => setImageTarget(kind === 'thread' ? { kind: 'post', id: target ?? latestPostId() } : { kind: 'block', afterId: target }),
    pickReference: (target: string | null) => setPicking(kind === 'thread' ? { kind: 'post', id: target ?? latestPostId() } : { kind: 'block', afterId: target }),
    editAttachment: (owner: string, attachmentId: string) => setEditingImage({ owner, attachmentId }),
    annotate: (owner: string, ref: RefLink) => setAnnotating({ target: kind === 'thread' ? { kind: 'post', id: owner } : { kind: 'block', afterId: owner }, ref }),
    confirmDelete: (run: () => void) => ask('Delete this post?', 'You can undo this (Ctrl+Z).', 'Delete', run),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [kind]);
  const postsRef = useRef(cur.content.posts);
  useEffect(() => { postsRef.current = cur.content.posts; });
  function latestPostId() { return postsRef.current[postsRef.current.length - 1]!.id; }

  const insertRef = (t: Target, r: PickedRef) => {
    const link: RefLink = { key: r.key, label: r.label };
    if (t.kind === 'post') setPosts(addRefToPost(cur.content.posts, t.id, link));
    else setBlocks(insertBlock(cur.content.blocks, t.afterId, referenceBlock(link)));
  };
  const insertImages = (t: Target, ids: string[]) => {
    if (!ids.length) return;
    if (t.kind === 'post') {
      let posts = cur.content.posts;
      for (const a of ids) posts = attachToPost(posts, t.id, a);
      setPosts(posts);
    } else {
      let blocks = cur.content.blocks;
      let after = t.afterId;
      for (const a of ids) { const b: Block = { id: newBlockId(), type: 'image', text: '', attachmentId: a }; blocks = insertBlock(blocks, after, b); after = b.id; }
      setBlocks(blocks);
    }
  };
  const handleImport = (t: Target, res: Awaited<ReturnType<typeof importImageFiles>>) => {
    if (res.status === 'ok') insertImages(t, res.attachments.map((a) => a.id));
    else if (res.status === 'error') setNotice(`The image could not be added: ${res.message}`);
  };
  const fromDevice = async (t: Target) => { setImageTarget(null); handleImport(t, await pickDeviceImages(store, { multiple: true })); };
  const fromFiles = (files: File[], t: Target) => { void importImageFiles(store, files).then((r) => handleImport(t, r)); };

  // Desktop shortcuts: undo/redo through the document history, save point, find, preview.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (e.key === 'Escape' && focusMode) { setFocusMode(false); return; }
      if (!mod) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); setHist(undo); schedule(); }
      else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); setHist(redo); schedule(); }
      else if (k === 's') { e.preventDefault(); save.flush(); const v = store.savePoint(id, `Save point · ${new Date().toLocaleString()}`); setNotice(v ? 'Save point recorded.' : 'Nothing changed since the last version — it already holds this text.'); }
      else if (k === 'f') { e.preventDefault(); save.flush(); setPanel('find'); }
      else if (k === 'e' && e.shiftKey) { e.preventDefault(); setPreview((p) => !p); }
      else if (k === '.' && e.shiftKey) { e.preventDefault(); setFocusMode((f) => !f); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusMode, schedule, save, store, id]);

  const st = stats(cur.content, kind);
  const refs = referencesIn(cur.content);
  const profile = platformById(doc.platform);
  const focusTarget = (): Target => (kind === 'thread'
    ? { kind: 'post', id: threadRef.current?.focused() ?? latestPostId() }
    : { kind: 'block', afterId: blockRef.current?.focused() ?? null });

  return (
    <div className="j-editor" data-focus={focusMode || undefined} data-research={research && !focusMode ? true : undefined}
      onDragOver={(e) => { if (!preview && e.dataTransfer.types.includes('Files')) e.preventDefault(); }}
      onDrop={(e) => { if (preview || kind === 'thread') return; e.preventDefault(); fromFiles(Array.from(e.dataTransfer.files), focusTarget()); }}>
      <div className="j-editor__bar" role="toolbar" aria-label="Document">
        <button type="button" className="icon-btn" aria-label="Back" onClick={() => { save.flush(); goBack(); }}><span aria-hidden="true">←</span></button>
        {!focusMode ? (
          <span className="j-editor__meta">
            <span className="label j-paper">{DOC_KIND_LABEL[kind]}</span>
            <Tag label={DOC_STATUS_LABEL[doc.status]} tint={doc.status === 'published' ? 'var(--c-canon)' : doc.status === 'ready' ? 'var(--c-accent-bright)' : 'var(--c-text-secondary)'} />
            {doc.pinned ? <Tag label="Pinned" tint="var(--c-seal)" /> : null}
            <SaveStatus {...save} />
          </span>
        ) : <span className="j-grow" />}
        {focusMode ? <IconBtn icon="eye" label="Leave distraction-free mode (Esc)" onPress={() => setFocusMode(false)} /> : (
          <>
            <IconBtn icon="undo" label="Undo (Ctrl+Z)" disabled={!canUndo(hist)} onPress={() => { setHist(undo); schedule(); }} />
            <IconBtn icon="redo" label="Redo (Ctrl+Y)" disabled={!canRedo(hist)} onPress={() => { setHist(redo); schedule(); }} />
            <IconBtn icon="eye" label={preview ? 'Back to editing (Ctrl+Shift+E)' : 'Preview (Ctrl+Shift+E)'} active={preview} onPress={() => { save.flush(); setPreview((p) => !p); }} />
            <IconBtn icon="panel" label="Research panel" active={research} onPress={() => { save.flush(); setResearch((r) => !r); }} />
            <IconBtn icon="share" label="Export & share" onPress={() => leaveTo({ name: 'journal-export', id, type: 'document' })} />
            <IconBtn icon="more" label="More" onPress={() => { save.flush(); setPanel('more'); }} />
          </>
        )}
      </div>

      <div className="j-editor__body">
        <div className="j-editor__page">
          <div className="j-editor__head">
            <textarea className="j-editor__title" rows={1} value={cur.title} aria-label="Title" readOnly={preview} hidden={preview}
              placeholder={kind === 'note' ? 'Untitled note' : kind === 'thread' ? 'Thread title (for you, not posted)' : 'Title'}
              onChange={(e) => change({ ...cur, title: e.target.value.replace(/\n/g, ' ') }, 'title')}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); } }} />
            {kind === 'essay' && !preview ? (
              <textarea className="j-editor__subtitle" rows={1} value={cur.subtitle} aria-label="Subtitle" placeholder="Subtitle"
                onChange={(e) => change({ ...cur, subtitle: e.target.value.replace(/\n/g, ' ') }, 'subtitle')} />
            ) : null}
            {kind === 'essay' && doc.cover ? <div className="j-cover"><AttachmentThumb id={doc.cover} full /></div> : null}
            {!focusMode ? (
              <>
                <span className="caption muted">
                  {[kind === 'thread' ? plural(st.posts, 'post') : null, plural(st.words, 'word'), `${st.characters} characters`, st.readingMinutes ? `${st.readingMinutes} min read` : null, refs.length ? plural(refs.length, 'reference') : null, st.images ? plural(st.images, 'image') : null].filter(Boolean).join(' · ')}
                </span>
                {doc.conflict ? (
                  <div className="j-conflict">
                    <span className="small" style={{ color: 'var(--c-estimate)' }}>This was also changed on another device. Both versions are kept — nothing has been lost.</span>
                    <div className="j-actions">
                      <Action label="Compare" onPress={() => leaveTo({ name: 'journal-versions', id })} />
                      <Action label="Keep this one" onPress={() => { save.flush(); store.resolveConflict(id, 'mine'); }} />
                      <Action label="Use the other" onPress={() => { save.flush(); store.resolveConflict(id, 'theirs'); reload(); }} />
                    </div>
                  </div>
                ) : null}
                {kind === 'thread' && !preview ? (
                  <div className="j-stack-1">
                    <Chips options={PLATFORMS.map((p) => ({ key: p.id, label: p.limit ? `${p.short} · ${p.limit.toLocaleString()}` : p.label }))} value={doc.platform} onChange={(p) => store.updateDocument(id, { platform: p })} />
                    <span className="caption muted">{`${profile.note} Up to ${profile.maxImages} images per post. SHINOBI does not post anywhere — you export and publish yourself.`}</span>
                  </div>
                ) : null}
                {kind === 'essay' && !cur.content.blocks.length && !preview ? (
                  <div><Action label="Start with a structure" icon="outline" onPress={() => setBlocks([
                    { id: newBlockId(), type: 'heading', text: 'Introduction' }, { id: newBlockId(), type: 'paragraph', text: '' },
                    { id: newBlockId(), type: 'heading', text: 'Argument' }, { id: newBlockId(), type: 'paragraph', text: '' },
                    { id: newBlockId(), type: 'heading', text: 'Conclusion' }, { id: newBlockId(), type: 'paragraph', text: '' },
                  ])} /></div>
                ) : null}
                {notice ? <Notice tone="warn">{notice}</Notice> : null}
              </>
            ) : null}
          </div>
          {preview ? (
            <DocumentPreview doc={{ kind, title: cur.title, subtitle: cur.subtitle, content: cur.content, platform: doc.platform }} />
          ) : kind === 'thread' ? (
            <ThreadComposer ref={threadRef} posts={cur.content.posts} platformId={doc.platform} onChange={setPosts} req={req}
              onDropImages={(files, postId) => fromFiles(files, { kind: 'post', id: postId })} />
          ) : (
            <BlockEditor ref={blockRef} blocks={cur.content.blocks} onChange={setBlocks} req={req} minimal={focusMode}
              onPasteImages={(files, afterId) => fromFiles(files, { kind: 'block', afterId })} />
          )}
        </div>
        {research && !focusMode ? (
          <aside className="j-editor__research" aria-label="Research">
            <ResearchPanel store={store} doc={doc} content={cur.content} onNavigate={leaveTo}
              onInsert={(r) => insertRef(focusTarget(), r)}
              onRemoveRef={(key) => setContent(removeReference(cur.content, key))}
              onAnnotateRef={(ref) => setAnnotating({ target: { kind: 'block', afterId: null }, ref })}
              onOpenCollections={() => setPanel('collections')} />
          </aside>
        ) : null}
      </div>

      <Sheet visible={panel === 'more'} onClose={() => setPanel(null)} title="Document">
        <div className="j-list">
          <Row title={preview ? 'Back to editing' : 'Preview'} subtitle={kind === 'thread' ? 'The whole thread as it will read' : 'Formatted reading view'} meta="Ctrl+Shift+E" onPress={() => { setPreview((p) => !p); setPanel(null); }} />
          <Row title="Distraction-free" subtitle="Only your words" meta="Ctrl+Shift+. · Esc to leave" onPress={() => { setFocusMode(true); setPreview(false); setPanel(null); }} />
          {kind !== 'thread' ? <Row title="Outline" subtitle={plural(outline(cur.content.blocks).length, 'heading')} onPress={() => setPanel('outline')} /> : null}
          <Row title="Find in document" meta="Ctrl+F" onPress={() => setPanel('find')} />
          <Row title={`Status · ${DOC_STATUS_LABEL[doc.status]}`} subtitle="Draft, in progress, ready, published, archived" onPress={() => setPanel('status')} />
          <Row title="Save a save point" subtitle="A named version you can always return to" meta="Ctrl+S" onPress={() => { save.flush(); const v = store.savePoint(id, `Save point · ${new Date().toLocaleString()}`); setNotice(v ? 'Save point recorded.' : 'Nothing changed since the last version — it already holds this text.'); setPanel(null); }} />
          <Row title="Version history" onPress={() => { setPanel(null); leaveTo({ name: 'journal-versions', id }); }} />
          <Row title="Export & share" subtitle={kind === 'thread' ? 'Copy posts, numbered thread, images' : 'Text, Markdown, PDF'} onPress={() => { setPanel(null); leaveTo({ name: 'journal-export', id, type: 'document' }); }} />
          <Row title="Convert to…" subtitle="Makes a new document; this one is kept as it is" onPress={() => setPanel('convert')} />
          <Row title="Collections" onPress={() => setPanel('collections')} />
          {kind === 'essay' ? <Row title={doc.cover ? 'Change cover image' : 'Add a cover image'} onPress={() => { setPanel(null); void pickDeviceImages(store, { multiple: false }).then((r) => { if (r.status === 'ok') store.updateDocument(id, { cover: r.attachments[0]!.id }); }); }} /> : null}
          {kind === 'note' ? <Row title="Start an investigation from this note" subtitle="The note is linked, not changed" onPress={() => { save.flush(); const inv = store.investigationFromNote(id); setPanel(null); if (inv) navigate({ name: 'journal-investigation', id: inv.id }); }} /> : null}
          <Row title={doc.pinned ? 'Unpin' : 'Pin'} onPress={() => { store.updateDocument(id, { pinned: !doc.pinned }); setPanel(null); }} />
          <Row title="Duplicate" onPress={() => { save.flush(); const d = store.duplicateDocument(id); setPanel(null); if (d) navigate({ name: 'journal-doc', id: d.id }); }} />
          <Row title="Delete" subtitle="Moves to Recently deleted; a version is kept" onPress={() => ask('Delete this document?', 'You can restore it from Dispatches → Recently deleted.', 'Delete', () => { save.flush(); store.deleteDocument(id); setPanel(null); goBack(); })} />
        </div>
      </Sheet>

      <Sheet visible={panel === 'status'} onClose={() => setPanel(null)} title="Status">
        <Chips options={DOC_STATUSES.map((s) => ({ key: s, label: DOC_STATUS_LABEL[s] }))} value={doc.status} onChange={(s) => { save.flush(); store.updateDocument(id, { status: s }); }} />
        <span className="caption muted">“Published” records that you posted it yourself somewhere. SHINOBI never publishes on your behalf.</span>
      </Sheet>

      <Sheet visible={panel === 'convert'} onClose={() => setPanel(null)} title="Convert to…">
        <div className="j-list">
          {(['note', 'thread', 'essay'] as DocKind[]).filter((k) => k !== kind).map((k) => (
            <Row key={k} title={DOC_KIND_LABEL[k]} subtitle={k === 'thread' ? `Split into posts for ${profile.label}, never truncated` : 'Every word, image and reference is carried over'}
              onPress={() => { save.flush(); const d = store.convertDocument(id, k); setPanel(null); if (d) navigate({ name: 'journal-doc', id: d.id }); }} />
          ))}
        </div>
      </Sheet>

      <Sheet visible={panel === 'outline'} onClose={() => setPanel(null)} title="Outline">
        <div className="j-list">
          {outline(cur.content.blocks).map((o) => <Row key={o.id} title={`${o.level === 2 ? '    ' : ''}${o.text}`} onPress={() => { setPanel(null); setPreview(false); window.setTimeout(() => blockRef.current?.scrollTo(o.id, true), 120); }} />)}
          {!outline(cur.content.blocks).length ? <span className="small muted">Add headings (H1, H2) to build an outline.</span> : null}
        </div>
      </Sheet>

      <Sheet visible={panel === 'find'} onClose={() => setPanel(null)} title="Find in document">
        <Field value={findQ} onChangeText={setFindQ} placeholder="Find…" autoFocus onSubmit={() => {
          const m = findInDocument(cur.content, kind, findQ)[0];
          if (m) { setPanel(null); setPreview(false); window.setTimeout(() => (kind === 'thread' ? threadRef.current?.scrollTo(m.id) : blockRef.current?.scrollTo(m.id, true)), 120); }
        }} />
        <div className="j-list">
          {findInDocument(cur.content, kind, findQ).slice(0, 100).map((m, i) => {
            const text = kind === 'thread' ? cur.content.posts.find((p) => p.id === m.id)?.text ?? '' : cur.content.blocks.find((b) => b.id === m.id)?.text ?? '';
            const where = kind === 'thread' ? `Post ${cur.content.posts.findIndex((p) => p.id === m.id) + 1}` : 'Block';
            return <Row key={`${m.id}${i}`} title={`…${text.slice(Math.max(0, m.index - 30), m.index + findQ.length + 40)}…`} meta={where}
              onPress={() => { setPanel(null); setPreview(false); window.setTimeout(() => (kind === 'thread' ? threadRef.current?.scrollTo(m.id) : blockRef.current?.scrollTo(m.id, true)), 120); }} />;
          })}
          {findQ.trim() && !findInDocument(cur.content, kind, findQ).length ? <span className="small muted">No matches.</span> : null}
        </div>
      </Sheet>

      <Sheet visible={!!imageTarget} onClose={() => setImageTarget(null)} title="Add images">
        <div className="j-list"><Row title="From a file on this computer" subtitle="Copied into the Journal at full quality. You can also paste or drop pictures into the editor." onPress={() => { if (imageTarget) void fromDevice(imageTarget); }} /></div>
        <ArtworkList refs={refs} onPick={(recordId) => {
          const t = imageTarget;
          setImageTarget(null);
          const rec = galleryRecords(refs, useUser.getState().progress).find((r) => r.id === recordId);
          if (t && rec) insertImages(t, [importShinobiImage(store, rec).id]);
        }} />
      </Sheet>

      <ReferencePicker visible={!!picking} onClose={() => setPicking(null)} already={refs.map((r) => r.key)} onPick={(r) => { if (picking) insertRef(picking, r); }} />

      {annotating ? (
        <AnnotateSheet value={annotating.ref.annotation ?? ''} title={`Note on ${annotating.ref.label}`} onClose={() => setAnnotating(null)}
          onSave={(text) => {
            const { target, ref } = annotating;
            if (target.kind === 'post') setPosts(annotateRefInPost(cur.content.posts, target.id, ref.key, text));
            else if (target.afterId) {
              const b = cur.content.blocks.find((x) => x.id === target.afterId);
              if (b?.ref) setBlocks(updateBlock(cur.content.blocks, b.id, { ref: { ...b.ref, annotation: text } }));
              else setContent(annotateReference(cur.content, ref.key, text));
            } else setContent(annotateReference(cur.content, ref.key, text));
            setAnnotating(null);
          }} />
      ) : null}

      {editingImage ? (
        <AttachmentSheet key={editingImage.attachmentId} store={store} attachmentId={editingImage.attachmentId} onClose={() => setEditingImage(null)}
          onMove={(delta) => {
            if (kind === 'thread') setPosts(moveAttachment(cur.content.posts, editingImage.owner, editingImage.attachmentId, delta));
            else setBlocks(moveBlockBy(cur.content.blocks, editingImage.owner, delta));
          }}
          onRemove={() => {
            if (kind === 'thread') setPosts(detachFromPost(cur.content.posts, editingImage.owner, editingImage.attachmentId));
            else setBlocks(cur.content.blocks.filter((b) => b.id !== editingImage.owner));
            setEditingImage(null);
          }} />
      ) : null}

      <AddToCollectionSheet visible={panel === 'collections'} onClose={() => setPanel(null)} items={[{ type: 'document', id }]} />
      {dialog}
    </div>
  );
}

const moveBlockBy = (blocks: Block[], id: string, delta: number) => {
  const i = blocks.findIndex((b) => b.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= blocks.length) return blocks;
  const next = blocks.slice();
  [next[i], next[j]] = [next[j]!, next[i]!];
  return next;
};

function galleryRecords(refs: RefLink[], progress: ReturnType<typeof useUser.getState>['progress']) {
  return refs.filter((r) => r.key.kind !== 'chapter').flatMap((r) => galleryImages({ kind: r.key.kind as EntityRef['kind'], id: r.key.id }, progress).images);
}

/** SHINOBI artwork of the records this document references (licensed, spoiler-checked images only). */
function ArtworkList({ refs, onPick }: { refs: RefLink[]; onPick: (recordId: string) => void }) {
  const progress = useUser((s) => s.progress);
  const images = galleryRecords(refs, progress);
  if (!refs.length) return <span className="caption muted">Link a SHINOBI record to use its artwork here.</span>;
  if (!images.length) return <span className="caption muted">No artwork available for the records in this document.</span>;
  return (
    <div className="j-stack-2">
      <span className="label muted">SHINOBI artwork</span>
      <div className="j-thumbs">
        {images.map((im) => {
          const src = imageSrc(im);
          return src ? (
            <button key={im.id} type="button" className="j-art" onClick={() => onPick(im.id)} title={`Add ${im.caption ?? 'image'}`}>
              <img src={src} alt={im.caption ?? ''} loading="lazy" /><span className="caption muted j-clamp1">{im.caption}</span>
            </button>
          ) : null;
        })}
      </div>
      <span className="caption muted">Artwork is licensed for personal use only; check its terms before posting it anywhere.</span>
    </div>
  );
}

function AnnotateSheet({ value, title, onClose, onSave }: { value: string; title: string; onClose: () => void; onSave: (t: string) => void }) {
  const [text, setText] = useState(value);
  return (
    <Sheet visible onClose={onClose} title={title}>
      <Field value={text} onChangeText={setText} multiline autoFocus placeholder="Your note on this reference — shown as yours, never as canon" onSubmit={() => onSave(text.trim())} />
      <Action label="Save note" icon="check" primary onPress={() => onSave(text.trim())} title="Ctrl+Enter" />
    </Sheet>
  );
}

function AttachmentSheet({ store, attachmentId, onClose, onMove, onRemove }: {
  store: JournalStore; attachmentId: string; onClose: () => void; onMove: (delta: number) => void; onRemove: () => void;
}) {
  const a = useJournalQuery((s) => s.getAttachment(attachmentId), [attachmentId], undefined);
  const [caption, setCaption] = useState(a?.caption ?? '');
  const [alt, setAlt] = useState(a?.alt ?? '');
  const url = useAttachmentUrl(a, 'full');
  const close = () => { if (a) store.updateAttachment(a.id, { caption, alt }); onClose(); };
  return (
    <Sheet visible onClose={close} title="Image" wide>
      {url ? <img className="j-fullimg" src={url} alt={alt} /> : url === null ? <Notice tone="warn">This image file is missing from this computer.</Notice> : null}
      {a ? <span className="caption muted">{`${a.width}×${a.height}${a.bytes ? ` · ${(a.bytes / 1024 / 1024).toFixed(1)} MB` : ''} · ${a.source === 'shinobi' ? 'SHINOBI artwork' : 'Imported picture'}`}</span> : null}
      <Field label="Caption" value={caption} onChangeText={setCaption} />
      <Field label="Description for screen readers (alt text)" value={alt} onChangeText={setAlt} multiline placeholder="What the image shows" />
      <div className="j-actions">
        <Action label="Move earlier" icon="up" onPress={() => onMove(-1)} />
        <Action label="Move later" icon="down" onPress={() => onMove(1)} />
        <Action label="Remove here" icon="trash" danger onPress={onRemove} />
        <Action label="Done" icon="check" primary onPress={close} />
      </div>
    </Sheet>
  );
}

/** Research beside the writing: references in use, linked material, collections, the Library. */
function ResearchPanel({ store, doc, content, onNavigate, onInsert, onRemoveRef, onAnnotateRef, onOpenCollections }: {
  store: JournalStore; doc: JournalDocument; content: DocContent; onNavigate: (to: Route) => void;
  onInsert: (r: PickedRef) => void; onRemoveRef: (key: RefLink['key']) => void; onAnnotateRef: (r: RefLink) => void; onOpenCollections: () => void;
}) {
  const refs = referencesIn(content);
  const used = new Set(refs.map((r) => keyString(r.key)));
  const images = attachmentsIn(content);
  const inv = useJournalQuery((s) => (doc.investigationId ? s.getInvestigation(doc.investigationId) : undefined), [doc.investigationId], undefined);
  const invItems = useJournalQuery((s) => (doc.investigationId ? s.investigationItems(doc.investigationId) : []), [doc.investigationId], []);
  const collections = useJournalQuery((s) => s.collectionsOf('document', doc.id), [doc.id], []);
  const linked = useJournalQuery((s) => [...s.linksFrom('document', doc.id), ...s.linksTo('document', doc.id)]
    .map((l) => (l.fromType === 'document' && l.fromId === doc.id ? l.toId : l.fromId)).map((x) => s.getDocument(x)).filter((d): d is JournalDocument => !!d && !d.deletedAt), [doc.id], []);
  const library = useJournalQuery((s) => s.listReferences({ sort: 'modified' }).slice(0, 30), [], []);
  const [tab, setTab] = useState<'refs' | 'material' | 'library'>('refs');
  const invRefs = invItems.filter((i) => i.kind === 'reference' && i.target).map((i) => ({ item: i, key: parseKey(i.target!) })).filter((x) => x.key);
  const invNotes = invItems.filter((i) => i.kind === 'document' && i.target && i.target !== doc.id).map((i) => store.getDocument(i.target!)).filter((d): d is JournalDocument => !!d && !d.deletedAt);
  const by = (kinds: string[]) => refs.filter((r) => kinds.includes(r.key.kind));
  const other = refs.filter((r) => !['character', 'location', 'village', 'chapter', 'event', 'era'].includes(r.key.kind));
  const group = (title: string, list: RefLink[]) => (list.length ? (
    <Section title={`${title} · ${list.length}`}>
      <div className="j-stack-2">{list.map((r) => <RefCard key={keyString(r.key)} refKey={r.key} label={r.label} annotation={r.annotation} compact onAnnotate={() => onAnnotateRef(r)} onRemove={() => onRemoveRef(r.key)} />)}</div>
    </Section>
  ) : null);
  return (
    <div className="j-stack-3">
      <Chips options={[{ key: 'refs' as const, label: 'In this piece', count: refs.length }, { key: 'material' as const, label: 'Material' }, { key: 'library' as const, label: 'Library' }]} value={tab} onChange={setTab} />
      {tab === 'refs' ? (
        <>
          <span className="caption muted">Canon references are links to SHINOBI records. Notes on them are yours. Opening a record keeps your draft saved.</span>
          {group('Characters', by(['character']))}
          {group('Chapters', by(['chapter']))}
          {group('Places', by(['location', 'village']))}
          {group('Events', by(['event', 'era']))}
          {group('Other records', other)}
          {!refs.length ? <Empty kanji="典" title="No references yet" body="Insert characters, chapters, places and events from the toolbar or the Library tab." /> : null}
          {images.length ? <Section title={`Images · ${images.length}`}><div className="j-thumbs">{images.map((a) => <AttachmentThumb key={a} id={a} size={64} />)}</div></Section> : null}
        </>
      ) : null}
      {tab === 'material' ? (
        <>
          {inv ? (
            <Section title="Investigation">
              <div className="j-list">
                <Row title={inv.title} subtitle={inv.question || undefined} onPress={() => onNavigate({ name: 'journal-investigation', id: inv.id })} />
                {invRefs.map(({ item, key }) => (
                  <Row key={item.id} title={store.referenceByKey(key!)?.label ?? item.target!} subtitle={item.body || undefined} meta="Investigation reference"
                    right={used.has(keyString(key!)) ? <Tag label="In use" /> : <Action label="Insert" onPress={() => onInsert({ key: key!, label: store.referenceByKey(key!)?.label ?? key!.id, subtitle: '' })} />} />
                ))}
                {invNotes.map((d) => <Row key={d.id} title={d.title || 'Untitled note'} meta="Investigation note" onPress={() => onNavigate({ name: 'journal-doc', id: d.id })} />)}
              </div>
            </Section>
          ) : <span className="small muted">Not part of an investigation.</span>}
          <Section title={`Collections · ${collections.length}`} action={{ label: 'Change', onPress: onOpenCollections }}>
            <div className="j-list">{collections.map((c) => <Row key={c.id} title={c.title} onPress={() => onNavigate({ name: 'journal-collection', id: c.id })} />)}</div>
          </Section>
          {linked.length ? (
            <Section title="Related notes">
              <div className="j-list">{linked.map((d) => <Row key={d.id} title={d.title || 'Untitled'} meta={DOC_KIND_LABEL[d.kind]} onPress={() => onNavigate({ name: 'journal-doc', id: d.id })} />)}</div>
            </Section>
          ) : null}
        </>
      ) : null}
      {tab === 'library' ? (
        <>
          <span className="caption muted">Insert a reference you saved, with your note on it.</span>
          <div className="j-list">
            {library.map((r) => (
              <Row key={r.id} title={r.label} subtitle={r.annotation || r.subtitle}
                right={used.has(keyString(r.key)) ? <Tag label="In use" /> : <Action label="Insert" onPress={() => onInsert({ key: r.key, label: r.label, subtitle: r.subtitle })} />} />
            ))}
          </div>
          {!library.length ? <Empty kanji="蔵" title="Library is empty" body="Save records from their pages to see them here." /> : null}
        </>
      ) : null}
    </div>
  );
}
