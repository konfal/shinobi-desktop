import { useDeferredValue, useState } from 'react';

import type { JournalStore } from '@/features/journal/data/store';
import { previewLine, referencesIn } from '@/features/journal/model/blocks';
import { formatWhen, plural } from '@/features/journal/model/format';
import { DOC_KIND_LABEL, DOC_KINDS, DOC_STATUS_LABEL, DOC_STATUSES, type DocKind, type DocStatus, type JournalDocument } from '@/features/journal/model/types';
import { useJournalQuery } from '@/features/journal/state/journal';

import { Action, AttachmentThumb, Chips, Empty, Field, go, IconBtn, JournalPage, Row, Seal, Section, Tag, WithJournal } from './kit';

const FORMATS: { kind: DocKind; kanji: string; title: string; body: string }[] = [
  { kind: 'thread', kanji: '連', title: 'Thread', body: 'A dispatch of numbered posts, counted for X, Bluesky or Threads.' },
  { kind: 'essay', kanji: '論', title: 'Essay', body: 'Long-form: character analysis, theory, philosophy, event breakdowns.' },
  { kind: 'note', kanji: '記', title: 'Field Note', body: 'A quick observation, kept private.' },
];

/** Writing Studio (mobile /journal/studio). */
export function JournalStudio() {
  return <WithJournal>{(store) => <Studio store={store} />}</WithJournal>;
}

function Studio({ store }: { store: JournalStore }) {
  const drafts = useJournalQuery((s) => s.listDocuments({ statuses: ['draft', 'in_progress'] }), [], []);
  const ready = useJournalQuery((s) => s.listDocuments({ statuses: ['ready'] }), [], []);
  const create = (kind: DocKind) => go({ name: 'journal-doc', id: store.createDocument({ kind }).id });
  return (
    <JournalPage label="Journal · Writing Studio" kanji="筆" title="Writing Studio" caption="Turn what you have collected into something worth sharing."
      right={<Action label="All dispatches" icon="arrow" onPress={() => go({ name: 'journal-dispatches' })} />}>
      <div className="j-formats">
        {FORMATS.map((f) => (
          <button key={f.kind} type="button" className="j-format" onClick={() => create(f.kind)} aria-label={`New ${f.title}. ${f.body}`}>
            <span className="jp j-paper j-format__kanji">{f.kanji}</span>
            <span className="j-row__text"><span className="subheading">{`New ${f.title.toLowerCase()}`}</span><span className="caption secondary">{f.body}</span></span>
          </button>
        ))}
      </div>
      <Section title={`Unfinished scrolls · ${drafts.length}`} kanji="稿">
        <div className="j-list">{drafts.length ? drafts.map((d) => <DocRow key={d.id} d={d} />) : <span className="small muted">No drafts in progress.</span>}</div>
      </Section>
      {ready.length ? <Section title={`Ready to publish · ${ready.length}`} kanji="発"><div className="j-list">{ready.map((d) => <DocRow key={d.id} d={d} />)}</div></Section> : null}
    </JournalPage>
  );
}

function DocRow({ d, right }: { d: JournalDocument; right?: React.ReactNode }) {
  const refs = referencesIn(d.content).length;
  const firstImage = d.cover ?? (d.kind === 'thread' ? d.content.posts.find((p) => p.attachments.length)?.attachments[0] : d.content.blocks.find((b) => b.type === 'image')?.attachmentId);
  return (
    <Row title={d.title || 'Untitled'} pinned={d.pinned} subtitle={previewLine(d.content, d.kind, 110) || 'Empty so far'}
      meta={[DOC_KIND_LABEL[d.kind], DOC_STATUS_LABEL[d.status], d.kind === 'thread' ? plural(d.content.posts.length, 'post') : null, plural(d.wordCount, 'word'), refs ? plural(refs, 'reference') : null, `edited ${formatWhen(d.updatedAt)}`].filter(Boolean).join(' · ')}
      left={firstImage ? <AttachmentThumb id={firstImage} size={48} /> : undefined}
      right={right ?? (d.conflict ? <Tag label="Two versions" tint="var(--c-estimate)" /> : undefined)}
      onPress={() => go({ name: 'journal-doc', id: d.id })} />
  );
}

/** Every note, thread and essay (mobile /journal/dispatches). */
export function JournalDispatches() {
  return <WithJournal>{(store) => <Dispatches store={store} />}</WithJournal>;
}

