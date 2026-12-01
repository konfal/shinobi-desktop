import { Fragment, useDeferredValue, useMemo, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

import { listCharacters, refOf, searchDocs } from '@/database/repository';
import { elements } from '@/design-system/tokens';
import type { EntityRef } from '@/database/types';
import type { JournalStore } from '@/features/journal/data/store';
import { KIND_LABEL, KIND_PLURAL, matchChapters, resolveKey } from '@/features/journal/model/canonical';
import { formatWhen } from '@/features/journal/model/format';
import { newBlockId } from '@/features/journal/model/ids';
import { ENTITY_KINDS, keyString, PROVENANCE_LABEL, type CollectionItemType, type EntityKey, type JournalEntityKind, type Provenance } from '@/features/journal/model/types';
import { getJournal, journalUnavailableReason, useJournalGeneration, useJournalQuery } from '@/features/journal/state/journal';
import { search } from '@/features/search/search';
import { useUser } from '@/store/user';

import { goBack, navigate } from '../../router/router';
import { recordRoute, type Route } from '../../router/routes';
import { ConfirmDialog, SidePanel } from '../../ui/Dialog';
import { Icon, type IconName } from '../../ui/Icon';
import { pickDeviceImages, useAttachmentUrl } from './media';

/**
 * SHINOBI Journal on desktop (port of features/journal/ui/kit and sheets):
 * the app's dark identity with a quiet archival layer — washi-paper labels,
 * hairline dossier frames and a vermilion seal reserved for pinned work.
 * Bottom sheets become side panels; Alert confirmations become dialogs.
 */
export const PROVENANCE_TINT: Record<Provenance, string> = {
  canon: 'var(--c-canon)', interpretation: 'var(--c-accent-bright)', hypothesis: 'var(--c-speculation)', opinion: 'var(--c-estimate)', external: 'var(--c-text-secondary)',
};

export const go = (to: Route) => navigate(to);

/* Page frame ----------------------------------------------------------------- */

export function JournalPage({ label, title, kanji, caption, right, children, wide }: {
  label: string; title: string; kanji?: string; caption?: string; right?: ReactNode; children: ReactNode; wide?: boolean;
}) {
  return (
    <div className="j-page" data-wide={wide || undefined}>
      <header className="j-head">
        <div className="j-head__label">
          <i className="j-rule" />
          <span className="label j-paper">{label}</span>
          {kanji ? <span className="jp-small j-paper j-head__kanji">{kanji}</span> : null}
        </div>
        <div className="j-head__row">
          <div className="j-head__text">
            <h1 className="title">{title}</h1>
            {caption ? <p className="small secondary">{caption}</p> : null}
          </div>
          {right ? <div className="j-head__actions">{right}</div> : null}
        </div>
      </header>
      {children}
    </div>
  );
}

/** Shown in place of the Journal when its database could not be opened. */
export function JournalUnavailable() {
  return (
    <JournalPage label="Journal · 記" title="Not available">
      <Empty kanji="記" title="The Journal could not open its storage" body={journalUnavailableReason() ?? 'The Journal could not open its database on this computer.'} />
    </JournalPage>
  );
}

/**
 * Gives a screen the open Journal. Keyed on the open file, so when the
 * identity changes (sign-in with sync, sign-out, account deletion) the screen
 * remounts on the new file instead of holding the closed one (as mobile).
 */
export function WithJournal({ children }: { children: (store: JournalStore) => ReactNode }) {
  const generation = useJournalGeneration();
  const store = getJournal();
  if (!store) return <JournalUnavailable />;
  return <Fragment key={generation}>{children(store)}</Fragment>;
}

export function Section({ title, kanji, action, children }: { title: string; kanji?: string; action?: { label: string; onPress: () => void }; children: ReactNode }) {
  return (
    <section className="j-section">
      <div className="j-section__head">
        <h2 className="label muted">{title}</h2>
        {kanji ? <span className="jp-small muted">{kanji}</span> : null}
        <span className="j-grow" />
        {action ? <TextButton label={action.label} onPress={action.onPress} /> : null}
      </div>
      {children}
    </section>
  );
}

/* Controls ------------------------------------------------------------------- */

export function IconBtn({ icon, label, onPress, active, disabled }: { icon: IconName; label: string; onPress: () => void; active?: boolean; disabled?: boolean }) {
  return (
    <button type="button" className="j-iconbtn" aria-label={label} title={label} aria-pressed={active} data-active={active || undefined} disabled={disabled} onClick={onPress}>
      <Icon name={icon} size={17} />
    </button>
  );
}

export function TextButton({ label, onPress, tone = 'accent', disabled }: { label: string; onPress: () => void; tone?: 'accent' | 'danger' | 'muted'; disabled?: boolean }) {
  return <button type="button" className="j-textbtn small" data-tone={tone} disabled={disabled} onClick={onPress}>{label}</button>;
}

export function Action({ icon, label, onPress, primary, danger, disabled, title }: {
  icon?: IconName; label: string; onPress: () => void; primary?: boolean; danger?: boolean; disabled?: boolean; title?: string;
}) {
  return (
    <button type="button" className="j-action small" data-primary={primary || undefined} data-danger={danger || undefined} disabled={disabled} title={title} onClick={onPress}>
      {icon ? <Icon name={icon} size={15} /> : null}{label}
    </button>
  );
}

export function Chips<K extends string>({ options, value, onChange }: {
  options: { key: K; label: string; count?: number }[]; value: K | K[] | null; onChange: (k: K) => void; scroll?: boolean;
}) {
  const on = (k: K) => (Array.isArray(value) ? value.includes(k) : value === k);
  return (
    <div className="j-chips">
      {options.map((o) => (
        <button key={o.key} type="button" className="j-chip caption" aria-pressed={on(o.key)} onClick={() => onChange(o.key)}>
          {o.label}{o.count != null ? ` · ${o.count}` : ''}
        </button>
      ))}
    </div>
  );
}

type FieldProps = { label?: string; multiline?: boolean; onChangeText?: (v: string) => void; onSubmit?: () => void }
  & Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'>;

export function Field({ label, multiline, onChangeText, onSubmit, className, ...rest }: FieldProps) {
  const common = { 'aria-label': label ?? rest.placeholder, className: `j-field${multiline ? ' j-field--area' : ''}${className ? ` ${className}` : ''}` };
  return (
    <label className="j-fieldwrap">
      {label ? <span className="label muted">{label}</span> : null}
      {multiline ? (
        <textarea {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} {...common} onChange={(e) => onChangeText?.(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onSubmit?.(); } }} />
      ) : (
        <input {...(rest as InputHTMLAttributes<HTMLInputElement>)} {...common} onChange={(e) => onChangeText?.(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }} />
      )}
    </label>
  );
}

