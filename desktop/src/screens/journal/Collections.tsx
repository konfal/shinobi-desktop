import { useDeferredValue, useMemo, useState } from 'react';

import { elements } from '@/design-system/tokens';
import type { JournalStore } from '@/features/journal/data/store';
import { previewLine } from '@/features/journal/model/blocks';
import { KIND_LABEL } from '@/features/journal/model/canonical';
import { formatWhen, plural } from '@/features/journal/model/format';
import { DOC_KIND_LABEL, DOC_STATUS_LABEL, INVESTIGATION_STATUS_LABEL, type CollectionItemType, type JournalCollection } from '@/features/journal/model/types';
import { useJournalQuery } from '@/features/journal/state/journal';

import { goBack } from '../../router/router';
import type { Route } from '../../router/routes';
import { tagsFrom } from './autosave';
import { Action, Chips, Empty, Field, go, IconBtn, JournalPage, NameSheet, ReferencePicker, Row, Section, Sheet, Tag, useConfirm, WithJournal } from './kit';

const ACCENTS = ['#D9CDB4', elements.sharingan.primary, elements.fire.primary, elements.water.primary, elements.sage.primary, elements.earth.primary, elements.lightning.primary, elements.wind.primary];

/** Order controls: buttons, plus Alt+↑/↓ on the focused row. */
function MoveButtons({ title, up, down, onUp, onDown, extra }: { title: string; up: boolean; down: boolean; onUp: () => void; onDown: () => void; extra?: React.ReactNode }) {
  return (
    <span className="j-move" onKeyDown={(e) => { if (e.altKey && e.key === 'ArrowUp' && up) { e.preventDefault(); onUp(); } if (e.altKey && e.key === 'ArrowDown' && down) { e.preventDefault(); onDown(); } }}>
      <IconBtn icon="up" label={`Move ${title} up (Alt+↑)`} disabled={!up} onPress={onUp} />
      <IconBtn icon="down" label={`Move ${title} down (Alt+↓)`} disabled={!down} onPress={onDown} />
      {extra}
    </span>
  );
}

/** All collections (mobile /journal/collections). */
export function JournalCollections() {
  return <WithJournal>{(store) => <Collections store={store} />}</WithJournal>;
}

function Collections({ store }: { store: JournalStore }) {
  const [naming, setNaming] = useState(false);
  const [arranging, setArranging] = useState(false);
  const top = useJournalQuery((s) => s.listCollections({ parentId: null }).map((c) => ({
    c, n: s.collectionCount(c.id), children: s.listCollections({ parentId: c.id }).map((k) => ({ c: k, n: s.collectionCount(k.id) })),
  })), [], []);
  const deleted = useJournalQuery((s) => s.deletedCollections(), [], []);
  const row = (c: JournalCollection, n: number, child: boolean, i: number, len: number) => (
    <Row key={c.id} title={`${child ? '↳ ' : ''}${c.title}`} pinned={c.pinned} subtitle={c.description || undefined}
      meta={`${plural(n, 'item')} · ${formatWhen(c.updatedAt)}${c.tags.length ? ` · ${c.tags.map((t) => `#${t}`).join(' ')}` : ''}`}
      left={<i className="j-accentbar" style={{ background: c.accent ?? 'var(--c-paper)' }} />}
      onPress={arranging ? undefined : () => go({ name: 'journal-collection', id: c.id })}
      right={arranging ? <MoveButtons title={c.title} up={i > 0} down={i < len - 1} onUp={() => store.moveCollection(c.id, -1)} onDown={() => store.moveCollection(c.id, 1)} /> : undefined} />
  );
  return (
    <JournalPage label="Journal · Collections" kanji="集" title="Collections"
      caption="Archives you build around a topic. A record can sit in as many collections as you like — it is never copied."
      right={<>
        <IconBtn icon="outline" label={arranging ? 'Done arranging' : 'Arrange'} active={arranging} onPress={() => setArranging((a) => !a)} />
        <Action icon="plus" label="New collection" primary onPress={() => setNaming(true)} />
      </>}>
      {top.length ? (
        <div className="j-list">
          {top.map(({ c, n, children }, i) => (
            <div key={c.id} className="j-list">
              {row(c, n, false, i, top.length)}
              {children.map((k, j) => row(k.c, k.n, true, j, children.length))}
            </div>
          ))}
        </div>
      ) : (
        <Empty kanji="集" title="No collections yet" body="Try “The Uchiha Archives”, “The Philosophy of Pain” or “Favourite manga panels”." action={{ label: 'New collection', onPress: () => setNaming(true) }} />
      )}
      {deleted.length ? (
        <Section title="Recently deleted">
          <div className="j-list">{deleted.map((c) => <Row key={c.id} title={c.title} meta={`Deleted ${formatWhen(c.deletedAt)}`} right={<Action label="Restore" onPress={() => store.restoreCollection(c.id)} />} />)}</div>
        </Section>
      ) : null}
      <NameSheet visible={naming} onClose={() => setNaming(false)} title="New collection" placeholder="The Uchiha Archives" detailLabel="Description (optional)"
        onSubmit={(name, detail) => { const c = store.createCollection({ title: name, description: detail }); setNaming(false); go({ name: 'journal-collection', id: c.id }); }} />
    </JournalPage>
  );
}