function Dispatches({ store }: { store: JournalStore }) {
  const [kinds, setKinds] = useState<DocKind[]>([]);
  const [status, setStatus] = useState<DocStatus | 'all'>('all');
  const [collectionId, setCollectionId] = useState<string | null>(null);
  const [investigationId, setInvestigationId] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [sort, setSort] = useState<'modified' | 'created' | 'title'>('modified');
  const [q, setQ] = useState('');
  const query = useDeferredValue(q);
  const [filters, setFilters] = useState(false);
  const docs = useJournalQuery((s) => s.listDocuments({
    kinds: kinds.length ? kinds : undefined, statuses: status === 'all' ? undefined : [status], collectionId: collectionId ?? undefined,
    investigationId: investigationId ?? undefined, tag: tag ?? undefined, query, sort, includeArchived: status === 'archived',
  }), [kinds, status, collectionId, investigationId, tag, query, sort], []);
  const collections = useJournalQuery((s) => s.listCollections(), [], []);
  const investigations = useJournalQuery((s) => s.listInvestigations(), [], []);
  const tags = useJournalQuery((s) => s.allTags(), [], []);
  const deleted = useJournalQuery((s) => s.deletedDocuments(), [], []);
  return (
    <JournalPage label="Journal · Dispatches" kanji="便" title="Dispatches" caption="Every note, thread and essay. “Published” means you marked it as posted elsewhere." wide
      right={<Action icon="plus" label="New thread" primary onPress={() => go({ name: 'journal-doc', id: store.createDocument({ kind: 'thread' }).id })} />}>
      <div className="j-searchbar">
        <Field value={q} onChangeText={setQ} placeholder="Search titles and text" />
        <IconBtn icon="outline" label={filters ? 'Hide filters' : 'More filters'} active={filters} onPress={() => setFilters((f) => !f)} />
      </div>
      <div className="j-stack-2">
        <Chips options={DOC_KINDS.map((k) => ({ key: k, label: DOC_KIND_LABEL[k] }))} value={kinds} onChange={(k) => setKinds((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]))} />
        <Chips options={[{ key: 'all' as const, label: 'Active' }, ...DOC_STATUSES.map((s) => ({ key: s, label: DOC_STATUS_LABEL[s] }))]} value={status} onChange={setStatus} />
        {filters ? (
          <>
            <Chips options={[{ key: 'modified' as const, label: 'Last edited' }, { key: 'created' as const, label: 'Created' }, { key: 'title' as const, label: 'Title' }]} value={sort} onChange={setSort} />
            {collections.length ? <Chips options={collections.map((c) => ({ key: c.id, label: c.title }))} value={collectionId} onChange={(c) => setCollectionId((x) => (x === c ? null : c))} /> : null}
            {investigations.length ? <Chips options={investigations.map((i) => ({ key: i.id, label: i.title }))} value={investigationId} onChange={(i) => setInvestigationId((x) => (x === i ? null : i))} /> : null}
            {tags.length ? <Chips options={tags.map((t) => ({ key: t.tag, label: `#${t.tag}` }))} value={tag} onChange={(t) => setTag((x) => (x === t ? null : t))} /> : null}
          </>
        ) : null}
      </div>
      <div className="j-list">
        {docs.map((d) => (
          <div key={d.id} className="j-dispatch">
            <DocRow d={d} />
            <div className="j-inline-actions">
              {d.pinned ? <Seal /> : null}
              <Action label="Duplicate" icon="copy" onPress={() => { const c = store.duplicateDocument(d.id); if (c) go({ name: 'journal-doc', id: c.id }); }} />
              <Action label="Export" icon="share" onPress={() => go({ name: 'journal-export', id: d.id, type: 'document' })} />
              {d.status !== 'archived' ? <Action label="Archive" onPress={() => store.updateDocument(d.id, { status: 'archived' })} /> : <Action label="Unarchive" onPress={() => store.updateDocument(d.id, { status: 'draft' })} />}
            </div>
          </div>
        ))}
      </div>
      {!docs.length ? <Empty kanji="便" title="Nothing here" body={q || kinds.length || status !== 'all' ? 'No dispatches match these filters.' : 'Start a thread, essay or note in the Writing Studio.'} /> : null}
      {deleted.length ? (
        <Section title={`Recently deleted · ${deleted.length}`}>
          <div className="j-list">
            {deleted.map((d) => <Row key={d.id} title={d.title || 'Untitled'} meta={`${DOC_KIND_LABEL[d.kind]} · deleted ${formatWhen(d.deletedAt)}`} right={<Action label="Restore" onPress={() => store.restoreDocument(d.id)} />} />)}
          </div>
          <span className="caption muted">Deleted writing is kept so it can be restored.</span>
        </Section>
      ) : null}
    </JournalPage>
  );
}