export function Empty({ kanji, title, body, action }: { kanji: string; title: string; body: string; action?: { label: string; onPress: () => void } }) {
  return (
    <div className="j-empty">
      <span className="jp j-paper j-empty__kanji">{kanji}</span>
      <h3 className="subheading">{title}</h3>
      <p className="small secondary">{body}</p>
      {action ? <Action label={action.label} onPress={action.onPress} icon="plus" /> : null}
    </div>
  );
}

/** Side panel (the mobile bottom sheet). */
export function Sheet({ visible, onClose, title, children, wide }: { visible: boolean; onClose: () => void; title: string; children: ReactNode; tall?: boolean; wide?: boolean }) {
  return <SidePanel open={visible} onClose={onClose} title={title} width={wide ? 620 : 460}>{children}</SidePanel>;
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'warn' | 'error' | 'ok'; children: ReactNode }) {
  return <div className="j-notice small secondary" data-tone={tone} role="alert">{children}</div>;
}

export function Tag({ label, tint = 'var(--c-text-secondary)' }: { label: string; tint?: string }) {
  return <span className="j-tag caption" style={{ borderColor: tint, color: tint }}>{label}</span>;
}

export const ProvenanceTag = ({ provenance }: { provenance: Provenance }) => <Tag label={PROVENANCE_LABEL[provenance]} tint={PROVENANCE_TINT[provenance]} />;

