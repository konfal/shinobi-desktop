import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { reliabilityOf } from '@/features/intel/engine/reasoning';
import { CERTAINTY_LABEL, RELIABILITY_LABEL, type CaseSpec, type Certainty, type ContentLayer, type Evidence, type EvidenceCategory } from '@/features/intel/engine/schema';
import type { CaseProgress } from '@/features/intel/engine/state';
import { useToasts } from '@/features/intel/store';
import { CATEGORY, CERTAINTY_TINT, intel, LAYER, RELIABILITY_TINT } from '@/features/intel/ui/theme';

import { goBack, navigate } from '../../router/router';
import { parseRoute } from '../../router/routes';
import { SidePanel } from '../../ui/Dialog';
import { Icon } from '../../ui/Icon';
import { play, useAmbience } from './audio';

/** Shared pieces of the Classic Case interface (desktop port of features/intel/ui/kit). */

export function goto(path: string, opts?: { replace?: boolean }) { navigate(parseRoute(`#${path}`), opts); }

/* Tags -------------------------------------------------------------------- */

export function Tag({ label, tint, filled }: { label: string; tint: string; filled?: boolean }) {
  return <span className="i-tag" style={{ borderColor: tint, color: filled ? 'var(--c-bg-deep)' : tint, background: filled ? tint : 'transparent' }}>{label}</span>;
}
export const LayerTag = ({ layer }: { layer: ContentLayer }) => <Tag label={LAYER[layer].label} tint={LAYER[layer].tint} />;
export const CategoryTag = ({ category }: { category: EvidenceCategory }) => <Tag label={CATEGORY[category].label} tint={CATEGORY[category].tint} />;
export const CertaintyTag = ({ status, label }: { status: Certainty; label?: string }) => <Tag label={label ?? CERTAINTY_LABEL[status]} tint={CERTAINTY_TINT[status]} />;
export function ReliabilityTag({ spec, st, id }: { spec: CaseSpec; st: CaseProgress; id: string }) {
  const r = reliabilityOf(spec, st, id);
  if (!r.assessed) return <Tag label="Unassessed" tint="var(--c-text-muted)" />;
  return <Tag label={RELIABILITY_LABEL[r.level]} tint={RELIABILITY_TINT[r.level]} />;
}

export function Label({ children, tint = 'var(--c-text-muted)' }: { children: string; tint?: string }) {
  return <span className="i-label" style={{ color: tint }}><i style={{ background: tint }} />{children}</span>;
}

/** A square hanko-style seal with a kanji. */
export function Seal({ kanji, size = 44, tint = intel.seal, filled }: { kanji: string; size?: number; tint?: string; filled?: boolean }) {
  return (
    <span className="i-seal" style={{ width: size, height: size, borderColor: tint, background: filled ? tint : 'transparent', color: filled ? intel.paper : tint, fontSize: size * (kanji.length > 1 ? 0.32 : 0.48) }}>
      {kanji}
    </span>
  );
}

/** Desktop counterpart of the mobile bottom sheet. */
export function Sheet({ visible, onClose, title, children, wide }: { visible: boolean; onClose: () => void; title: string; children: ReactNode; tall?: boolean; wide?: boolean }) {
  return <SidePanel open={visible} onClose={onClose} title={title} width={wide ? 560 : 440}>{children}</SidePanel>;
}