type Entry =
  | { type: 'reference'; id: string; title: string; subtitle: string; kind: string; updatedAt: string; pinned: boolean }
  | { type: 'document'; id: string; title: string; subtitle: string; kind: string; updatedAt: string; pinned: boolean; docKind: string }
  | { type: 'investigation'; id: string; title: string; subtitle: string; kind: string; updatedAt: string; pinned: boolean };

/** One collection (mobile /journal/collection/[id]). */
export function JournalCollection({ id }: { id: string }) {
  return <WithJournal>{(store) => <Collection key={id} store={store} id={id} />}</WithJournal>;
}

function Collection({ store, id }: { store: JournalStore; id: string }) {
  const col = useJournalQuery((s) => s.getCollection(id), [id], undefined);
  const items = useJournalQuery((s) => s.collectionItems(id), [id], []);
  const children = useJournalQuery((s) => s.listCollections({ parentId: id }).map((c) => ({ c, n: s.collectionCount(c.id) })), [id], []);
  const [q, setQ] = useState('');
  const query = useDeferredValue(q.trim().toLowerCase());
  const [arranging, setArranging] = useState(false);
  const [adding, setAdding] = useState(false);
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [naming, setNaming] = useState(false);
  const [attachDoc, setAttachDoc] = useState(false);

  const entries = useJournalQuery((s): Entry[] => {
    const out: Entry[] = [];
    for (const it of items) {
      if (it.itemType === 'reference') {
        const r = s.getReference(it.itemId);
        if (r && !r.deletedAt) out.push({ type: 'reference', id: r.id, title: r.label, subtitle: r.annotation || r.subtitle, kind: KIND_LABEL[r.key.kind], updatedAt: r.updatedAt, pinned: r.pinned });
      } else if (it.itemType === 'document') {
        const d = s.getDocument(it.itemId);
        if (d && !d.deletedAt) out.push({ type: 'document', id: d.id, title: d.title || 'Untitled', subtitle: previewLine(d.content, d.kind, 100), kind: DOC_KIND_LABEL[d.kind], docKind: d.kind, updatedAt: d.updatedAt, pinned: d.pinned });
      } else {
        const i = s.getInvestigation(it.itemId);
        if (i && !i.deletedAt) out.push({ type: 'investigation', id: i.id, title: i.title, subtitle: i.question, kind: `Investigation · ${INVESTIGATION_STATUS_LABEL[i.status]}`, updatedAt: i.updatedAt, pinned: i.pinned });
      }
    }
    return out;
  }, [items], []);
  const shown = useMemo(() => (query ? entries.filter((e) => `${e.title} ${e.subtitle} ${e.kind}`.toLowerCase().includes(query)) : entries), [entries, query]);
  const recentlyChanged = useMemo(() => [...entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3), [entries]);

  if (!col) return <JournalPage label="Collections" title="Not found"><Empty kanji="無" title="This collection does not exist" body="It may have been deleted." /></JournalPage>;
  if (col.deletedAt) return <JournalPage label="Collections" title={col.title}><Empty kanji="消" title="Deleted" body="Its contents are still in your Library." action={{ label: 'Restore', onPress: () => store.restoreCollection(col.id) }} /></JournalPage>;

  const routeOf = (e: Entry): Route => (e.type === 'reference' ? { name: 'journal-reference', id: e.id } : e.type === 'document' ? { name: 'journal-doc', id: e.id } : { name: 'journal-investigation', id: e.id });
  const remove = (e: Entry) => store.removeFromCollection(col.id, e.type as CollectionItemType, e.id);
  const newDoc = (kind: 'note' | 'thread' | 'essay') => { const d = store.createDocument({ kind, collectionIds: [col.id] }); setAdding(false); go({ name: 'journal-doc', id: d.id }); };
  const tint = (e: Entry) => (e.type === 'reference' ? 'var(--c-canon)' : 'var(--c-text-secondary)');
  const group = (title: string, list: Entry[]) => (list.length ? (
    <Section title={`${title} · ${list.length}`}>
      <div className="j-list">{list.map((e) => <Row key={`${e.type}${e.id}`} title={e.title} subtitle={e.subtitle} pinned={e.pinned} left={<Tag label={e.kind} tint={tint(e)} />} onPress={() => go(routeOf(e))} />)}</div>
    </Section>
  ) : null);

  return (
    <JournalPage label={`Collection · ${plural(entries.length, 'item')}`} kanji="集" title={col.title} caption={col.description || undefined} wide
      right={<>
        <IconBtn icon="more" label="Edit collection" onPress={() => setEditing(true)} />
        <Action icon="plus" label="Add" primary onPress={() => setAdding(true)} />
      </>}>
      <i className="j-accentline" style={{ background: col.accent ?? 'var(--c-paper)' }} />
      {col.tags.length ? <div className="j-chips">{col.tags.map((t) => <Tag key={t} label={`#${t}`} />)}</div> : null}
      {children.length ? (
        <Section title="Subcollections">
          <div className="j-list">{children.map(({ c, n }) => <Row key={c.id} title={c.title} meta={plural(n, 'item')} onPress={() => go({ name: 'journal-collection', id: c.id })} />)}</div>
        </Section>
      ) : null}
      {entries.length ? (
        <div className="j-columns">
          <div className="j-col">
            <div className="j-searchbar">
              <Field value={q} onChangeText={setQ} placeholder="Search this collection" />
              <IconBtn icon="outline" label={arranging ? 'Done arranging' : 'Arrange order'} active={arranging} onPress={() => setArranging((a) => !a)} />
            </div>
            <Section title={arranging ? 'Arrange — your order' : 'Contents'}>
              <div className="j-list">
                {shown.map((e, i) => (
                  <Row key={`${e.type}${e.id}`} title={e.title} subtitle={e.subtitle} pinned={e.pinned} left={<Tag label={e.kind} tint={tint(e)} />}
                    onPress={arranging ? undefined : () => go(routeOf(e))}
                    right={arranging ? (
                      <MoveButtons title={e.title} up={i > 0 && !query} down={i < shown.length - 1 && !query}
                        onUp={() => store.moveInCollection(col.id, e.type as CollectionItemType, e.id, -1)} onDown={() => store.moveInCollection(col.id, e.type as CollectionItemType, e.id, 1)}
                        extra={<IconBtn icon="close" label={`Remove ${e.title} from this collection`} onPress={() => remove(e)} />} />
                    ) : undefined} />
                ))}
                {!shown.length ? <span className="small muted">Nothing here matches.</span> : null}
              </div>
            </Section>
          </div>
          {!arranging && !query ? (
            <div className="j-col">
              {group('Notes', entries.filter((e) => e.type === 'document' && e.docKind === 'note'))}
              {group('Active investigations', entries.filter((e) => e.type === 'investigation'))}
              {group('Related dispatches', entries.filter((e) => e.type === 'document' && e.docKind !== 'note'))}
              {group('Recently modified', recentlyChanged)}
            </div>
          ) : null}
        </div>
      ) : (
        <Empty kanji="空" title="An empty archive" body="Add records from the SHINOBI archive, or start a note, thread or investigation that lives here." action={{ label: 'Add something', onPress: () => setAdding(true) }} />
      )}

      <Sheet visible={adding} onClose={() => setAdding(false)} title={`Add to ${col.title}`}>
        <div className="j-list">
          <Row title="SHINOBI record" subtitle="Character, chapter, place, event, jutsu…" onPress={() => { setAdding(false); setPicking(true); }} />
          <Row title="Something already in the Journal" subtitle="A note, dispatch or investigation" onPress={() => { setAdding(false); setAttachDoc(true); }} />
          <Row title="New Field Note here" onPress={() => newDoc('note')} />
          <Row title="New thread here" onPress={() => newDoc('thread')} />
          <Row title="New essay here" onPress={() => newDoc('essay')} />
          <Row title="New investigation here" onPress={() => { const i = store.createInvestigation({ title: `${col.title} — investigation`, collectionIds: [col.id] }); setAdding(false); go({ name: 'journal-investigation', id: i.id }); }} />
          {!col.parentId ? <Row title="Subcollection" onPress={() => { setAdding(false); setNaming(true); }} /> : null}
        </div>
      </Sheet>
      <ReferencePicker visible={picking} onClose={() => setPicking(false)} title={`Add to ${col.title}`}
        already={entries.filter((e) => e.type === 'reference').map((e) => store.getReference(e.id)!.key)}
        onPick={(r) => store.saveReference({ key: r.key, label: r.label, subtitle: r.subtitle, collectionIds: [col.id] })} />
      <ExistingPicker store={store} visible={attachDoc} onClose={() => setAttachDoc(false)} collectionId={col.id} />
      {editing ? <EditCollection store={store} col={col} onClose={() => setEditing(false)} /> : null}
      <NameSheet visible={naming} onClose={() => setNaming(false)} title="New subcollection" placeholder="Day one" onSubmit={(name) => { store.createCollection({ title: name, parentId: col.id }); setNaming(false); }} />
    </JournalPage>
  );
}