export function Seal() {
  return <span className="j-seal" aria-label="Pinned" title="Pinned">印</span>;
}

/** A framed row used by every list in the Journal. `onContext` opens actions on right-click. */
export function Row({ title, subtitle, meta, onPress, left, right, pinned, label, onContext, selected }: {
  title: string; subtitle?: string; meta?: string; onPress?: () => void; left?: ReactNode; right?: ReactNode; pinned?: boolean; label?: string;
  onContext?: (e: React.MouseEvent) => void; selected?: boolean;
}) {
  const body = (
    <>
      {left}
      <span className="j-row__text">
        <span className="j-row__title">{pinned ? <Seal /> : null}<span className="bodyStrong">{title}</span></span>
        {subtitle ? <span className="caption secondary j-clamp2">{subtitle}</span> : null}
        {meta ? <span className="caption muted j-clamp1">{meta}</span> : null}
      </span>
      {right ?? (onPress ? <Icon name="arrow" size={14} /> : null)}
    </>
  );
  const ctx = onContext ? (e: React.MouseEvent) => { e.preventDefault(); onContext(e); } : undefined;
  return onPress
    ? <button type="button" className="j-row" aria-label={label} aria-pressed={selected} onClick={onPress} onContextMenu={ctx}>{body}</button>
    : <div className="j-row" onContextMenu={ctx}>{body}</div>;
}

export function Glyph({ k }: { k: string }) {
  return <span className="j-glyph jp-small">{k}</span>;
}

/* Canonical references and images --------------------------------------------- */

export function useResolved(key: EntityKey, savedLabel: string) {
  const progress = useUser((st) => st.progress);
  const r = resolveKey(key, progress);
  if (r.status === 'ok') return { ...r, label: r.title, kind: KIND_LABEL[key.kind] };
  if (r.status === 'hidden') return { status: 'hidden' as const, label: 'Hidden by spoiler protection', subtitle: 'Revealed later in the story', kind: KIND_LABEL[key.kind], element: 'neutral' };
  return { status: 'missing' as const, label: savedLabel, subtitle: 'No longer in the SHINOBI archive — your notes are kept', kind: KIND_LABEL[key.kind], element: 'neutral' };
}

export function entityRoute(key: EntityKey): Route {
  if (key.kind === 'chapter') return { name: 'manga-chapter', n: Number(key.id) };
  return recordRoute({ kind: key.kind as EntityRef['kind'], id: key.id });
}

export const openEntity = (key: EntityKey) => navigate(entityRoute(key));

export const elementTint = (el: string | undefined, part: 'primary' | 'secondary' = 'primary') =>
  (elements[(el ?? 'neutral') as keyof typeof elements] ?? elements.neutral)[part];