export function Choices<T extends string>({ options, value, onChange, tint = 'var(--c-accent)' }: {
  options: { id: T; label: string; detail?: string }[]; value?: T; onChange: (v: T) => void; tint?: string;
}) {
  return (
    <div className="i-choices" role="radiogroup">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button key={o.id} type="button" role="radio" aria-checked={on} className="i-choice" style={on ? { borderColor: tint } : undefined} onClick={() => onChange(o.id)}>
            <span className="small">{o.label}</span>
            {o.detail ? <span className="caption muted">{o.detail}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/* Evidence row and picker -------------------------------------------------- */

export function EvidenceRow({ spec, st, e, onPress, selected, right }: {
  spec: CaseSpec; st: CaseProgress; e: Evidence; onPress?: () => void; selected?: boolean; right?: ReactNode;
}) {
  const cat = CATEGORY[e.category];
  const fresh = !st.opened.includes(e.id);
  return (
    <button type="button" className="i-row" data-on={selected || undefined} onClick={onPress} aria-pressed={selected} aria-label={`${e.title}, ${cat.label}${fresh ? ', new' : ''}`}>
      <span className="i-row__kanji" style={{ borderColor: cat.tint, color: cat.tint }}>{cat.kanji}</span>
      <span className="i-row__text">
        <span className="i-row__title"><span className="small">{e.title}</span>{fresh ? <i className="i-new" /> : null}</span>
        <span className="caption muted">{e.summary}</span>
      </span>
      {right ?? <ReliabilityTag spec={spec} st={st} id={e.id} />}
    </button>
  );
}

export function EvidencePicker(props: {
  spec: CaseSpec; st: CaseProgress; visible: boolean; onClose: () => void; title: string; multi?: boolean;
  selected?: string[]; onDone: (ids: string[]) => void; exclude?: string[];
}) {
  return (
    <Sheet visible={props.visible} onClose={props.onClose} title={props.title} wide>
      {/* Remounted on each opening so the selection starts from what is attached. */}
      {props.visible ? <PickerBody {...props} /> : null}
    </Sheet>
  );
}

function PickerBody({ spec, st, onClose, multi, selected = [], onDone, exclude = [] }: Parameters<typeof EvidencePicker>[0]) {
  const [pick, setPick] = useState<string[]>(selected);
  const items = useMemo(() => st.discovered.filter((id) => !exclude.includes(id)).map((id) => spec.evidence.find((e) => e.id === id)!).filter(Boolean), [st.discovered, exclude, spec]);
  return (
    <>
      <div className="i-list">
        {items.map((e) => (
          <EvidenceRow key={e.id} spec={spec} st={st} e={e} selected={pick.includes(e.id)}
            right={multi ? <span className="i-check" data-on={pick.includes(e.id) || undefined}>{pick.includes(e.id) ? '✓' : ''}</span> : <Icon name="arrow" size={14} />}
            onPress={() => {
              if (!multi) { onDone([e.id]); onClose(); return; }
              setPick((p) => (p.includes(e.id) ? p.filter((x) => x !== e.id) : [...p, e.id]));
            }} />
        ))}
      </div>
      {multi ? <button type="button" className="btn btn--primary" onClick={() => { onDone(pick); onClose(); }}>{`Attach ${pick.length}`}</button> : null}
    </>
  );
}

/* Case scaffold: header, station tabs, feedback ------------------------------ */

export type Dock = 'hq' | 'scene' | 'file' | 'wall' | 'time' | 'analysis' | 'report';
const DOCK: { key: Dock; kanji: string; label: string; path: (id: string) => string; key2: string }[] = [
  { key: 'hq', kanji: '本部', label: 'HQ', path: () => '/intel/hq', key2: 'H' },
  { key: 'scene', kanji: '現場', label: 'Scene', path: (id) => `/intel/${id}/scene`, key2: '1' },
  { key: 'file', kanji: '資料', label: 'Files', path: (id) => `/intel/${id}/archives`, key2: '2' },
  { key: 'wall', kanji: '壁', label: 'Wall', path: (id) => `/intel/${id}/wall`, key2: '3' },
  { key: 'time', kanji: '時', label: 'Time', path: (id) => `/intel/${id}/chronology`, key2: '4' },
  { key: 'analysis', kanji: '析', label: 'Analysis', path: (id) => `/intel/${id}/analysis`, key2: '5' },
  { key: 'report', kanji: '結', label: 'Report', path: (id) => `/intel/${id}/report`, key2: '6' },
];

/** The case's stations as a tab strip (the mobile bottom dock). Alt+1…6 switch stations, Alt+H returns to headquarters. */
export function CaseDock({ caseId, active }: { caseId: string; active?: Dock }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const d = DOCK.find((x) => x.key2.toLowerCase() === e.key.toLowerCase());
      if (!d || d.key === active) return;
      e.preventDefault();
      play('paper');
      goto(d.path(caseId));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [caseId, active]);
  return (
    <nav className="i-dock" aria-label="Case stations">
      {DOCK.map((d) => {
        const on = d.key === active;
        return (
          <button key={d.key} type="button" className="i-dock__item" aria-current={on ? 'page' : undefined} title={`${d.label} (Alt+${d.key2})`}
            onClick={() => { if (!on) { play('paper'); goto(d.path(caseId)); } }}>
            <span className="i-dock__kanji">{d.kanji}</span>
            <span className="caption">{d.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function CaseScaffold({ spec, title, kanji, subtitle, active, children, right, wide }: {
  spec: CaseSpec; title: string; kanji?: string; subtitle?: string; active?: Dock; children: ReactNode; right?: ReactNode; wide?: boolean;
  scroll?: boolean; padded?: boolean;
}) {
  useAmbience();
  return (
    <div className="intel-page" data-wide={wide || undefined}>
      <header className="i-head">
        <button type="button" className="icon-btn i-back" aria-label="Go back" onClick={goBack}><Icon name="back" size={20} /></button>
        <div className="i-head__title">
          <span className="label" style={{ color: intel.lamp }}>{`${spec.code} · ${kanji ?? ''}`}</span>
          <h1 className="heading">{title}</h1>
          {subtitle ? <span className="caption secondary">{subtitle}</span> : null}
        </div>
        {right}
      </header>
      <CaseDock caseId={spec.id} active={active} />
      <div className="i-body">{children}</div>
      <Toaster />
    </div>
  );
}

const TOAST: Record<string, { tint: string; kanji: string; label: string }> = {
  discovery: { tint: '#7FA7D9', kanji: '得', label: 'New record' },
  finding: { tint: 'var(--c-canon)', kanji: '明', label: 'Finding' },
  contradiction: { tint: '#E0616A', kanji: '矛', label: 'Contradiction' },
  detail: { tint: intel.lamp, kanji: '見', label: 'Noticed' },
  warning: { tint: 'var(--c-estimate)', kanji: '注', label: 'Note' },
  lead: { tint: 'var(--c-accent-bright)', kanji: '導', label: 'Lead' },
  info: { tint: 'var(--c-text-muted)', kanji: '音', label: 'Sound' },
};
const PLAYED = new Set<number>();

/** Feedback toasts (top right). Click to dismiss. */
export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);
  useEffect(() => {
    for (const t of toasts) {
      if (PLAYED.has(t.key)) continue;
      PLAYED.add(t.key);
      const cue = t.kind === 'discovery' ? 'discover' : t.kind === 'finding' ? 'chime' : t.kind === 'contradiction' ? 'contradiction' : t.kind === 'detail' ? 'paper' : null;
      if (cue && t.key > 0) play(cue);
      window.setTimeout(() => dismiss(t.key), t.kind === 'finding' || t.kind === 'contradiction' ? 6500 : 4500);
    }
  }, [toasts, dismiss]);
  return (
    <div className="i-toasts" aria-live="polite">
      {toasts.map((t) => {
        const m = TOAST[t.kind] ?? TOAST.info!;
        return (
          <button key={t.key} type="button" role="alert" className="i-toast" style={{ borderLeftColor: m.tint }} onClick={() => dismiss(t.key)} aria-label={`${m.label}: ${t.text}`}>
            <span className="i-toast__kanji" style={{ color: m.tint }}>{m.kanji}</span>
            <span><span className="label" style={{ color: m.tint }}>{m.label}</span><span className="small">{t.text}</span></span>
          </button>
        );
      })}
    </div>
  );
}

/** Inline result card (comparison results, hypothesis tests, link verdicts). */
export function Note({ tint, title, children }: { tint: string; title: string; children: ReactNode }) {
  return <div className="i-note" style={{ borderLeftColor: tint }}><span className="label" style={{ color: tint }}>{title}</span>{children}</div>;
}
