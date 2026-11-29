import { useDeferredValue, useState } from 'react';

import type { SearchType } from '@/features/journal/data/store';
import { formatWhen } from '@/features/journal/model/format';
import { useJournalQuery } from '@/features/journal/state/journal';

import type { Route } from '../../router/routes';
import { Chips, Empty, Field, go, JournalPage, Row, Tag, WithJournal } from './kit';

const TYPES: { key: SearchType; label: string }[] = [
  { key: 'document', label: 'Writing' }, { key: 'reference', label: 'References' }, { key: 'collection', label: 'Collections' },
  { key: 'investigation', label: 'Investigations' }, { key: 'tag', label: 'Tags' },
];
const TYPE_LABEL: Record<SearchType, string> = { document: 'Writing', reference: 'Reference', collection: 'Collection', investigation: 'Investigation', tag: 'Tag' };

/** One search over the whole Journal, on this computer (mobile /journal/search). */
export function JournalSearch() {
  return <WithJournal>{() => <Search />}</WithJournal>;
}

function routeFor(type: SearchType, id: string): Route {
  if (type === 'document') return { name: 'journal-doc', id };
  if (type === 'reference') return { name: 'journal-reference', id };
  if (type === 'collection') return { name: 'journal-collection', id };
  if (type === 'investigation') return { name: 'journal-investigation', id };
  return { name: 'journal-library', tag: id };
}

function Search() {
  const [q, setQ] = useState('');
  const query = useDeferredValue(q);
  const [types, setTypes] = useState<SearchType[]>([]);
  const [collectionId, setCollectionId] = useState<string | null>(null);
  const collections = useJournalQuery((s) => s.listCollections(), [], []);
  const hits = useJournalQuery((s) => s.search(query, { types, collectionId: collectionId ?? undefined }), [query, types, collectionId], []);
  return (
    <JournalPage label="Journal · Search" kanji="索" title="Search">
      <Field value={q} onChangeText={setQ} placeholder="Notes, threads, references, tags…" autoFocus onSubmit={() => { const h = hits[0]; if (h) go(routeFor(h.type, h.id)); }} />
      <div className="j-stack-2">
        <Chips options={TYPES} value={types} onChange={(t) => setTypes((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))} />
        {collections.length ? <Chips options={collections.map((c) => ({ key: c.id, label: `in ${c.title}` }))} value={collectionId} onChange={(c) => setCollectionId((x) => (x === c ? null : c))} /> : null}
      </div>
      <div className="j-list">
        {hits.map((h) => (
          <Row key={`${h.type}${h.id}`} title={h.title} subtitle={h.snippet || undefined} meta={[h.detail, h.updatedAt ? formatWhen(h.updatedAt) : null].filter(Boolean).join(' · ')}
            left={<Tag label={TYPE_LABEL[h.type]} tint={h.type === 'reference' ? 'var(--c-canon)' : 'var(--c-text-secondary)'} />} onPress={() => go(routeFor(h.type, h.id))} />
        ))}
      </div>
      {query.trim() && !hits.length ? <Empty kanji="無" title="Nothing found" body="Every word must appear. Try fewer or different words." /> : null}
      {!query.trim() ? <p className="small muted">Searches titles, text, annotations, research questions, working notes and tags — all on this computer.</p> : null}
    </JournalPage>
  );
}