/** A reference as a structured element: canon marker, live name, the user's note, and actions. */
export function RefCard({ refKey, label, annotation, onRemove, onAnnotate, compact }: {
  refKey: EntityKey; label: string; annotation?: string; onRemove?: () => void; onAnnotate?: () => void; compact?: boolean;
}) {
  const r = useResolved(refKey, label);
  return (
    <div className="j-ref" data-live={r.status === 'ok' || undefined} style={{ borderLeftColor: r.status === 'ok' ? elementTint(r.element) : undefined }}>
      <button type="button" className="j-ref__main" disabled={r.status !== 'ok'} onClick={() => openEntity(refKey)}
        aria-label={`${r.kind}: ${r.label}. ${r.status === 'ok' ? 'Open the record' : r.subtitle}`}>
        <span className="j-row__text">
          <span className="caption" style={{ color: 'var(--c-canon)' }}>{`Canon · ${r.kind}`}</span>
          <span className={`bodyStrong${r.status === 'ok' ? '' : ' secondary'}`}>{r.label}</span>
          {!compact ? <span className="caption muted j-clamp1">{r.subtitle}</span> : null}
        </span>
        <Icon name={r.status === 'ok' ? 'arrow' : r.status === 'hidden' ? 'lock' : 'info'} size={14} />
      </button>
      {annotation ? <div className="j-annotation"><span className="caption accent">My note</span><span className="small secondary">{annotation}</span></div> : null}
      {onRemove || onAnnotate ? (
        <div className="j-inline-actions">
          {onAnnotate ? <TextButton label={annotation ? 'Edit note' : 'Add note'} onPress={onAnnotate} /> : null}
          {onRemove ? <TextButton label="Remove" tone="muted" onPress={onRemove} /> : null}
        </div>
      ) : null}
    </div>
  );
}

/** Thumbnail of a Journal image (never the full-resolution file). */
export function AttachmentThumb({ id, size = 72, full }: { id: string; size?: number; full?: boolean }) {
  const a = useJournalQuery((st) => st.getAttachment(id), [id], undefined);
  const url = useAttachmentUrl(a, full ? 'full' : 'thumb');
  return (
    <span className="j-thumb" style={full ? undefined : { width: size, height: size }} title={a?.alt || a?.caption || 'Image'}>
      {url ? <img src={url} alt={a?.alt || a?.caption || ''} loading="lazy" /> : url === undefined && a ? null : <span className="caption muted">{a ? 'Image missing' : 'Removed'}</span>}
    </span>
  );
}

export function SaveStatus({ state, lastSavedAt, error }: { state: 'saved' | 'unsaved' | 'error'; lastSavedAt: number | null; error?: string | null }) {
  const label = state === 'error' ? `Not saved — ${error ?? 'retrying'}` : state === 'unsaved' ? 'Saving…' : lastSavedAt ? `Saved on this computer · ${formatWhen(new Date(lastSavedAt).toISOString())}` : 'Saved on this computer';
  return <span className="j-savestatus caption muted" data-state={state} aria-live="polite"><i />{label}</span>;
}

/* Confirmation ----------------------------------------------------------------- */

/** `ask(...)` opens a destructive confirmation; render `dialog` once in the screen. */
export function useConfirm() {
  const [c, setC] = useState<{ title: string; message: string; action: string; onConfirm: () => void } | null>(null);
  const dialog = (
    <ConfirmDialog open={!!c} title={c?.title ?? ''} body={c?.message ?? ''} confirm={c?.action ?? 'OK'} destructive
      onCancel={() => setC(null)} onConfirm={() => { const f = c?.onConfirm; setC(null); f?.(); }} />
  );
  return { ask: (title: string, message: string, action: string, onConfirm: () => void) => setC({ title, message, action, onConfirm }), dialog };
}

/* Reference picker --------------------------------------------------------------- */

export interface PickedRef { key: EntityKey; label: string; subtitle: string }

/** Search the SHINOBI archive for a record to reference (spoiler-aware, offline). */
export function ReferencePicker({ visible, onClose, onPick, title = 'Insert reference', already = [] }: {
  visible: boolean; onClose: () => void; onPick: (r: PickedRef) => void; title?: string; already?: EntityKey[];
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title} wide>
      {visible ? <PickerBody onClose={onClose} onPick={onPick} already={already} /> : null}
    </Sheet>
  );
}

