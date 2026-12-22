import { useState } from 'react';

import { contradictionTitle, deleteHypothesis, evaluateHypothesis, findingsView, markContradiction, refName, saveHypothesis, type HypothesisEvaluation } from '@/features/intel/engine/reasoning';
import { AXES, DIFFICULTY_META, type Axis, type CaseSpec } from '@/features/intel/engine/schema';
import { compare, openLeads, takeHint, type CaseProgress, type CompareOutcome, type Hypothesis } from '@/features/intel/engine/state';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';

import { play } from './audio';
import { PaperDoc } from './EvidenceView';
import { CaseScaffold, CertaintyTag, Choices, EvidencePicker, goto, Label, Note, Tag } from './kit';
import { NoCase } from './parts';

type Tab = 'compare' | 'hypotheses' | 'findings';
const RED = '#E0616A';

/** The analysis desk (mobile /intel/[caseId]/analysis): compare, hypotheses, findings. */
export function Analysis({ caseId, compareWith, tab: initial }: { caseId: string; compareWith?: string; tab?: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const [tab, setTab] = useState<Tab>(initial === 'hypotheses' || initial === 'findings' ? initial : 'compare');
  if (!spec || !st) return <NoCase caseId={caseId} />;
  return (
    <CaseScaffold spec={spec} title="Analysis desk" kanji="析" active="analysis" wide>
      <div className="i-tabs" role="tablist">
        {([['compare', '比', 'Compare'], ['hypotheses', '説', 'Hypotheses'], ['findings', '明', 'Findings']] as const).map(([k, kj, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className="i-tab" onClick={() => setTab(k)}>
            <span className="jp-small">{kj}</span><span className="small">{l}</span>
          </button>
        ))}
      </div>
      {tab === 'compare' ? <Compare spec={spec} st={st} initial={compareWith} /> : null}
      {tab === 'hypotheses' ? <Hypotheses spec={spec} st={st} /> : null}
      {tab === 'findings' ? <Findings spec={spec} st={st} /> : null}
    </CaseScaffold>
  );
}

const OUTCOME: Record<CompareOutcome, { label: string; tint: string }> = {
  match: { label: 'Match', tint: 'var(--c-canon)' },
  mismatch: { label: 'Do not match', tint: RED },
  inconclusive: { label: 'Inconclusive', tint: 'var(--c-text-muted)' },
  related: { label: 'Related', tint: 'var(--c-accent-bright)' },
  premature: { label: 'Look closer first', tint: 'var(--c-estimate)' },
  nothing: { label: 'Nothing stands out', tint: 'var(--c-text-muted)' },
  suspicious: { label: 'Something is off', tint: 'var(--c-estimate)' },
};

function Compare({ spec, st, initial }: { spec: CaseSpec; st: CaseProgress; initial?: string }) {
  const run = useIntel((s) => s.run);
  const [a, setA] = useState<string | undefined>(initial && st.discovered.includes(initial) ? initial : undefined);
  const [b, setB] = useState<string | undefined>();
  const [pick, setPick] = useState<'a' | 'b' | null>(null);
  const [res, setRes] = useState<{ outcome: CompareOutcome; text: string } | null>(null);
  const [contra, setContra] = useState<{ tint: string; title: string; text: string } | null>(null);
  const ea = spec.evidence.find((e) => e.id === a);
  const eb = spec.evidence.find((e) => e.id === b);
  const doCompare = () => {
    if (!a || !b) return;
    let out: { outcome: CompareOutcome; text: string } | null = null;
    run(spec.id, (s) => { const r = compare(spec, s, a, b, Date.now()); out = { outcome: r.outcome, text: r.text }; return r; });
    play('paper');
    setRes(out); setContra(null);
  };
  const doContra = () => {
    if (!a || !b) return;
    run(spec.id, (s) => {
      const r = markContradiction(spec, s, a, b, Date.now());
      const { verdict, feedback } = r.result;
      setContra({ tint: verdict === 'found' ? RED : verdict === 'premature' ? 'var(--c-estimate)' : 'var(--c-text-muted)', title: contradictionTitle(verdict), text: feedback });
      return r;
    });
  };
  return (
    <div className="stack-4">
      <p className="small secondary">Put two records side by side. Inspect the marked points on each first — comparisons turn on details.</p>
      <div className="i-pair">
        {(['a', 'b'] as const).map((slot) => {
          const e = slot === 'a' ? ea : eb;
          return (
            <div key={slot} className="stack-2">
              <button type="button" className="i-pick" onClick={() => setPick(slot)}>
                <span className="label" style={{ color: intel.lamp }}>{slot === 'a' ? 'Left' : 'Right'}</span>
                <span className="small">{e ? e.title : 'Choose a record…'}</span>
              </button>
              {e && e.lines.length ? (
                <button type="button" className="i-plain" onClick={() => goto(`/intel/${spec.id}/evidence/${e.id}`)} aria-label={`Open ${e.title}`}>
                  <PaperDoc spec={spec} st={st} e={e} compact />
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="i-actions">
        <button type="button" className="i-accept" disabled={!a || !b} onClick={doCompare}>Examine side by side</button>
        <button type="button" className="i-secondary" disabled={!a || !b} onClick={doContra}>Contradiction?</button>
      </div>
      {res ? <Note tint={OUTCOME[res.outcome].tint} title={OUTCOME[res.outcome].label}><p className="body">{res.text}</p></Note> : null}
      {contra ? <Note tint={contra.tint} title={contra.title}><p className="body">{contra.text}</p></Note> : null}
      <EvidencePicker spec={spec} st={st} visible={!!pick} onClose={() => setPick(null)} title="Choose a record"
        exclude={pick === 'a' ? (b ? [b] : []) : (a ? [a] : [])}
        onDone={([id]) => { if (pick === 'a') setA(id); else setB(id); setRes(null); setContra(null); }} />
    </div>
  );
}

const STATUS: Record<HypothesisEvaluation['status'], { label: string; tint: string }> = {
  contradicted: { label: 'Contradicted', tint: RED },
  strong: { label: 'Strongly supported', tint: 'var(--c-canon)' },
  plausible: { label: 'Plausible', tint: 'var(--c-estimate)' },
  unsupported: { label: 'Unsupported', tint: 'var(--c-text-muted)' },
  incomplete: { label: 'Incomplete', tint: 'var(--c-text-muted)' },
};

const blank = (): Hypothesis => ({ id: `h${Date.now().toString(36)}`, title: '', confidence: 'medium', status: 'open', supports: [], contradicts: [], tested: false });

function Hypotheses({ spec, st }: { spec: CaseSpec; st: CaseProgress }) {
  const run = useIntel((s) => s.run);
  const [edit, setEdit] = useState<Hypothesis | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="stack-4">
      <p className="small secondary">State who, how and when, then test it against your case file. Keep rivals alive until the evidence kills them — changing your mind costs nothing.</p>
      {edit ? (
        <Editor key={edit.id} spec={spec} st={st} h={edit} onCancel={() => setEdit(null)} onSave={(h) => { run(spec.id, (s) => saveHypothesis(s, h, Date.now())); setEdit(null); setOpen(h.id); }} />
      ) : (
        <button type="button" className="i-accept" onClick={() => setEdit(blank())}>New hypothesis</button>
      )}
      {st.hypotheses.map((h) => {
        const ev = evaluateHypothesis(spec, st, h);
        const m = STATUS[ev.status];
        const expanded = open === h.id && edit?.id !== h.id;
        return (
          <div key={h.id} className="i-card" style={h.status === 'rejected' ? { opacity: 0.55 } : undefined}>
            <button type="button" className="i-hyp__head" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : h.id)}>
              <span className="i-row-between">
                <span className="subheading">{h.title || 'Untitled hypothesis'}</span>
                {h.status === 'rejected' ? <Tag label="Rejected" tint="var(--c-text-muted)" /> : h.tested ? <Tag label={m.label} tint={m.tint} /> : <Tag label="Untested" tint="var(--c-text-muted)" />}
              </span>
              <span className="caption secondary">{AXES.map((ax) => spec.axes[ax].find((o) => o.id === h[ax])?.label ?? '—').join(' · ')}</span>
            </button>
            {expanded ? (
              <div className="stack-3">
                {h.tested ? <Result spec={spec} ev={ev} /> : null}
                <div className="i-actions">
                  <button type="button" className="i-accept i-accept--inline" onClick={() => { run(spec.id, (s) => saveHypothesis(s, { ...h, tested: true }, Date.now())); play(ev.status === 'contradicted' ? 'contradiction' : 'chime'); }}>Test</button>
                  <button type="button" className="i-secondary" onClick={() => setEdit(h)}>Revise</button>
                  <button type="button" className="i-secondary" onClick={() => run(spec.id, (s) => saveHypothesis(s, { ...h, status: h.status === 'rejected' ? 'open' : 'rejected' }, Date.now()))}>{h.status === 'rejected' ? 'Reopen' : 'Reject'}</button>
                  <button type="button" className="i-secondary" onClick={() => run(spec.id, (s) => deleteHypothesis(s, h.id))}>Delete</button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function Result({ spec, ev }: { spec: CaseSpec; ev: HypothesisEvaluation }) {
  const m = STATUS[ev.status];
  return (
    <Note tint={m.tint} title={m.label}>
      <p className="small">{ev.message}</p>
      {ev.disclosure === 'counts' ? (
        <span className="caption muted">{`${ev.conflicts.length} conflicting · ${ev.supports.length} supporting items in your file (ANBU: find them yourself).`}</span>
      ) : (
        <>
          {ev.conflicts.map((c) => <span key={`c${c.evidence}${c.note}`} className="caption" style={{ color: RED }}>{`✕ ${refName(spec, c.evidence)} — ${c.note}`}</span>)}
          {ev.disclosure === 'full' ? ev.supports.map((c) => <span key={`s${c.evidence}${c.note}`} className="caption" style={{ color: 'var(--c-canon)' }}>{`✓ ${refName(spec, c.evidence)} — ${c.note}`}</span>) : null}
          {ev.voided.map((c) => <span key={`v${c.evidence}`} className="caption muted">{`○ ${refName(spec, c.evidence)} no longer counts — ${c.note}`}</span>)}
        </>
      )}
      {ev.attachments.map((a) => (
        <span key={`a${a.evidence}${a.side}`} className="caption" style={{ color: a.ok ? 'var(--c-canon)' : 'var(--c-estimate)' }}>{`${a.side === 'supports' ? 'You attached' : 'You set against it'}: ${refName(spec, a.evidence)} — ${a.ok ? 'fits.' : a.note}`}</span>
      ))}
    </Note>
  );
}

function Editor({ spec, st, h, onCancel, onSave }: { spec: CaseSpec; st: CaseProgress; h: Hypothesis; onCancel: () => void; onSave: (h: Hypothesis) => void }) {
  const [d, setD] = useState<Hypothesis>(h);
  const [pick, setPick] = useState<'supports' | 'contradicts' | null>(null);
  const set = (ax: Axis, v: string) => setD((x) => ({ ...x, [ax]: v, tested: false }));
  const label: Record<Axis, string> = { culprit: 'Who', method: 'How', window: 'When' };
  return (
    <form className="i-editor stack-3" onSubmit={(e) => { e.preventDefault(); onSave(d); }}>
      <input className="i-input" value={d.title} onChange={(e) => setD((x) => ({ ...x, title: e.target.value }))} placeholder="Name it — e.g. “The archivist came back for it”"
        aria-label="Hypothesis title" maxLength={90} autoFocus />
      {AXES.map((ax) => (
        <div key={ax} className="stack-2">
          <span className="label muted">{label[ax]}</span>
          <Choices options={spec.axes[ax]} value={d[ax]} onChange={(v) => set(ax, v)} />
        </div>
      ))}
      <span className="label muted">Your confidence</span>
      <Choices options={[{ id: 'low', label: 'Low' }, { id: 'medium', label: 'Medium' }, { id: 'high', label: 'High' }]} value={d.confidence} onChange={(v) => setD((x) => ({ ...x, confidence: v as Hypothesis['confidence'] }))} />
      <div className="i-actions">
        <button type="button" className="i-secondary" onClick={() => setPick('supports')}>{`Supporting · ${d.supports.length}`}</button>
        <button type="button" className="i-secondary" onClick={() => setPick('contradicts')}>{`Against · ${d.contradicts.length}`}</button>
      </div>
      <div className="i-actions">
        <button type="submit" className="i-accept">Save</button>
        <button type="button" className="i-secondary" onClick={onCancel}>Cancel</button>
      </div>
      <EvidencePicker spec={spec} st={st} multi visible={!!pick} onClose={() => setPick(null)} title={pick === 'supports' ? 'Evidence for it' : 'Evidence against it'}
        selected={pick ? d[pick] : []} onDone={(ids) => pick && setD((x) => ({ ...x, [pick]: ids, tested: false }))} />
    </form>
  );
}

function Findings({ spec, st }: { spec: CaseSpec; st: CaseProgress }) {
  const run = useIntel((s) => s.run);
  const [hint, setHint] = useState<string | null>(null);
  const list = findingsView(spec, st);
  const budget = DIFFICULTY_META[st.difficulty].hints;
  const leads = st.difficulty === 'initiate' ? openLeads(spec, st) : [];
  const contradictions = spec.contradictions.filter((c) => st.contradictions.includes(c.id));
  const noted = spec.contradictions.filter((c) => st.noted.includes(c.id));
  return (
    <div className="i-split">
      <div className="stack-5">
        <div className="stack-2">
          <Label tint="var(--c-canon)">{`Established · ${list.length}`}</Label>
          {list.length ? list.map((f) => (
            <div key={f.id} className="i-finding"><CertaintyTag status={f.status} label={f.label} /><p className="small">{f.statement}</p></div>
          )) : <span className="caption muted">Nothing established yet. Findings come from inspecting records closely, comparing them, and connecting them on the wall.</span>}
        </div>
        <div className="stack-2">
          <Label tint={RED}>{`Contradictions · ${contradictions.length}`}</Label>
          {contradictions.map((c) => <Note key={c.id} tint={RED} title={`${refName(spec, c.a)} × ${refName(spec, c.b)}`}><p className="small">{c.explain}</p></Note>)}
          {noted.map((c) => <Note key={c.id} tint="var(--c-text-muted)" title={`Checked — ${c.kind === 'discrepancy' ? 'a discrepancy' : 'compatible'}`}><p className="caption secondary">{c.explain}</p></Note>)}
          {!contradictions.length && !noted.length ? <span className="caption muted">None found yet.</span> : null}
        </div>
      </div>
      <aside className="stack-4">
        {leads.length ? (
          <div className="stack-2">
            <Label tint="var(--c-accent-bright)">Open leads (Initiate)</Label>
            {leads.slice(0, 8).map((l) => <span key={l.id} className="caption secondary">{`${l.place} — ${l.label}`}</span>)}
          </div>
        ) : null}
        <div className="stack-2">
          <Label>Hints</Label>
          <span className="caption secondary">{budget === Infinity ? 'Unlimited at Initiate.' : `${Math.max(0, budget - st.hintsUsed.length)} of ${budget} left at ${DIFFICULTY_META[st.difficulty].label}.`}</span>
          {budget > 0 ? <button type="button" className="i-secondary" onClick={() => { const fb = run(spec.id, (s) => takeHint(spec, s, budget, Date.now())); setHint(fb[0]?.text ?? null); }}>Ask the senior analyst</button> : null}
          {hint ? <Note tint="var(--c-accent-bright)" title="Senior analyst"><p className="small">{hint}</p></Note> : null}
        </div>
      </aside>
    </div>
  );
}
