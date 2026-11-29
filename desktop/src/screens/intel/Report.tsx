import { useState, type ReactNode } from 'react';

import { clock } from '@/features/intel/engine/chronology';
import { refName } from '@/features/intel/engine/reasoning';
import { evaluateReport, MIN_EVIDENCE } from '@/features/intel/engine/report';
import { CERTAINTY_LABEL, ROLE_LABEL, type CaseSpec, type Certainty, type RoleOption } from '@/features/intel/engine/schema';
import { inDifficulty, type ReportDraft } from '@/features/intel/engine/state';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';

import { ConfirmDialog } from '../../ui/Dialog';
import { play } from './audio';
import { CaseScaffold, Choices, EvidencePicker, goto, Label, Note } from './kit';
import { NoCase } from './parts';

const CONF: { id: Certainty; label: string }[] = (['confirmed', 'strong', 'plausible', 'unverified'] as const).map((id) => ({ id, label: CERTAINTY_LABEL[id] }));
const ROLES = (Object.keys(ROLE_LABEL) as RoleOption[]).map((id) => ({ id, label: ROLE_LABEL[id] }));

/** The final investigation report (mobile /intel/[caseId]/report): a structured argument, not a quiz. */
export function Report({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  const record = useIntel((s) => s.record);
  const [pick, setPick] = useState<'culpritEvidence' | 'methodEvidence' | 'windowEvidence' | null>(null);
  const [confirm, setConfirm] = useState(false);
  if (!spec || !st) return <NoCase caseId={caseId} />;
  if (st.submitted) {
    return (
      <CaseScaffold spec={spec} title="Report filed" kanji="結" active="report">
        <p className="body secondary">{`Filed and graded: ${st.submitted.grade} (${st.submitted.score}/100).`}</p>
        <button type="button" className="i-accept" onClick={() => goto(`/intel/${caseId}/resolution`)}>Read the resolution</button>
      </CaseScaffold>
    );
  }
  const r = st.report;
  const set = (patch: Partial<ReportDraft>) => run(caseId, (s) => ({ ...s, updatedAt: Date.now(), report: { ...s.report, ...patch } }));
  const toggle = (key: 'contradictions' | 'uncertainties', id: string) => set({ [key]: r[key].includes(id) ? r[key].filter((x) => x !== id) : [...r[key], id] });
  const sol = spec.solution;
  const theft = st.chrono.placements[sol.theft.event];
  const at = (id: string | null) => spec.chronology.find((e) => e.id === id)?.at;
  const people = spec.people.filter((p) => p.ofInterest && inDifficulty(p.minDifficulty, st.difficulty));
  const found = spec.contradictions.filter((c) => st.contradictions.includes(c.id));
  const need = MIN_EVIDENCE[st.difficulty];
  const missing = [!r.culprit && 'who', !r.method && 'method', !r.window && 'window'].filter(Boolean);

  const file = () => {
    const ev = evaluateReport(spec, st);
    const now = Date.now();
    run(caseId, (s) => ({ ...s, submitted: { at: now, score: ev.score, grade: ev.grade } }));
    record({ caseId, difficulty: st.difficulty, score: ev.score, grade: ev.grade, at: now });
    play('stamp');
    goto(`/intel/${caseId}/resolution`);
  };

  return (
    <CaseScaffold spec={spec} title="Final report" kanji="結" active="report"
      subtitle={`Every conclusion needs a confidence and its evidence. At this difficulty, a strong claim needs at least ${need} supporting item${need > 1 ? 's' : ''}.`}>
      <Section n="1" title="Reconstruction (for the record)">
        <textarea className="i-input i-input--area" value={r.summary} onChange={(e) => set({ summary: e.target.value })} maxLength={1200}
          placeholder="In your own words — what happened? (Not graded; it is kept with the case.)" aria-label="Reconstruction summary" />
      </Section>

      <Section n="2" title="Who is responsible">
        <Choices options={spec.axes.culprit} value={r.culprit} onChange={(v) => set({ culprit: v })} />
        <Conf value={r.culpritConfidence} onChange={(v) => set({ culpritConfidence: v })} />
        <Attached spec={spec} ids={r.culpritEvidence} onPick={() => setPick('culpritEvidence')} />
      </Section>

      <Section n="3" title="Method">
        <Choices options={spec.axes.method} value={r.method} onChange={(v) => set({ method: v })} />
        <Conf value={r.methodConfidence} onChange={(v) => set({ methodConfidence: v })} />
        <Attached spec={spec} ids={r.methodEvidence} onPick={() => setPick('methodEvidence')} />
        <span className="label muted">If someone was impersonated — by what means?</span>
        <Choices options={sol.techniques} value={r.technique} onChange={(v) => set({ technique: v })} />
        <Conf value={r.techniqueConfidence} onChange={(v) => set({ techniqueConfidence: v })} />
      </Section>

      <Section n="4" title="When">
        <Choices options={spec.axes.window} value={r.window} onChange={(v) => set({ window: v })} />
        <Attached spec={spec} ids={r.windowEvidence} onPick={() => setPick('windowEvidence')} />
        <Note tint={theft ? intel.lamp : 'var(--c-text-muted)'} title="Your chronology">
          <span className="small">{theft ? `The theft is placed after ${at(theft.after) !== undefined ? clock(at(theft.after)!) : 'the start'} and before ${at(theft.before) !== undefined ? clock(at(theft.before)!) : 'the end'}.` : 'You have not placed the theft on the chronology.'}</span>
          <button type="button" className="i-plain caption accent" onClick={() => goto(`/intel/${caseId}/chronology`)}>Open the chronology →</button>
        </Note>
      </Section>

      <Section n="5" title="Relevant individuals">
        <span className="caption secondary">Opportunity is not responsibility. Assess each person on what the evidence shows.</span>
        {people.map((p) => (
          <div key={p.id} className="stack-2">
            <span className="small">{p.name}</span>
            <Choices options={ROLES} value={r.roles[p.id]} onChange={(v) => set({ roles: { ...r.roles, [p.id]: v } })} />
          </div>
        ))}
      </Section>

      <Section n="6" title="Contradictions identified">
        {found.length ? found.map((c) => (
          <Check key={c.id} on={r.contradictions.includes(c.id)} onToggle={() => toggle('contradictions', c.id)} label={`${refName(spec, c.a)} × ${refName(spec, c.b)}`} />
        )) : <span className="caption muted">You have not established any contradictions. Find them at the analysis desk, on the wall or the chronology.</span>}
      </Section>

      <Section n="7" title="What remains uncertain">
        {sol.uncertainties.map((u) => <Check key={u.id} on={r.uncertainties.includes(u.id)} onToggle={() => toggle('uncertainties', u.id)} label={u.text} />)}
      </Section>

      <Section n="8" title="Motive (optional)">
        <Choices options={sol.motives} value={r.motive} onChange={(v) => set({ motive: v })} />
        <Conf value={r.motiveConfidence} onChange={(v) => set({ motiveConfidence: v })} />
      </Section>

      <button type="button" className="i-accept i-accept--big" onClick={() => setConfirm(true)}>File the report</button>

      <EvidencePicker spec={spec} st={st} multi visible={!!pick} onClose={() => setPick(null)} title="Attach evidence" selected={pick ? r[pick] : []} onDone={(ids) => pick && set({ [pick]: ids })} />
      <ConfirmDialog open={confirm} title="File the report?" confirm="File it" destructive
        body={`${missing.length ? `Still blank: ${missing.join(', ')}. ` : ''}Filing closes the case. You will see the full reconstruction and how your reasoning held up.`}
        onCancel={() => setConfirm(false)} onConfirm={() => { setConfirm(false); file(); }} />
    </CaseScaffold>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return <section className="i-report-section stack-3"><Label tint={intel.lamp}>{`${n} · ${title}`}</Label>{children}</section>;
}

function Conf({ value, onChange }: { value?: Certainty; onChange: (v: Certainty) => void }) {
  return <div className="stack-1"><span className="caption muted">Confidence</span><Choices options={CONF} value={value} onChange={onChange} tint={intel.lamp} /></div>;
}

function Attached({ spec, ids, onPick }: { spec: CaseSpec; ids: string[]; onPick: () => void }) {
  return (
    <button type="button" className="i-attach" onClick={onPick} aria-label={`Evidence attached: ${ids.length}. Change.`}>
      <span className="caption muted">{`Evidence · ${ids.length}`}</span>
      <span className="small">{ids.length ? ids.map((id) => refName(spec, id)).join(' · ') : 'Attach the records that establish this…'}</span>
    </button>
  );
}

function Check({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} className="i-checkrow" onClick={onToggle}>
      <span className="i-check" data-on={on || undefined}>{on ? '✓' : ''}</span>
      <span className="small">{label}</span>
    </button>
  );
}