function PickerBody({ onClose, onPick, already }: { onClose: () => void; onPick: (r: PickedRef) => void; already: EntityKey[] }) {
  const progress = useUser((s) => s.progress);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<JournalEntityKind | 'all'>('all');
  const query = useDeferredValue(q);
  const used = new Set(already.map(keyString));
  const results = useMemo((): PickedRef[] => {
    const out: PickedRef[] = [];
    if (!query.trim()) {
      if (kind === 'all' || kind === 'character') for (const c of listCharacters(progress).slice(0, 12)) out.push({ key: refOf(c) as EntityKey, label: c.name, subtitle: c.tagline });
      return out;
    }
    if (kind === 'all' || kind === 'chapter') for (const c of matchChapters(query, progress, 10)) out.push({ key: c.key, label: c.title, subtitle: c.subtitle });
    if (kind !== 'chapter') {
      for (const h of search(searchDocs(), query, progress, 40)) {
        if (kind !== 'all' && h.doc.ref.kind !== kind) continue;
        out.push({ key: h.doc.ref as EntityKey, label: h.doc.title, subtitle: h.matched !== h.doc.title ? `${h.matched} · ${h.doc.subtitle}` : h.doc.subtitle });
      }
    }
    return out.slice(0, 50);
  }, [query, kind, progress]);
  const pick = (r: PickedRef) => { onPick(r); onClose(); };
  return (
    <>
      <Field value={q} onChangeText={setQ} placeholder="Name, chapter number, place, event, jutsu…" autoFocus
        onSubmit={() => { if (results[0]) pick(results[0]); }} />
      <Chips<JournalEntityKind | 'all'> options={[{ key: 'all', label: 'All' }, ...ENTITY_KINDS.map((k) => ({ key: k, label: KIND_PLURAL[k] }))]} value={kind} onChange={setKind} />
      <div className="j-list">
        {results.map((item) => {
          const has = used.has(keyString(item.key));
          return (
            <Row key={keyString(item.key)} title={item.label} subtitle={item.subtitle} left={<Tag label={KIND_LABEL[item.key.kind]} tint="var(--c-canon)" />}
              right={has ? <Tag label="Added" /> : undefined} onPress={() => pick(item)} label={`${KIND_LABEL[item.key.kind]}: ${item.label}${has ? ', already added' : ''}`} />
          );
        })}
        {query.trim() && !results.length ? <Row title="Nothing found" subtitle="Records beyond your spoiler setting are not shown." /> : null}
      </div>
    </>
  );
}

/* Creation and collections ------------------------------------------------------- */

export function NameSheet({ visible, onClose, title, placeholder, detailLabel, onSubmit }: {
  visible: boolean; onClose: () => void; title: string; placeholder: string; detailLabel?: string; onSubmit: (name: string, detail: string) => void;
}) {
  const [name, setName] = useState('');
  const [detail, setDetail] = useState('');
  const submit = () => { if (!name.trim()) return; onSubmit(name.trim(), detail.trim()); setName(''); setDetail(''); };
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <Field label="Title" value={name} onChangeText={setName} placeholder={placeholder} autoFocus onSubmit={detailLabel ? undefined : submit} />
      {detailLabel ? <Field label={detailLabel} value={detail} onChangeText={setDetail} multiline onSubmit={submit} /> : null}
      <Action label="Create" icon="plus" primary onPress={submit} disabled={!name.trim()} />
    </Sheet>
  );
}

