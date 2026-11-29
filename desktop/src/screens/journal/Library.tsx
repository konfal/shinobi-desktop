import { useDeferredValue, useState } from 'react';

import type { JournalStore, SortKey } from '@/features/journal/data/store';
import { KIND_PLURAL } from '@/features/journal/model/canonical';
import { formatWhen, plural } from '@/features/journal/model/format';
import { ENTITY_KINDS, type JournalEntityKind, type JournalReference } from '@/features/journal/model/types';
import { getJournal, useJournalQuery } from '@/features/journal/state/journal';

import { Action, AddToCollectionSheet, Chips, Empty, Field, go, IconBtn, JournalPage, Notice, ReferencePicker, Row, Seal, Tag, useConfirm, useResolved, WithJournal, elementTint } from './kit';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'saved', label: 'Date saved' }, { key: 'modified', label: 'Last changed' }, { key: 'title', label: 'Title' }, { key: 'type', label: 'Type' },
];

/** Library of saved references (mobile /journal/library). Ctrl-click or right-click selects several. */
export function JournalLibrary({ tag, collection }: { tag?: string; collection?: string }) {
  return <WithJournal>{(store) => <Library store={store} initialTag={tag} initialCollection={collection} />}</WithJournal>;
}

function Library({ store, initialTag, initialCollection }: { store: JournalStore; initialTag?: string; initialCollection?: string }) {
  const [q, setQ] = useState('');
  const query = useDeferredValue(q);
  const [kind, setKind] = useState<JournalEntityKind | 'all'>('all');
  const [collectionId, setCollectionId] = useState<string | null>(initialCollection ?? null);
  const [tag, setTag] = useState<string | null>(initialTag ?? null);
  const [sort, setSort] = useState<SortKey>('saved');
  const [grid, setGrid] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [picking, setPicking] = useState(false);
  const [showFilters, setShowFilters] = useState(!!(initialTag || initialCollection));
  const { ask, dialog } = useConfirm();

  const refs = useJournalQuery((s) => s.listReferences({ kind: kind === 'all' ? undefined : kind, collectionId: collectionId ?? undefined, tag: tag ?? undefined, query, sort }), [kind, collectionId, tag, query, sort], []);
  const counts = useJournalQuery((s) => s.counts(), [], { references: 0, byKind: {} as Record<string, number>, collections: 0, documents: 0, investigations: 0, attachments: 0 });
  const collections = useJournalQuery((s) => s.listCollections(), [], []);
  const tags = useJournalQuery((s) => s.allTags().slice(0, 30), [], []);
  const recent = useJournalQuery((s) => s.recentlyAccessed(8), [], []);
  const dups = useJournalQuery((s) => s.duplicateGroups(), [], []);

  const toggle = (id: string) => setSelected((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  const endSelect = () => { setSelecting(false); setSelected([]); };
  const press = (r: JournalReference, e?: React.MouseEvent) => {
    if (selecting || e?.ctrlKey || e?.metaKey) { setSelecting(true); toggle(r.id); return; }
    go({ name: 'journal-reference', id: r.id });
  };

  return (
    <JournalPage label="Journal · Library · 蔵" title="Library" wide
      caption={`${plural(counts.references, 'saved record')}. Each one points to the live SHINOBI record; your notes on it are yours alone.`}
      right={<Action icon="plus" label="Save a reference" primary onPress={() => setPicking(true)} />}>
      <div className="j-searchbar">
        <Field value={q} onChangeText={setQ} placeholder="Search names, notes, tags" />
        <IconBtn icon="outline" label={showFilters ? 'Hide filters' : 'Show filters'} active={showFilters} onPress={() => setShowFilters((v) => !v)} />
      </div>
      <Chips<JournalEntityKind | 'all'> options={[{ key: 'all', label: 'All', count: counts.references }, ...ENTITY_KINDS.filter((k) => counts.byKind[k]).map((k) => ({ key: k, label: KIND_PLURAL[k], count: counts.byKind[k] }))]}
        value={kind} onChange={setKind} />
      {showFilters ? (
        <div className="j-stack-2">
          <Chips options={SORTS} value={sort} onChange={setSort} />
          {collections.length ? <Chips options={collections.map((c) => ({ key: c.id, label: c.title }))} value={collectionId} onChange={(id) => setCollectionId((c) => (c === id ? null : id))} /> : null}
          {tags.length ? <Chips options={tags.map((t) => ({ key: t.tag, label: `#${t.tag}`, count: t.count }))} value={tag} onChange={(t) => setTag((c) => (c === t ? null : t))} /> : null}
        </div>
      ) : null}
      {dups.length ? <Notice tone="warn">{`Possible duplicates: ${dups.map((g) => `${g[0].label} (${g.length})`).join(', ')} — saved from different records with the same name.`}</Notice> : null}
      {!q && !collectionId && !tag && kind === 'all' && recent.length ? (
        <div className="j-stack-2"><span className="label muted">Recently opened</span>
          <Chips options={recent.map((r) => ({ key: r.id, label: r.label }))} value={null} onChange={(id) => go({ name: 'journal-reference', id })} /></div>
      ) : null}

      <div className="j-toolbar">
        <span className="caption muted j-grow">{selecting ? `${selected.length} selected` : plural(refs.length, 'result')}</span>
        {selecting ? (
          <>
            <IconBtn icon="check" label="Select all shown" onPress={() => setSelected(refs.map((r) => r.id))} />
            <IconBtn icon="close" label="Stop selecting (Esc)" onPress={endSelect} />
          </>
        ) : (
          <>
            <IconBtn icon={grid ? 'outline' : 'split'} label={grid ? 'Show as list' : 'Show as grid'} onPress={() => setGrid((g) => !g)} />
            <IconBtn icon="check" label="Select several (or Ctrl-click)" onPress={() => setSelecting(true)} />
          </>
        )}
      </div>
      {selecting && selected.length ? (
        <div className="j-bulk">
          <Action label="Collection" icon="folder" onPress={() => setAdding(true)} />
          <Action label="Pin" icon="pin" onPress={() => { store.batch(() => selected.forEach((id) => store.updateReference(id, { pinned: true }))); endSelect(); }} />
          <Action label="Remove" icon="trash" danger onPress={() => ask('Remove from Library?', `${plural(selected.length, 'reference')} will be removed with their notes. You can restore them from Recently removed.`, 'Remove', () => {
            store.batch(() => selected.forEach((id) => store.removeReference(id)));
            endSelect();
          })} />
        </div>
      ) : null}

      <div className={grid ? 'j-cards' : 'j-list'} onKeyDown={(e) => { if (e.key === 'Escape' && selecting) endSelect(); }}>
        {refs.map((r) => grid
          ? <GridCard key={r.id} r={r} selected={selected.includes(r.id)} onPress={(e) => press(r, e)} />
          : <ListRow key={r.id} r={r} selecting={selecting} selected={selected.includes(r.id)} onPress={(e) => press(r, e)} onContext={() => { setSelecting(true); toggle(r.id); }} />)}
      </div>
      {!refs.length ? (counts.references
        ? <Empty kanji="無" title="Nothing matches" body="Try another word, or clear the filters." />
        : <Empty kanji="蔵" title="Your Library is empty" body="Save a character, chapter, place, event or jutsu from its page with the Journal button, or search for one here." action={{ label: 'Save a reference', onPress: () => setPicking(true) }} />) : null}
      <RemovedLink />
      <AddToCollectionSheet visible={adding} onClose={() => { setAdding(false); endSelect(); }} items={selected.map((id) => ({ type: 'reference' as const, id }))} />
      <ReferencePicker visible={picking} onClose={() => setPicking(false)} title="Save a reference" onPick={(r) => go({ name: 'journal-save', kind: r.key.kind, id: r.key.id })} />
      {dialog}
    </JournalPage>
  );
}

function ListRow({ r, selecting, selected, onPress, onContext }: { r: JournalReference; selecting: boolean; selected: boolean; onPress: (e: React.MouseEvent) => void; onContext: () => void }) {
  const live = useResolved(r.key, r.label);
  return (
    <button type="button" className="j-row" aria-pressed={selecting ? selected : undefined} onClick={onPress} onContextMenu={(e) => { e.preventDefault(); onContext(); }}
      aria-label={`${live.kind}: ${live.label}${r.annotation ? `. Note: ${r.annotation}` : ''}`}>
      {selecting ? <span className="j-box" data-on={selected || undefined} /> : null}
      <span className="j-row__text">
        <span className="j-row__title">{r.pinned ? <Seal /> : null}<span className="caption" style={{ color: 'var(--c-canon)' }}>{live.kind}</span>{live.status !== 'ok' ? <Tag label={live.status === 'hidden' ? 'Hidden' : 'Unavailable'} /> : null}</span>
        <span className="bodyStrong">{live.status === 'ok' ? live.label : r.label}</span>
        {r.annotation ? <span className="caption secondary j-clamp2">{`“${r.annotation}”`}</span> : <span className="caption muted j-clamp1">{live.subtitle}</span>}
        {r.tags.length ? <span className="caption muted j-clamp1">{r.tags.map((t) => `#${t}`).join('  ')}</span> : null}
      </span>
      <span className="caption muted">{formatWhen(r.createdAt)}</span>
    </button>
  );
}

function GridCard({ r, selected, onPress }: { r: JournalReference; selected: boolean; onPress: (e: React.MouseEvent) => void }) {
  const live = useResolved(r.key, r.label);
  return (
    <button type="button" className="j-card" style={{ borderTopColor: elementTint(live.element), ['--j-k' as string]: elementTint(live.element, 'secondary') }} aria-pressed={selected || undefined} onClick={onPress} aria-label={`${live.kind}: ${live.label}`}>
      <span className="j-row__title"><span className="caption j-grow" style={{ color: 'var(--c-canon)' }}>{live.kind}</span>{r.pinned ? <Seal /> : null}</span>
      <span className="jp j-card__kanji">{'nameJp' in live && live.nameJp ? live.nameJp.slice(0, 2) : '記'}</span>
      <span className="bodyStrong j-clamp2">{live.status === 'ok' ? live.label : r.label}</span>
      {r.annotation ? <span className="caption secondary j-clamp2">{r.annotation}</span> : null}
    </button>
  );
}

function RemovedLink() {
  const removed = useJournalQuery((s) => s.listReferences({ includeDeleted: true }).filter((r) => r.deletedAt && !s.referenceByKey(r.key)).slice(0, 20), [], []);
  const [open, setOpen] = useState(false);
  if (!removed.length) return null;
  return (
    <div className="j-list j-removed">
      <Row title={`Recently removed · ${removed.length}`} subtitle="Restore a reference together with its notes" onPress={() => setOpen((o) => !o)} />
      {open ? removed.map((r) => (
        <Row key={r.id} title={r.label} subtitle={r.annotation || undefined} meta={`Removed ${formatWhen(r.deletedAt)}`}
          right={<Action label="Restore" onPress={() => getJournal()?.restoreReference(r.id)} />} />
      )) : null}
    </div>
  );
}
