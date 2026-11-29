import { useState } from 'react';

import { getVisibleEntity } from '@/database/repository';
import { INVESTIGATIONS } from '@/features/scenario/content';
import { DIFFICULTY_META, type Difficulty, type Investigation } from '@/features/scenario/schema';
import { lastRun, useScenarios } from '@/features/scenario/store';
import { isRevealed } from '@/features/spoilers/spoilers';
import { useUser } from '@/store/user';

import { markOf } from '../../lib/entities';
import { Link, navigate } from '../../router/router';
import { Art } from '../../ui/Art';
import { ConfirmDialog } from '../../ui/Dialog';
import { Icon } from '../../ui/Icon';

import { OriginalTag } from './kit';
import { CharacterPanel } from './panels';
import { DifficultyPicker } from './ScenarioScreen';
import { SceneArt } from './SceneArt';

/** Investigation Division (mobile InvestigationHome): every case with its difficulty choice, plus the classic Case 001. */
export function InvestigationHome() {
  const progress = useUser((s) => s.progress);
  return (
    <div className="page scenario" data-kind="investigation" style={{ ['--sc' as string]: 'var(--sc-lamp)' }}>
      <header className="page-head">
        <span className="label sc-accent">捜査部 · Konoha</span>
        <h1 className="title">Investigation Division</h1>
        <p className="body secondary page-head__lead">Original mysteries in the Naruto world, worked alongside real Naruto characters.</p>
        <ol className="how-steps">
          {['Choose a case and how hard you want it', 'Explore the scene, question people, use your team', 'Report what happened — and what to do'].map((t, i) => (
            <li key={t}><span className="jp-small sc-accent">{i + 1}</span><span className="caption secondary">{t}</span></li>
          ))}
        </ol>
      </header>
      {INVESTIGATIONS.map((c) => (isRevealed(c.gate, progress) ? <CaseCard key={c.id} c={c} /> : (
        <div key={c.id} className="panel sealed"><Icon name="lock" size={16} /><span><span className="bodyStrong muted">{c.code}</span><span className="caption muted">Sealed — it relies on story you haven’t reached yet.</span></span></div>
      )))}
      <section className="classic-case">
        <span className="label muted">Classic case file</span>
        <ClassicCaseLink />
      </section>
    </div>
  );
}

function CaseCard({ c }: { c: Investigation }) {
  const progress = useUser((s) => s.progress);
  const play = useScenarios((s) => s.plays[c.id]);
  const history = useScenarios((s) => s.history);
  const start = useScenarios((s) => s.start);
  const [pick, setPick] = useState<Difficulty>(play?.difficulty ?? 'genin');
  const [member, setMember] = useState<(typeof c.cast)[number]>();
  const [confirm, setConfirm] = useState(false);
  const meta = DIFFICULTY_META[pick];
  const ongoing = play && play.phase !== 'done';
  const last = lastRun(history, c.id);
  const go = () => navigate({ name: 'intel-play', id: c.id });
  const begin = () => {
    if (ongoing && play.difficulty !== pick) { setConfirm(true); return; }
    if (!ongoing) start(c.id, pick);
    go();
  };
  const status = ongoing ? `In progress · ${DIFFICULTY_META[play.difficulty ?? 'genin'].label}` : last ? `Last result: ${last.title}${last.difficulty ? ` (${DIFFICULTY_META[last.difficulty].label})` : ''}` : 'New case';
  return (
    <article className="case-card">
      <div className="case-card__art"><SceneArt preset={c.scenes[0]!.art} /><div className="case-card__veil" /><div className="case-card__banner"><span className="label sc-accent">{`${c.code} · ${status}`}</span><h2 className="heading">{c.title}</h2></div></div>
      <div className="case-card__body">
        <div className="case-card__info">
          <p className="body">{c.premise}</p>
          <p className="caption muted">{`${c.location} · ${c.when} · ${c.minutes}`}</p>
          <div className="cast-row">
            {c.cast.map((m) => {
              const e = getVisibleEntity({ kind: 'character', id: m.character }, progress);
              return (
                <button key={m.id} type="button" className="cast" onClick={() => setMember(m)}>
                  <span className="cast__img">{e ? <Art entity={{ kind: 'character', id: e.id }} placement="thumbnail" element={e.element} mark={markOf(e)} className="cast__art" /> : <span className="cast__blank" />}</span>
                  <span className="caption secondary">{m.role}</span>
                </button>
              );
            })}
          </div>
          <OriginalTag />
        </div>
        <div className="case-card__start">
          <span className="label muted">Choose your difficulty — all are open</span>
          <DifficultyPicker value={pick} onChange={setPick} />
          <div className="panel">
            <p className="small">{meta.blurb}</p>
            <dl className="facts">
              <div className="facts__row"><dt className="label muted">Challenge</dt><dd className="caption secondary">{meta.challenge}</dd></div>
              <div className="facts__row"><dt className="label muted">Guidance</dt><dd className="caption secondary">{meta.guidance}</dd></div>
              <div className="facts__row"><dt className="label muted">Your report</dt><dd className="caption secondary">{meta.reasoning}</dd></div>
            </dl>
          </div>
          <button type="button" className="btn sc-primary" onClick={begin}>
            {ongoing && play.difficulty === pick ? 'Continue' : last || ongoing ? `Start at ${meta.label}` : `Begin at ${meta.label}`}
          </button>
          {ongoing && play.difficulty !== pick ? <p className="caption muted">{`Your ${DIFFICULTY_META[play.difficulty ?? 'genin'].label} progress is saved. Select it again to continue.`}</p> : null}
        </div>
      </div>
      <CharacterPanel sc={c} member={member} onClose={() => setMember(undefined)} />
      <ConfirmDialog open={confirm} destructive title="Start over?" confirm={`Start at ${meta.label}`}
        body={`You have this case in progress at ${DIFFICULTY_META[play?.difficulty ?? 'genin'].label}. Starting at ${meta.label} replaces that progress.`}
        onCancel={() => setConfirm(false)} onConfirm={() => { setConfirm(false); start(c.id, pick); go(); }} />
    </article>
  );
}

/** Classic Case 001: its own engine (features/intel) and headquarters. */
function ClassicCaseLink() {
  return (
    <Link to={{ name: 'intel-hq' }} className="classic-card" aria-label="Open the classic Case 001 headquarters">
      <span><span className="bodyStrong">Case 001 — The Third Records Annex</span>
        <span className="caption muted">The original, document-heavy format: evidence wall, chronology and a graded written report. For experienced investigators.</span></span>
      <span className="chip">Open headquarters →</span>
    </Link>
  );
}
