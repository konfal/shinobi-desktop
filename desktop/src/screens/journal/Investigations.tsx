import { useState } from 'react';

import type { JournalStore } from '@/features/journal/data/store';
import { formatWhen, plural } from '@/features/journal/model/format';
import {
  DOC_KIND_LABEL, DOC_STATUS_LABEL, INV_ITEM_LABEL, INV_ITEM_STATUS_LABEL, INV_ITEM_STATUSES, INVESTIGATION_STATUS_LABEL, INVESTIGATION_STATUSES,
  keyString, parseKey, PROVENANCE_LABEL, type InvestigationItem, type InvItemKind, type InvItemStatus, type Provenance,
} from '@/features/journal/model/types';
import { useJournalQuery } from '@/features/journal/state/journal';

import { goBack } from '../../router/router';
import { useAutosave } from './autosave';
import {
  Action, AttachmentThumb, Chips, Empty, Field, go, IconBtn, JournalPage, NameSheet, Notice, ProvenanceTag, RefCard, ReferencePicker, Row, SaveStatus, Section, Sheet, Tag, useConfirm, WithJournal,
} from './kit';
import { importImageFiles, pickDeviceImages } from './media';

/** Research files (mobile /journal/investigations). */
export function JournalInvestigations() {
  return <WithJournal>{(store) => <Investigations store={store} />}</WithJournal>;
}

function Investigations({ store }: { store: JournalStore }) {
  const [naming, setNaming] = useState(false);
  const [status, setStatus] = useState<'all' | (typeof INVESTIGATION_STATUSES)[number]>('all');
  const list = useJournalQuery((s) => s.listInvestigations({ status: status === 'all' ? undefined : status }).map((i) => {
    const items = s.investigationItems(i.id);
    return { i, items: items.length, open: items.filter((x) => x.status !== 'resolved' && x.kind !== 'reference' && x.kind !== 'document' && x.kind !== 'image').length, refs: items.filter((x) => x.kind === 'reference').length };
  }), [status], []);
  return (
    <JournalPage label="Journal · Investigations" kanji="調" title="Investigations"
      caption="Research workspaces: gather canon, think in the open, and keep your hypotheses clearly marked as yours."
      right={<Action icon="plus" label="New investigation" primary onPress={() => setNaming(true)} />}>
      <Chips options={[{ key: 'all' as const, label: 'All' }, ...INVESTIGATION_STATUSES.map((k) => ({ key: k, label: INVESTIGATION_STATUS_LABEL[k] }))]} value={status} onChange={setStatus} />
      {list.length ? (
        <div className="j-list">
          {list.map(({ i, items, open, refs }) => (
            <Row key={i.id} title={i.title} pinned={i.pinned} subtitle={i.question || i.description || undefined}
              meta={`${INVESTIGATION_STATUS_LABEL[i.status]} · ${plural(refs, 'reference')} · ${plural(items, 'item')} · ${open} open · ${formatWhen(i.updatedAt)}`}
              onPress={() => go({ name: 'journal-investigation', id: i.id })} />
          ))}
        </div>
      ) : (
        <Empty kanji="調" title="No investigations yet" body="Start with a question — “The Uchiha Clan: from founding to massacre”, “What did Itachi really know?”." action={{ label: 'New investigation', onPress: () => setNaming(true) }} />
      )}
      <NameSheet visible={naming} onClose={() => setNaming(false)} title="New investigation" placeholder="The Uchiha Clan: From Founding to Massacre" detailLabel="Research question (optional)"
        onSubmit={(name, q) => { const i = store.createInvestigation({ title: name, question: q }); setNaming(false); go({ name: 'journal-investigation', id: i.id }); }} />
    </JournalPage>
  );
}

const WORK_KINDS: InvItemKind[] = ['question', 'hypothesis', 'argument', 'finding', 'conclusion', 'observation'];
const PERSONAL: Provenance[] = ['interpretation', 'hypothesis', 'opinion', 'external'];
type Tab = 'overview' | 'materials' | 'work' | 'writing';

