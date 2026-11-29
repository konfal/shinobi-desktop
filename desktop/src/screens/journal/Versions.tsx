import { useState } from 'react';

import type { JournalStore } from '@/features/journal/data/store';
import { stats } from '@/features/journal/model/blocks';
import { formatWhen, plural } from '@/features/journal/model/format';
import { VERSION_REASON_LABEL, type DocumentVersion } from '@/features/journal/model/types';
import { useJournalQuery } from '@/features/journal/state/journal';

import { Action, Empty, Field, JournalPage, Notice, Row, Section, Sheet, Tag, useConfirm, WithJournal } from './kit';
import { DocumentPreview } from './Preview';

/** Version history (mobile /journal/versions/[id]). Restoring first keeps the replaced text as a version. */
export function JournalVersions({ id }: { id: string }) {
  return <WithJournal>{(store) => <Versions key={id} store={store} id={id} />}</WithJournal>;
}

function Versions({ store, id }: { store: JournalStore; id: string }) {
  const doc = useJournalQuery((s) => s.getDocument(id), [id], undefined);
  const versions = useJournalQuery((s) => s.listVersions(id), [id], []);
  const [open, setOpen] = useState<DocumentVersion | null>(null);
  const [label, setLabel] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const { ask, dialog } = useConfirm();
  if (!doc) return <JournalPage label="Versions" title="Not found"><Empty kanji="無" title="Document not found" body="" /></JournalPage>;
  const conflict = doc.conflict ? store.conflictVersion(id) : undefined;
  const savePoint = () => {
    const v = store.savePoint(id, label.trim() || `Save point · ${new Date().toLocaleString()}`);
    setMsg(v ? 'Save point recorded.' : 'The latest version already holds exactly this text.');
    setLabel('');
  };
  return (
    <JournalPage label={`Version history · ${doc.title || 'Untitled'}`} kanji="歴" title="Versions"
      caption="Checkpoints are kept as you write (about every ten minutes, or after big changes), plus every save point you make. Identical copies are never stored twice.">
      {conflict ? (
        <div className="j-stack-3">
          <Notice tone="warn">{`Another device changed this ${formatWhen(conflict.createdAt)}. Compare the two, then keep one. The other stays here in history either way.`}</Notice>
          <div className="j-actions">
            <Action label="See the other version" onPress={() => setOpen(conflict)} />
            <Action label="Keep this device's" onPress={() => store.resolveConflict(id, 'mine')} />
            <Action label="Use the other" primary onPress={() => store.resolveConflict(id, 'theirs')} />
          </div>
        </div>
      ) : null}
      <div className="j-searchbar">
        <Field label="New save point" value={label} onChangeText={setLabel} placeholder="e.g. Before rewriting the ending" onSubmit={savePoint} />
        <Action label="Save the current text" icon="check" onPress={savePoint} />
      </div>
      {msg ? <span className="small" style={{ color: 'var(--c-canon)' }}>{msg}</span> : null}
      <Section title={plural(versions.length, 'version')}>
        <div className="j-list">
          {versions.map((v) => (
            <Row key={v.id} title={v.label || VERSION_REASON_LABEL[v.reason]} subtitle={`${new Date(v.createdAt).toLocaleString()} · ${formatWhen(v.createdAt)}`}
              meta={`${plural(v.wordCount, 'word')}${v.title !== doc.title ? ` · titled “${v.title || 'Untitled'}”` : ''}`}
              right={<Tag label={VERSION_REASON_LABEL[v.reason]} tint={v.reason === 'manual' ? 'var(--c-accent-bright)' : v.reason === 'conflict-remote' ? 'var(--c-estimate)' : 'var(--c-text-muted)'} />}
              onPress={() => setOpen(v)} selected={open?.id === v.id} />
          ))}
          {!versions.length ? <span className="small muted">No versions yet — the first is recorded on the first save.</span> : null}
        </div>
      </Section>
      <Sheet visible={!!open} onClose={() => setOpen(null)} title={open ? open.label || VERSION_REASON_LABEL[open.reason] : ''} wide>
        {open ? (
          <>
            <span className="caption muted">{`${new Date(open.createdAt).toLocaleString()} · ${plural(stats(open.content, doc.kind).words, 'word')} (now ${doc.wordCount})`}</span>
            <div><Action label="Restore this version" icon="history" primary onPress={() => ask('Restore this version?', 'The current text is saved as a version first, so you can come back to it.', 'Restore',
              () => { store.restoreVersion(open.id); setOpen(null); setMsg('Restored. The previous text is in the list as “Before restoring”.'); })} /></div>
            <DocumentPreview doc={{ kind: doc.kind, title: open.title, subtitle: open.subtitle, content: open.content, platform: doc.platform }} />
          </>
        ) : null}
      </Sheet>
      {dialog}
    </JournalPage>
  );
}