function ExistingPicker({ store, visible, onClose, collectionId }: { store: JournalStore; visible: boolean; onClose: () => void; collectionId: string }) {
  const docs = useJournalQuery((s) => s.listDocuments({ includeArchived: true }), [], []);
  const invs = useJournalQuery((s) => s.listInvestigations(), [], []);
  const inside = useJournalQuery((s) => new Set(s.collectionItems(collectionId).map((i) => `${i.itemType}:${i.itemId}`)), [collectionId], new Set<string>());
  const all = [...docs.map((d) => ({ type: 'document' as const, id: d.id, title: d.title || 'Untitled', meta: `${DOC_KIND_LABEL[d.kind]} · ${DOC_STATUS_LABEL[d.status]}` })),
    ...invs.map((i) => ({ type: 'investigation' as const, id: i.id, title: i.title, meta: 'Investigation' }))];
  return (
    <Sheet visible={visible} onClose={onClose} title="Add from the Journal">
      <div className="j-list">
        {all.map((x) => {
          const has = inside.has(`${x.type}:${x.id}`);
          return <Row key={`${x.type}${x.id}`} title={x.title} meta={x.meta} right={has ? <Tag label="Added" /> : undefined} selected={has}
            onPress={() => (has ? store.removeFromCollection(collectionId, x.type, x.id) : store.addToCollection(collectionId, x.type, x.id))}
            label={`${x.title}, ${has ? 'in this collection, click to remove' : 'click to add'}`} />;
        })}
      </div>
      {!all.length ? <Empty kanji="無" title="Nothing written yet" body="Notes, dispatches and investigations you create will appear here." /> : null}
    </Sheet>
  );
}