/** One investigation (mobile /journal/investigation/[id]). Pictures can be dropped onto Materials. */
export function JournalInvestigation({ id }: { id: string }) {
  return <WithJournal>{(store) => <Investigation key={id} store={store} id={id} />}</WithJournal>;
}

function Investigation({ store, id }: { store: JournalStore; id: string }) {
  const inv = useJournalQuery((s) => s.getInvestigation(id), [id], undefined);
  const items = useJournalQuery((s) => s.investigationItems(id), [id], []);
  const docs = useJournalQuery((s) => s.listDocuments({ investigationId: id, includeArchived: true }), [id], []);
  const [tab, setTab] = useState<Tab>('overview');
  const [title, setTitle] = useState(inv?.title ?? '');
  const [question, setQuestion] = useState(inv?.question ?? '');
  const [description, setDescription] = useState(inv?.description ?? '');
  const [picking, setPicking] = useState(false);
  const [addingNote, setAddingNote] = useState(false);
  const [editing, setEditing] = useState<InvestigationItem | 'new' | null>(null);
  const [newKind, setNewKind] = useState<InvItemKind>('question');
  const [statusFilter, setStatusFilter] = useState<InvItemStatus | 'all'>('all');
  const [msg, setMsg] = useState<string | null>(null);
  const save = useAutosave(() => store.updateInvestigation(id, { title, question, description }));
  const { ask, dialog } = useConfirm();

  if (!inv || inv.deletedAt) {
    return (
      <JournalPage label="Investigations" title="Not found">
        <Empty kanji="無" title={inv ? 'Deleted investigation' : 'This investigation does not exist'} body="" action={inv ? { label: 'Restore', onPress: () => store.restoreInvestigation(inv.id) } : undefined} />
      </JournalPage>
    );
  }
  const refs = items.filter((i) => i.kind === 'reference');
  const notes = items.filter((i) => i.kind === 'document');
  const images = items.filter((i) => i.kind === 'image');
  const work = items.filter((i) => WORK_KINDS.includes(i.kind) && (statusFilter === 'all' || i.status === statusFilter));
  const resolved = items.filter((i) => WORK_KINDS.includes(i.kind) && i.status === 'resolved').length;
  const totalWork = items.filter((i) => WORK_KINDS.includes(i.kind)).length;

  const attach = (r: Awaited<ReturnType<typeof pickDeviceImages>>) => {
    if (r.status === 'ok') store.batch(() => r.attachments.forEach((a) => store.addInvestigationItem(id, { kind: 'image', target: a.id })));
    else if (r.status === 'error') setMsg(`Could not import: ${r.message}`);
  };

  const workItem = (it: InvestigationItem) => (
    <div key={it.id} className="j-work">
      <div className="j-row__title"><span className="label muted">{INV_ITEM_LABEL[it.kind]}</span><ProvenanceTag provenance={it.provenance} /><Tag label={INV_ITEM_STATUS_LABEL[it.status]} tint={it.status === 'resolved' ? 'var(--c-canon)' : 'var(--c-text-secondary)'} /></div>
      <p className="body">{it.body || '—'}</p>
      <div className="j-inline-actions">
        <IconBtn icon="more" label={`Edit ${INV_ITEM_LABEL[it.kind].toLowerCase()}`} onPress={() => setEditing(it)} />
        <IconBtn icon="check" label="Next status" onPress={() => store.updateInvestigationItem(it.id, { status: INV_ITEM_STATUSES[(INV_ITEM_STATUSES.indexOf(it.status) + 1) % INV_ITEM_STATUSES.length] })} />
        <IconBtn icon="up" label="Move up" onPress={() => store.moveInvestigationItem(it.id, -1)} />
        <IconBtn icon="down" label="Move down" onPress={() => store.moveInvestigationItem(it.id, 1)} />
      </div>
    </div>
  );

  return (
    <JournalPage label={`Investigation · ${INVESTIGATION_STATUS_LABEL[inv.status]}`} kanji="調" title={inv.title} wide
      caption={inv.question ? `Question — ${inv.question}` : undefined}
      right={<Action icon="share" label="Export summary" onPress={() => { save.flush(); go({ name: 'journal-export', id: inv.id, type: 'investigation' }); }} />}>
      <div className="j-tabs" role="tablist">
        {([['overview', 'Overview', undefined], ['materials', 'Materials', refs.length + notes.length + images.length], ['work', 'Working area', totalWork], ['writing', 'Writing', docs.length]] as const).map(([k, l, n]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className="j-tab small" onClick={() => { save.flush(); setTab(k); }}>{l}{n != null ? <span className="caption muted">{n}</span> : null}</button>
        ))}
      </div>
      {msg ? <Notice tone="warn">{msg}</Notice> : null}

      {tab === 'overview' ? (
        <div className="j-columns">
          <div className="j-col j-stack-4">
            <Field label="Title" value={title} onChangeText={(t) => { setTitle(t); save.schedule(); }} onBlur={save.flush} />
            <Field label="Research question" value={question} multiline onChangeText={(t) => { setQuestion(t); save.schedule(); }} onBlur={save.flush} placeholder="What are you trying to find out?" />
            <Field label="Description" value={description} multiline onChangeText={(t) => { setDescription(t); save.schedule(); }} onBlur={save.flush} />
            <SaveStatus {...save} />
          </div>
          <div className="j-col j-stack-4">
            <span className="label muted">Progress</span>
            <Chips options={INVESTIGATION_STATUSES.map((k) => ({ key: k, label: INVESTIGATION_STATUS_LABEL[k] }))} value={inv.status} onChange={(k) => store.updateInvestigation(inv.id, { status: k })} />
            <p className="small secondary">{`${plural(refs.length, 'canonical reference')}, ${plural(notes.length, 'note')}, ${plural(images.length, 'image')}. ${resolved} of ${totalWork} working items resolved.`}</p>
            <Notice tone="info">Canon marks only links to SHINOBI records. Everything you write here is labelled as your interpretation, hypothesis or opinion — and is never presented as established canon.</Notice>
            <div className="j-actions">
              <Action label={inv.pinned ? 'Unpin' : 'Pin'} icon="pin" onPress={() => store.updateInvestigation(inv.id, { pinned: !inv.pinned })} />
              <Action label="Delete" icon="trash" danger onPress={() => ask('Delete this investigation?', 'Its notes and dispatches stay in your Journal. You can restore it from the investigations list.', 'Delete', () => { store.deleteInvestigation(inv.id); goBack(); })} />
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'materials' ? (
        <div className="j-drop" onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }}
          onDrop={(e) => { e.preventDefault(); void importImageFiles(store, Array.from(e.dataTransfer.files)).then(attach); }}>
          <div className="j-actions">
            <Action label="Reference" icon="plus" onPress={() => setPicking(true)} />
            <Action label="Note" icon="note" onPress={() => setAddingNote(true)} />
            <Action label="Images" icon="image" title="Or drop picture files here" onPress={() => { void pickDeviceImages(store).then(attach); }} />
          </div>
          <div className="j-columns">
            <div className="j-col">
              <Section title={`Canonical references · ${refs.length}`}>
                <div className="j-stack-3">
                  {refs.map((r) => {
                    const key = parseKey(r.target ?? '');
                    return key ? (
                      <div key={r.id} className="j-stack-1">
                        <RefCard refKey={key} label={store.referenceByKey(key)?.label ?? r.body ?? r.target ?? ''} annotation={r.body || undefined} onAnnotate={() => setEditing(r)} onRemove={() => store.removeInvestigationItem(r.id)} />
                        <Chips options={INV_ITEM_STATUSES.map((s) => ({ key: s, label: INV_ITEM_STATUS_LABEL[s] }))} value={r.status} onChange={(s) => store.updateInvestigationItem(r.id, { status: s })} />
                      </div>
                    ) : null;
                  })}
                  {!refs.length ? <span className="small muted">Add characters, chapters, places and events this research draws on.</span> : null}
                </div>
              </Section>
            </div>
            <div className="j-col">
              <Section title={`Notes · ${notes.length}`}>
                <div className="j-list">
                  {notes.map((n) => {
                    const d = store.getDocument(n.target ?? '');
                    return <Row key={n.id} title={d?.title || 'Untitled note'} subtitle={n.body || undefined} meta={d ? `${DOC_KIND_LABEL[d.kind]} · ${INV_ITEM_STATUS_LABEL[n.status]}` : 'Deleted'}
                      onPress={d ? () => go({ name: 'journal-doc', id: d.id }) : undefined} right={<IconBtn icon="close" label="Unlink note" onPress={() => store.removeInvestigationItem(n.id)} />} />;
                  })}
                </div>
              </Section>
              <Section title={`Images · ${images.length}`}>
                <div className="j-thumbs">
                  {images.map((im) => (
                    <div key={im.id} className="j-stack-1">
                      <AttachmentThumb id={im.target ?? ''} size={112} />
                      <span className="j-inline-actions">
                        <IconBtn icon="more" label="Edit image note" onPress={() => setEditing(im)} />
                        <IconBtn icon="close" label="Remove image" onPress={() => store.removeInvestigationItem(im.id)} />
                      </span>
                    </div>
                  ))}
                  {!images.length ? <span className="small muted">Drop picture files here, or use Images.</span> : null}
                </div>
              </Section>
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'work' ? (
        <>
          <p className="small secondary">Your thinking space: questions, hypotheses, arguments, findings and conclusions.</p>
          <Chips<InvItemKind> options={WORK_KINDS.map((k) => ({ key: k, label: `+ ${INV_ITEM_LABEL[k]}` }))} value={null} onChange={(k) => { setNewKind(k); setEditing('new'); }} />
          <Chips options={[{ key: 'all' as const, label: 'All' }, ...INV_ITEM_STATUSES.map((s) => ({ key: s, label: INV_ITEM_STATUS_LABEL[s] }))]} value={statusFilter} onChange={setStatusFilter} />
          <div className="j-workgrid">
            {WORK_KINDS.map((k) => {
              const list = work.filter((w) => w.kind === k);
              return list.length ? <Section key={k} title={`${INV_ITEM_LABEL[k]}s · ${list.length}`}><div className="j-list">{list.map(workItem)}</div></Section> : null;
            })}
          </div>
          {!work.length ? <Empty kanji="考" title="Nothing here yet" body="Start with a question you want answered." /> : null}
        </>
      ) : null}

      {tab === 'writing' ? (
        <>
          <div className="j-actions">
            <Action label="Draft a thread" icon="note" primary onPress={() => { const d = store.dispatchFromInvestigation(inv.id, 'thread'); if (d) go({ name: 'journal-doc', id: d.id }); }} />
            <Action label="Draft an essay" icon="note" onPress={() => { const d = store.dispatchFromInvestigation(inv.id, 'essay'); if (d) go({ name: 'journal-doc', id: d.id }); }} />
          </div>
          <span className="caption muted">Drafts start with this investigation’s references attached. Nothing is written for you.</span>
          <Section title={`Dispatches · ${docs.length}`}>
            <div className="j-list">
              {docs.map((d) => <Row key={d.id} title={d.title || 'Untitled'} meta={`${DOC_KIND_LABEL[d.kind]} · ${DOC_STATUS_LABEL[d.status]} · ${formatWhen(d.updatedAt)}`} onPress={() => go({ name: 'journal-doc', id: d.id })} />)}
              {!docs.length ? <span className="small muted">No writing linked yet.</span> : null}
            </div>
          </Section>
        </>
      ) : null}

      <ReferencePicker visible={picking} onClose={() => setPicking(false)} title="Add a canonical reference"
        already={refs.map((r) => parseKey(r.target ?? '')).filter((k): k is NonNullable<typeof k> => !!k)}
        onPick={(r) => store.addInvestigationItem(inv.id, { kind: 'reference', target: keyString(r.key) })} />
      <NotePicker store={store} visible={addingNote} onClose={() => setAddingNote(false)} investigationId={inv.id} />
      {editing != null ? <ItemEditor store={store} investigationId={inv.id} item={editing === 'new' ? null : editing} newKind={newKind} onClose={() => setEditing(null)} /> : null}
      {dialog}
    </JournalPage>
  );
}

