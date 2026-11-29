import { useEffect, type ReactNode } from 'react';

import { DIFFICULTY_META } from '@/features/intel/engine/schema';
import { readBriefing } from '@/features/intel/engine/state';
import { visibleCanon } from '@/features/intel/engine/visibility';
import { useCaseProgress, useIntel } from '@/features/intel/store';
import { useUser } from '@/store/user';

import { play } from './audio';
import { CaseScaffold, goto, Label, LayerTag, Seal } from './kit';
import { CanonCard, NoCase } from './parts';

/** Classified briefing (mobile /intel/[caseId]/briefing). */
export function Briefing({ caseId }: { caseId: string }) {
  const { spec, st } = useCaseProgress(caseId);
  const run = useIntel((s) => s.run);
  const progress = useUser((s) => s.progress);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => play('stamp'), 520);
    return () => window.clearTimeout(t);
  }, []);

  if (!spec || !st) return <NoCase caseId={caseId} />;
  const b = spec.briefing;
  const canon = visibleCanon(spec, progress);
  const begin = () => {
    run(caseId, (s) => readBriefing(s, Date.now()));
    play('scroll');
    goto(`/intel/${caseId}/scene`);
  };

  return (
    <CaseScaffold spec={spec} title="Classified briefing" kanji="令" active="hq" wide>
      <div className="i-split">
        <article className="i-paper i-briefing">
          <div className="i-stamp" aria-hidden="true"><span className="label">CLASSIFIED</span><span className="jp-small">極秘</span></div>
          <span className="label i-ink-soft" style={{ marginRight: 110 }}>{b.from}</span>
          <h2 className="title i-ink">{spec.code}<br />{spec.title}</h2>
          <div className="i-meta"><LayerTag layer="fiction" /><span className="caption i-ink-soft">{`Difficulty: ${DIFFICULTY_META[st.difficulty].label}`}</span></div>
          <Section title="Incident">{b.incident.map((t) => <p key={t}>{t}</p>)}</Section>
          <Section title="Your objectives">{b.objectives.map((t, i) => <p key={t}>{`${i + 1}. ${t}`}</p>)}</Section>
          <Section title="Known">{b.known.map((t) => <p key={t}>{`· ${t}`}</p>)}</Section>
          <Section title="Not known">{b.unknown.map((t) => <p key={t}>{`· ${t}`}</p>)}</Section>
          <Section title="Resources">{b.resources.map((t) => <p key={t}>{`· ${t}`}</p>)}</Section>
          <Section title="Persons on record">
            {spec.people.map((p) => (
              <div key={p.id} className="i-person">
                <Seal kanji={p.kanji} size={34} />
                <span><span className="small">{p.name}</span><span className="caption i-ink-soft">{p.role}</span></span>
              </div>
            ))}
          </Section>
          <p className="caption i-ink-faint">{spec.disclaimer}</p>
        </article>
        <aside className="stack-4">
          {canon.length ? (
            <div className="stack-3">
              <Label tint="var(--c-canon)">Canon you may need</Label>
              {canon.map((n) => <CanonCard key={n.id} note={n} />)}
            </div>
          ) : null}
          <p className="small secondary">{spec.setting}</p>
          <button type="button" className="i-accept" onClick={begin}>{st.briefingRead ? 'Return to the scene' : 'Begin the investigation'}</button>
        </aside>
      </div>
    </CaseScaffold>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <section className="i-section"><span className="label" style={{ color: 'var(--c-seal)' }}>{title}</span>{children}</section>;
}