function EditCollection({ store, col, onClose }: { store: JournalStore; col: JournalCollection; onClose: () => void }) {
  const [title, setTitle] = useState(col.title);
  const [description, setDescription] = useState(col.description);
  const [tags, setTags] = useState(col.tags.join(', '));
  const [accent, setAccent] = useState(col.accent ?? ACCENTS[0]);
  const [pinned, setPinned] = useState(col.pinned);
  const parents = useJournalQuery((s) => s.listCollections({ parentId: null }).filter((c) => c.id !== col.id), [col.id], []);
  const hasChildren = useJournalQuery((s) => s.listCollections({ parentId: col.id }).length > 0, [col.id], false);
  const [parentId, setParentId] = useState<string | null>(col.parentId);
  const [error, setError] = useState<string | null>(null);
  const { ask, dialog } = useConfirm();
  const save = () => {
    try { store.updateCollection(col.id, { title, description, tags: tagsFrom(tags), accent, pinned, parentId }); onClose(); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };
  return (
    <Sheet visible onClose={onClose} title="Edit collection">
      <Field label="Title" value={title} onChangeText={setTitle} onSubmit={save} />
      <Field label="Description" value={description} onChangeText={setDescription} multiline />
      <Field label="Tags" value={tags} onChangeText={setTags} spellCheck={false} />
      <span className="label muted">Accent</span>
      <div className="j-swatches" role="radiogroup" aria-label="Accent colour">
        {ACCENTS.map((a) => <button key={a} type="button" role="radio" aria-checked={accent === a} aria-label={`Accent colour ${a}`} className="j-swatch" style={{ background: a }} onClick={() => setAccent(a)} />)}
      </div>
      <label className="j-switch"><span className="bodyStrong">Pinned on the Journal home</span><input type="checkbox" role="switch" checked={pinned} onChange={(e) => setPinned(e.target.checked)} /></label>
      {!hasChildren && parents.length ? (
        <>
          <span className="label muted">Inside another collection</span>
          <Chips options={[{ key: '__none', label: 'None' }, ...parents.map((p) => ({ key: p.id, label: p.title }))]} value={parentId ?? '__none'} onChange={(k) => setParentId(k === '__none' ? null : k)} />
        </>
      ) : null}
      {error ? <span className="small" style={{ color: 'var(--c-seal)' }}>{error}</span> : null}
      <div className="j-actions">
        <Action label="Save" icon="check" primary onPress={save} />
        <Action label="Delete collection" icon="trash" danger onPress={() => ask('Delete this collection?', 'Its references, notes and dispatches stay in your Journal. You can restore the collection later.', 'Delete', () => { store.deleteCollection(col.id); onClose(); goBack(); })} />
      </div>
      {dialog}
    </Sheet>
  );
}
