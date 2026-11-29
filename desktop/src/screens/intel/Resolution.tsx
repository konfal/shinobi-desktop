import { useMemo } from 'react';

import { findingsView, refName } from '@/features/intel/engine/reasoning';
import { evaluateReport } from '@/features/intel/engine/report';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';

import { CaseScaffold, goto, Label, Note } from './kit';
import { NoCase } from './parts';

/** Case resolution (mobile /intel/[caseId]/resolution): grade, criteria and the full reconstruction. */
export function Resolution({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const setActive = useIntel((s) => s.setActive);
  const ev = useMemo(() => (spec && st ? evaluateReport(spec, st) : null), [spec, st]);

  if (!spec || !st || !ev) return <NoCase caseId={caseId} />;
  if (!st.submitted) {
    return (
      <CaseScaffold spec={spec} title="Not yet resolved" kanji="結" active="report">
        <p className="body secondary">The resolution opens once you file your report.</p>
        <button type="button" className="i-accept" onClick={() => goto(`/intel/${caseId}/report`)}>Go to the report</button>
      </CaseScaffold>
    );
  }
  const had = (id: string) => st.discovered.includes(id);
  const misleading = spec.evidence.filter((e) => e.misleading && (!e.minDifficulty || had(e.id)));
  const accepted = st.wall.links.filter((l) => l.verdict === 'accepted');
  const wrong = st.wall.links.filter((l) => l.verdict === 'misread' || l.verdict === 'unsupported');
  const reached = findingsView(spec, st);
  const missedAny = ev.missed.evidence.length || ev.missed.findings.length || ev.missed.contradictions.length;

  return (
    <CaseScaffold spec={spec} title="Case resolution" kanji="結" active="report" wide>
      <div className="i-grade">
        <span className="i-grade__seal jp">{ev.gradeKanji}</span>
        <span className="stack-1">
          <span className="label" style={{ color: intel.lamp }}>{`${st.submitted.score} / 100`}</span>
          <span className="heading">{ev.grade}</span>
          <span className="small secondary">{ev.verdict}</span>
        </span>
      </div>

      <div className="i-split">
        <div className="stack-5">
          <div className="stack-3">
            <Label tint={intel.seal}>What happened</Label>
            <h2 className="heading">{spec.resolution.headline}</h2>
            {spec.resolution.steps.map((s, i) => (
              <div key={s.time} className="i-step" style={{ animationDelay: `${120 * Math.min(i, 8)}ms` }}>
                <span className="label i-step__when" style={{ color: intel.lamp }}>{s.time}</span>
                <span className="stack-1">
                  <span className="body">{s.text}</span>
                  <span className="i-chips">
                    {s.evidence.map((id) => (
                      <button key={id} type="button" className="i-chip i-chip--sm caption" data-missed={!had(id) || undefined} disabled={!had(id)}
                        onClick={() => goto(`/intel/${caseId}/evidence/${id}`)} aria-label={`${refName(spec, id)}${had(id) ? '' : ', which you did not find'}`}>
                        {`${had(id) ? '' : '✕ '}${refName(spec, id)}`}
                      </button>
                    ))}
                  </span>
                </span>
              </div>
            ))}
          </div>
          <div className="stack-2">
            <Label tint="var(--c-estimate)">Why — as far as anyone can say</Label>
            {spec.resolution.why.map((t) => <p key={t} className="small secondary">{`· ${t}`}</p>)}
          </div>
          <div className="stack-2">
            <Label tint="var(--c-speculation)">What pointed the wrong way</Label>
            {misleading.map((e) => (
              <Note key={e.id} tint="var(--c-speculation)" title={e.title}>
                <p className="small">{e.misleading}</p>
                {!had(e.id) ? <span className="caption muted">You did not come across this one.</span> : null}
              </Note>
            ))}
          </div>
          <div className="stack-2">
            <Label>Still unknown</Label>
            {spec.resolution.unknown.map((t) => <p key={t} className="small secondary">{`· ${t}`}</p>)}
          </div>
          <div className="stack-2">
            <Label tint={intel.lamp}>Recommended action</Label>
            {spec.resolution.recommendation.map((t) => <p key={t} className="small">{`· ${t}`}</p>)}
          </div>
          <p className="caption muted">{spec.disclaimer}</p>
        </div>

        <aside className="stack-5">
          <div className="stack-3">
            <Label tint={intel.lamp}>How your report held up</Label>
            {ev.criteria.map((c) => (
              <div key={c.id} className="stack-1">
                <span className="i-row-between"><span className="small">{c.label}</span><span className="caption secondary">{`${c.score} / ${c.max}`}</span></span>
                <span className="i-bar"><i style={{ width: `${(c.score / c.max) * 100}%` }} /></span>
                {c.notes.map((n) => <span key={n} className="caption muted">{n}</span>)}
              </div>
            ))}
          </div>
          <div className="stack-2">
            <Label tint="var(--c-canon)">Your reasoning</Label>
            {ev.correct.map((t) => <span key={t} className="small" style={{ color: 'var(--c-canon)' }}>{`✓ ${t}`}</span>)}
            {ev.unsupported.map((t) => <span key={t} className="small" style={{ color: '#E0616A' }}>{`✕ ${t}`}</span>)}
            <span className="caption secondary">{`${reached.length} findings established · ${st.contradictions.length} contradictions found · ${accepted.length} connections accepted on the wall${wrong.length ? ` · ${wrong.length} unsupported strings` : ''}.`}</span>
          </div>
          {missedAny ? (
            <div className="stack-2">
              <Label tint="var(--c-estimate)">What you missed</Label>
              {ev.missed.evidence.map((id) => <span key={id} className="small secondary">{`· Record never obtained: ${refName(spec, id)}`}</span>)}
              {ev.missed.contradictions.map((id) => {
                const c = spec.contradictions.find((x) => x.id === id)!;
                return <span key={id} className="small secondary">{`· Contradiction not found: ${refName(spec, c.a)} × ${refName(spec, c.b)}`}</span>;
              })}
              {ev.missed.findings.map((id) => <span key={id} className="small secondary">{`· Not established: ${spec.findings.find((f) => f.id === id)?.statement}`}</span>)}
            </div>
          ) : null}
          <button type="button" className="i-accept" onClick={() => { setActive(undefined); goto('/intel/hq'); }}>Return to headquarters</button>
          <button type="button" className="i-secondary" onClick={() => goto('/intel/desk')}>Investigate again at another difficulty</button>
        </aside>
      </div>
    </CaseScaffold>
  );
}