function NotePicker({ store, visible, onClose, investigationId }: { store: JournalStore; visible: boolean; onClose: () => void; investigationId: string }) {
  const docs = useJournalQuery((s) => s.listDocuments({ kinds: ['note'] }), [], []);
  return (
    <Sheet visible={visible} onClose={onClose} title="Add a note">
      <div className="j-list">
        <Row title="New Field Note for this investigation" onPress={() => { const d = store.createDocument({ kind: 'note', investigationId }); onClose(); go({ name: 'journal-doc', id: d.id }); }} />
        {docs.map((d) => <Row key={d.id} title={d.title || 'Untitled'} meta={formatWhen(d.updatedAt)} onPress={() => { store.addInvestigationItem(investigationId, { kind: 'document', target: d.id }); onClose(); }} />)}
      </div>
    </Sheet>
  );
}

function ItemEditor({ store, investigationId, item, newKind, onClose }: {
  store: JournalStore; investigationId: string; item: InvestigationItem | null; newKind: InvItemKind; onClose: () => void;
}) {
  const kind = item?.kind ?? newKind;
  const canon = kind === 'reference';
  const [body, setBody] = useState(item?.body ?? '');
  const [provenance, setProvenance] = useState<Provenance>(item?.provenance ?? (newKind === 'observation' ? 'opinion' : newKind === 'question' || newKind === 'hypothesis' ? 'hypothesis' : 'interpretation'));
  const [status, setStatus] = useState<InvItemStatus>(item?.status ?? 'to_explore');
  const save = () => {
    if (item) store.updateInvestigationItem(item.id, { body, provenance, status });
    else if (body.trim()) store.addInvestigationItem(investigationId, { kind, body: body.trim(), provenance, status });
    onClose();
  };
  return (
    <Sheet visible onClose={onClose} title={item ? `Edit ${INV_ITEM_LABEL[kind].toLowerCase()}` : `New ${INV_ITEM_LABEL[kind].toLowerCase()}`}>
      <Field label={canon ? 'Your note on this record' : 'Text'} value={body} onChangeText={setBody} multiline autoFocus onSubmit={save} />
      {canon ? <span className="caption muted">The record itself is canon; this note is yours.</span> : (
        <>
          <span className="label muted">What kind of claim is this?</span>
          <Chips options={PERSONAL.map((p) => ({ key: p, label: PROVENANCE_LABEL[p] }))} value={provenance} onChange={setProvenance} />
        </>
      )}
      <span className="label muted">Status</span>
      <Chips options={INV_ITEM_STATUSES.map((s) => ({ key: s, label: INV_ITEM_STATUS_LABEL[s] }))} value={status} onChange={setStatus} />
      <div className="j-actions">
        <Action label="Save" icon="check" primary onPress={save} disabled={!item && !body.trim()} title="Ctrl+Enter" />
        {item ? <Action label="Delete" icon="trash" danger onPress={() => { store.removeInvestigationItem(item.id); onClose(); }} /> : null}
      </div>
    </Sheet>
  );
}
