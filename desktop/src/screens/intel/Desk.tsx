import { useState } from 'react';

import { CASES } from '@/features/intel/cases';
import { DIFFICULTIES, DIFFICULTY_META, type CaseSpec, type Difficulty } from '@/features/intel/engine/schema';
import { caseCard } from '@/features/intel/engine/visibility';
import { useIntel } from '@/features/intel/store';
import { intel } from '@/features/intel/ui/theme';
import { describeProgress } from '@/features/spoilers/spoilers';
import { useUser } from '@/store/user';

import { goBack } from '../../router/router';
import { ConfirmDialog } from '../../ui/Dialog';
import { Icon } from '../../ui/Icon';
import { play, useAmbience } from './audio';
import { goto, Label, LayerTag, Seal, Toaster } from './kit';

/** Assignment desk (mobile /intel/desk): receive, resume or restart a case, and review closed ones. */
export function Desk() {
  useAmbience();
  const progress = useUser((s) => s.progress);
  const cases = useIntel((s) => s.cases);
  const records = useIntel((s) => s.records);
  const [open, setOpen] = useState<string | null>(() => CASES.find((c) => caseCard(c, progress).open)?.id ?? null);

  return (
    <div className="intel-page intel-page--narrow">
      <header className="i-head">
        <button type="button" className="icon-btn i-back" aria-label="Back to headquarters" onClick={goBack}><Icon name="back" size={20} /></button>
        <div className="i-head__title">
          <span className="label" style={{ color: intel.lamp }}>令 · Assignment Desk</span>
          <h1 className="title">Assignments</h1>
        </div>
      </header>
      <p className="small secondary">
        {`Cases are original mysteries set in the Naruto world. Each opens only when everything it relies on is safe at your spoiler setting (${describeProgress(progress)}).`}
      </p>

      <section className="stack-3">
        <Label tint={intel.lamp}>Available</Label>
        {CASES.map((c) => {
          const card = caseCard(c, progress);
          const st = cases[c.id];
          if (!card.open) {
            return (
              <div key={c.id} className="i-file i-file--sealed" aria-label={`${card.code}, sealed at your spoiler setting`}>
                <Seal kanji="封" size={40} tint="var(--c-text-muted)" />
                <span><span className="subheading muted">{card.code}</span><span className="caption muted">Sealed — it relies on story you haven’t reached yet.</span></span>
              </div>
            );
          }
          const expanded = open === c.id;
          return (
            <div key={c.id} className="i-file">
              <button type="button" className="i-file__head" aria-expanded={expanded} onClick={() => { play('paper'); setOpen(expanded ? null : c.id); }}>
                <Seal kanji={c.kanji} size={46} filled={!st} />
                <span className="i-file__text">
                  <span className="label" style={{ color: intel.seal }}>{c.classification}</span>
                  <span className="subheading">{`${c.code} — ${c.title}`}</span>
                  <span className="caption secondary">{st ? (st.submitted ? `Closed · ${st.submitted.grade} (${st.submitted.score})` : `In progress · ${DIFFICULTY_META[st.difficulty].label}`) : 'New'}</span>
                </span>
                <Icon name={expanded ? 'up' : 'down'} size={16} />
              </button>
              {expanded ? <CaseDossier spec={c} /> : null}
            </div>
          );
        })}
        <span className="caption muted">Further cases will be assigned as the division’s files are written. Case 001 sets the standard.</span>
      </section>

      <section className="stack-3">
        <Label>Investigation records</Label>
        {records.length ? records.map((r) => {
          const c = CASES.find((x) => x.id === r.caseId);
          return (
            <button key={`${r.caseId}-${r.at}`} type="button" className="i-record" onClick={() => goto(`/intel/${r.caseId}/resolution`)}>
              <span className="small">{`${c?.code ?? r.caseId} · ${DIFFICULTY_META[r.difficulty].label}`}</span>
              <span className="small" style={{ color: intel.lamp }}>{`${r.grade} · ${r.score}`}</span>
            </button>
          );
        }) : <span className="caption muted">No closed investigations yet.</span>}
      </section>
      <Toaster />
    </div>
  );
}

function CaseDossier({ spec }: { spec: CaseSpec }) {
  const st = useIntel((s) => s.cases[spec.id]);
  const start = useIntel((s) => s.start);
  const abandon = useIntel((s) => s.abandon);
  const setActive = useIntel((s) => s.setActive);
  const [difficulty, setDifficulty] = useState<Difficulty>(st?.difficulty ?? spec.recommended);
  const [confirm, setConfirm] = useState(false);

  const accept = () => {
    play('stamp');
    start(spec.id, difficulty);
    goto(`/intel/${spec.id}/briefing`);
  };
  const resume = () => { setActive(spec.id); play('scroll'); goto(st!.briefingRead ? `/intel/${spec.id}/scene` : `/intel/${spec.id}/briefing`); };

  return (
    <div className="i-dossier">
      <p className="body">{spec.tagline}</p>
      <div className="i-meta"><LayerTag layer="fiction" /><span className="caption">{`Spoiler-safe from chapter ${spec.gate.manga}${spec.gate.anime ? ` / episode ${spec.gate.anime.episode}` : ''}`}</span></div>
      <p className="caption">{spec.disclaimer}</p>
      {!st || st.submitted ? (
        <>
          <span className="label">Difficulty</span>
          <div className="stack-2" role="radiogroup" aria-label="Difficulty">
            {DIFFICULTIES.map((d) => {
              const m = DIFFICULTY_META[d];
              const on = d === difficulty;
              return (
                <button key={d} type="button" role="radio" aria-checked={on} className="i-diff" onClick={() => setDifficulty(d)}>
                  <span className="jp">{m.kanji}</span>
                  <span><span className="small">{`${m.label}${d === spec.recommended ? ' · recommended' : ''}`}</span><span className="caption">{m.blurb}</span></span>
                </button>
              );
            })}
          </div>
          <button type="button" className="i-accept" onClick={st ? () => setConfirm(true) : accept}>{st ? 'Investigate again' : 'Accept the assignment'}</button>
          {st?.submitted ? <button type="button" className="i-secondary" onClick={() => goto(`/intel/${spec.id}/resolution`)}>Review the closed case</button> : null}
        </>
      ) : (
        <>
          <button type="button" className="i-accept" onClick={resume}>Resume the investigation</button>
          <button type="button" className="i-secondary" onClick={() => setConfirm(true)}>Start over</button>
        </>
      )}
      <ConfirmDialog open={confirm} title="Start over?" body="Your case file, wall, hypotheses and report draft for this case will be cleared." confirm="Start over" destructive
        onCancel={() => setConfirm(false)} onConfirm={() => { setConfirm(false); abandon(spec.id); accept(); }} />
    </div>
  );
}
