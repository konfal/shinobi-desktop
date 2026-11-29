import { useState } from 'react';

import type { JournalStore } from '@/features/journal/data/store';
import { KIND_LABEL, resolveKey } from '@/features/journal/model/canonical';
import { entityKeySchema, type EntityKey } from '@/features/journal/model/types';
import { useUser } from '@/store/user';

import { goBack, navigate } from '../../router/router';
import { tagsFrom } from './autosave';
import { Action, CollectionChooser, Field, JournalPage, Notice, RefCard, WithJournal } from './kit';

/**
 * "Save to Journal" for any SHINOBI record (mobile /journal/save). Saving points
 * at the canonical record (nothing is copied). Cancel leaves everything unchanged.
 */
export function JournalSave({ kind, id }: { kind: string; id: string }) {
  return <WithJournal>{(store) => <Save key={`${kind}:${id}`} store={store} kind={kind} id={id} />}</WithJournal>;
}

function Save({ store, kind, id }: { store: JournalStore; kind: string; id: string }) {
  const parsed = entityKeySchema.safeParse({ kind, id });
  const progress = useUser((s) => s.progress);
  const key: EntityKey | null = parsed.success ? parsed.data : null;
  const existing = key ? store.referenceByKey(key) : undefined;
  const [annotation, setAnnotation] = useState('');
  const [tags, setTags] = useState('');
  const [pinned, setPinned] = useState(existing?.pinned ?? false);
  const [chosen, setChosen] = useState<string[]>(() => (existing ? store.collectionsOf('reference', existing.id).map((c) => c.id) : []));

  const close = () => (window.history.length > 1 ? goBack() : navigate({ name: 'journal' }, { replace: true }));
  if (!key) return <JournalPage label="Save to Journal" title="Cannot save"><Notice tone="error">This record cannot be saved: the link is not valid.</Notice></JournalPage>;
  const r = resolveKey(key, progress);
  if (r.status !== 'ok') {
    return (
      <JournalPage label="Save to Journal" title="Cannot save">
        <Notice tone="warn">{r.status === 'hidden' ? 'This record is beyond your spoiler setting.' : 'This record is not in the SHINOBI archive.'}</Notice>
        <div><Action label="Close" onPress={close} /></div>
      </JournalPage>
    );
  }
  const save = () => {
    const res = store.saveReference({ key, label: r.title, subtitle: r.subtitle, annotation, tags: tagsFrom(tags), pinned, collectionIds: chosen });
    if (existing) for (const c of store.collectionsOf('reference', res.reference.id)) if (!chosen.includes(c.id)) store.removeFromCollection(c.id, 'reference', res.reference.id);
    if (!pinned && res.reference.pinned) store.updateReference(res.reference.id, { pinned: false });
    close();
  };

  return (
    <JournalPage label={existing ? 'In your Library' : 'Save to Journal'} title={r.title} caption={KIND_LABEL[key.kind]}>
      <div className="j-form" onKeyDown={(e) => { if (e.key === 'Escape') close(); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save(); }}>
        <RefCard refKey={key} label={r.title} annotation={existing?.annotation || undefined} />
        {existing ? <p className="small secondary">Already saved — anything you add below is added to it. No duplicate is created.</p> : null}
        <Field label={existing?.annotation ? 'Add to your note' : 'Your note (optional)'} value={annotation} onChangeText={setAnnotation} multiline autoFocus
          placeholder="What strikes you about this? Your words, kept apart from canon." onSubmit={save} />
        <Field label="Tags" value={tags} onChangeText={setTags} placeholder="uchiha, loyalty" spellCheck={false} onSubmit={save} />
        <label className="j-switch"><span className="bodyStrong">Pin to the top of the Library</span><input type="checkbox" role="switch" checked={pinned} onChange={(e) => setPinned(e.target.checked)} /></label>
        <span className="label muted">Collections</span>
        <CollectionChooser selected={chosen} onToggle={(cid) => setChosen((c) => (c.includes(cid) ? c.filter((x) => x !== cid) : [...c, cid]))} />
        <div className="j-actions">
          <Action label={existing ? 'Update' : 'Save to Journal'} icon="check" primary onPress={save} title="Ctrl+Enter" />
          <Action label="Cancel" onPress={close} title="Esc" />
          {existing ? <Action label="Open in Library" onPress={() => navigate({ name: 'journal-reference', id: existing.id }, { replace: true })} /> : null}
        </div>
      </div>
    </JournalPage>
  );
}