/** Quick create: every way to start something in the Journal. */
export function CreateSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [naming, setNaming] = useState<'collection' | 'investigation' | null>(null);
  const [picking, setPicking] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const store = getJournal();
  if (!store) return null;
  const doc = (kind: 'note' | 'essay' | 'thread') => { const d = store.createDocument({ kind }); onClose(); go({ name: 'journal-doc', id: d.id }); };
  const image = async () => {
    const res = await pickDeviceImages(store);
    if (res.status === 'error') { setMsg(`The image could not be imported: ${res.message}`); return; }
    if (res.status !== 'ok') return;
    const d = store.createDocument({
      kind: 'note', title: 'Imported images',
      content: { v: 1, posts: [], blocks: res.attachments.map((a) => ({ id: newBlockId(), type: 'image' as const, text: '', attachmentId: a.id })) },
    });
    onClose();
    go({ name: 'journal-doc', id: d.id });
  };
  return (
    <>
      <Sheet visible={visible && !naming && !picking} onClose={onClose} title="Create">
        {msg ? <Notice tone="warn">{msg}</Notice> : null}
        <div className="j-list">
          <Row title="Field Note" subtitle="A quick observation or thought" left={<Glyph k="記" />} onPress={() => doc('note')} />
          <Row title="Thread" subtitle="A multi-post dispatch for X, Bluesky or Threads" left={<Glyph k="連" />} onPress={() => doc('thread')} />
          <Row title="Essay" subtitle="Long-form analysis, theory or character study" left={<Glyph k="論" />} onPress={() => doc('essay')} />
          <Row title="Collection" subtitle="Gather references and writing around a topic" left={<Glyph k="集" />} onPress={() => setNaming('collection')} />
          <Row title="Investigation" subtitle="A research workspace with a question to answer" left={<Glyph k="調" />} onPress={() => setNaming('investigation')} />
          <Row title="Save a SHINOBI reference" subtitle="Find a character, chapter, place, event or jutsu" left={<Glyph k="典" />} onPress={() => setPicking(true)} />
          <Row title="Import an image" subtitle="From a file on this computer into a new Field Note" left={<Glyph k="画" />} onPress={() => { void image(); }} />
        </div>
      </Sheet>
      <NameSheet visible={naming === 'collection'} onClose={() => setNaming(null)} title="New collection" placeholder="The Uchiha Archives" detailLabel="Description (optional)"
        onSubmit={(name, detail) => { const c = store.createCollection({ title: name, description: detail }); setNaming(null); onClose(); go({ name: 'journal-collection', id: c.id }); }} />
      <NameSheet visible={naming === 'investigation'} onClose={() => setNaming(null)} title="New investigation" placeholder="The Uchiha Clan: From Founding to Massacre" detailLabel="Research question (optional)"
        onSubmit={(name, detail) => { const i = store.createInvestigation({ title: name, question: detail }); setNaming(null); onClose(); go({ name: 'journal-investigation', id: i.id }); }} />
      <ReferencePicker visible={picking} onClose={() => setPicking(false)} title="Save a reference"
        onPick={(r) => { onClose(); go({ name: 'journal-save', kind: r.key.kind, id: r.key.id }); }} />
    </>
  );
}

/** Choose collections for an item (multi-select), with "new collection" inline. */
export function CollectionChooser({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  const cols = useJournalQuery((s) => s.listCollections(), [], []);
  const [naming, setNaming] = useState(false);
  return (
    <div className="j-stack-2">
      {cols.length ? <Chips options={cols.map((c) => ({ key: c.id, label: c.parentId ? `↳ ${c.title}` : c.title }))} value={selected} onChange={onToggle} /> : null}
      <Action label="New collection" icon="plus" onPress={() => setNaming(true)} />
      <NameSheet visible={naming} onClose={() => setNaming(false)} title="New collection" placeholder="Collection name"
        onSubmit={(name) => { const c = getJournal()!.createCollection({ title: name }); onToggle(c.id); setNaming(false); }} />
    </div>
  );
}

export function AddToCollectionSheet({ visible, onClose, items }: { visible: boolean; onClose: () => void; items: { type: CollectionItemType; id: string }[] }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const store = getJournal();
  if (!store) return null;
  return (
    <Sheet visible={visible} onClose={onClose} title={`Add ${items.length === 1 ? 'to' : `${items.length} items to`} collections`}>
      <CollectionChooser selected={chosen} onToggle={(id) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]))} />
      <Action label="Add" primary icon="check" disabled={!chosen.length}
        onPress={() => { store.batch(() => { for (const c of chosen) for (const it of items) store.addToCollection(c, it.type, it.id); }); setChosen([]); onClose(); }} />
    </Sheet>
  );
}

export { goBack };
