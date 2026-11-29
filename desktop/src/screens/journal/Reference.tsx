import { useEffect, useState } from 'react';

import type { JournalStore } from '@/features/journal/data/store';
import { formatWhen, plural } from '@/features/journal/model/format';
import { DOC_KIND_LABEL, keyString } from '@/features/journal/model/types';
import { useJournalQuery } from '@/features/journal/state/journal';

import { goBack } from '../../router/router';
import { tagsFrom, useAutosave } from './autosave';
import { Action, AddToCollectionSheet, Chips, Empty, Field, go, JournalPage, openEntity, RefCard, Row, SaveStatus, Section, useConfirm, WithJournal } from './kit';

/** A saved reference with the reader's note and tags (mobile /journal/reference/[id]). */
export function JournalReference({ id }: { id: string }) {
  return <WithJournal>{(store) => <Reference key={id} store={store} id={id} />}</WithJournal>;
}

function Reference({ store, id }: { store: JournalStore; id: string }) {
  const ref = useJournalQuery((s) => s.getReference(id), [id], undefined);
  const collections = useJournalQuery((s) => (ref ? s.collectionsOf('reference', ref.id) : []), [ref?.id], []);
  const uses = useJournalQuery((s) => (ref ? s.usesOfEntity(ref.key) : { documents: [], investigations: [] }), [ref?.id], { documents: [], investigations: [] });
  const investigations = useJournalQuery((s) => s.listInvestigations(), [], []);
  const [annotation, setAnnotation] = useState(ref?.annotation ?? '');
  const [tags, setTags] = useState(ref?.tags.join(', ') ?? '');
  const [adding, setAdding] = useState(false);
  const save = useAutosave(() => store.updateReference(id, { annotation, tags: tagsFrom(tags) }));
  const { ask, dialog } = useConfirm();

  useEffect(() => { store.touchReference(id); }, [id, store]);

  if (!ref) return <JournalPage label="Library" title="Not found"><Empty kanji="無" title="This reference no longer exists" body="It may have been removed on another screen." /></JournalPage>;
  if (ref.deletedAt) {
    return (
      <JournalPage label="Library" title={ref.label}>
        <Empty kanji="消" title="Removed from your Library" body={`Removed ${formatWhen(ref.deletedAt)}. Your note is still here and comes back if you restore it.`} action={{ label: 'Restore', onPress: () => store.restoreReference(ref.id) }} />
      </JournalPage>
    );
  }
  const newDispatch = () => {
    const d = store.createDocument({ kind: 'thread', title: ref.label, content: { v: 1, blocks: [], posts: [{ id: 'p1', text: '', attachments: [], refs: [{ key: ref.key, label: ref.label, annotation: ref.annotation || undefined }] }] } });
    go({ name: 'journal-doc', id: d.id });
  };

  return (
    <JournalPage label={`Library · saved ${formatWhen(ref.createdAt)}`} kanji="典" title={ref.label} wide>
      <div className="j-columns">
        <div className="j-col j-stack-4">
          <RefCard refKey={ref.key} label={ref.label} />
          <Field label="My note" value={annotation} multiline placeholder="Your interpretation, questions, connections…"
            onChangeText={(t) => { setAnnotation(t); save.schedule(); }} onBlur={save.flush} />
          <Field label="Tags" value={tags} placeholder="uchiha, loyalty" spellCheck={false}
            onChangeText={(t) => { setTags(t); save.schedule(); }} onBlur={save.flush} />
          <SaveStatus {...save} />
          {ref.annotationUpdatedAt ? <span className="caption muted">{`Note last changed ${formatWhen(ref.annotationUpdatedAt)}`}</span> : null}
          <div className="j-actions">
            <Action label="Open record" icon="arrow" onPress={() => { save.flush(); openEntity(ref.key); }} />
            <Action label={ref.pinned ? 'Unpin' : 'Pin'} icon="pin" onPress={() => store.updateReference(ref.id, { pinned: !ref.pinned })} />
            <Action label="Collections" icon="folder" onPress={() => setAdding(true)} />
            <Action label="Start a thread" icon="note" onPress={() => { save.flush(); newDispatch(); }} />
          </div>
          <div><Action label="Remove from Library" icon="trash" danger onPress={() => ask('Remove from Library?', 'It is removed from all collections. You can restore it, with your note, from Recently removed.', 'Remove', () => { store.removeReference(ref.id); goBack(); })} /></div>
        </div>
        <div className="j-col">
          <Section title={`In collections · ${collections.length}`}>
            <div className="j-list">
              {collections.length ? collections.map((c) => (
                <Row key={c.id} title={c.title} onPress={() => go({ name: 'journal-collection', id: c.id })} right={<Action label="Remove" onPress={() => store.removeFromCollection(c.id, 'reference', ref.id)} />} />
              )) : <span className="small muted">Not in any collection yet.</span>}
            </div>
          </Section>
          {investigations.length ? (
            <Section title="Add to an investigation">
              <Chips options={investigations.map((i) => ({ key: i.id, label: uses.investigations.some((u) => u.id === i.id) ? `✓ ${i.title}` : i.title }))}
                value={uses.investigations.map((i) => i.id)} onChange={(invId) => store.addInvestigationItem(invId, { kind: 'reference', target: keyString(ref.key) })} />
            </Section>
          ) : null}
          <Section title={`Used in · ${plural(uses.documents.length + uses.investigations.length, 'place')}`}>
            <div className="j-list">
              {uses.documents.map((d) => <Row key={d.id} title={d.title || 'Untitled'} meta={DOC_KIND_LABEL[d.kind]} onPress={() => go({ name: 'journal-doc', id: d.id })} />)}
              {uses.investigations.map((i) => <Row key={i.id} title={i.title} meta="Investigation" onPress={() => go({ name: 'journal-investigation', id: i.id })} />)}
              {!uses.documents.length && !uses.investigations.length ? <span className="small muted">Not referenced in any writing yet.</span> : null}
            </div>
          </Section>
        </div>
      </div>
      <AddToCollectionSheet visible={adding} onClose={() => setAdding(false)} items={[{ type: 'reference', id: ref.id }]} />
      {dialog}
    </JournalPage>
  );
}
