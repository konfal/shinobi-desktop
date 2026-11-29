import { useEffect, useState, type ReactNode } from 'react';

import { getVisibleEntity } from '@/database/repository';
import { getScenario } from '@/features/scenario/content';
import {
  askTip, available, backToScene, begin, choiceAvailable, choose, clockOf, closeChoices, clueById, costOf, editDraft, exhausted, interact,
  interactionsHere, isLead, nextTip, openReport, rulesOf, say, sceneById, timeLeft, tipsLeft, type Play,
} from '@/features/scenario/engine';
import { evaluateInvestigation, evaluateTrial, missingFromDraft } from '@/features/scenario/evaluate';
import { DIFFICULTIES, DIFFICULTY_META, RANK_META, type CastMember, type Difficulty, type Interaction, type Investigation, type Scenario } from '@/features/scenario/schema';
import { useScenarios } from '@/features/scenario/store';
import { accent as ACCENT, CLUE_KIND, MARK_TINT } from '@/features/scenario/ui/theme';
import { isRevealed } from '@/features/spoilers/spoilers';
import { useUser } from '@/store/user';

import { markOf } from '../../lib/entities';
import { goBack, navigate } from '../../router/router';
import { useWindowClass } from '../../shell/useWindowClass';
import { Art } from '../../ui/Art';
import { Button } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/Dialog';
import { Icon } from '../../ui/Icon';
import { EmptyState } from '../../ui/States';

import { OriginalNote, OriginalTag, Pips, SaveIndicator, Tag } from './kit';
import { CharacterPanel, NotebookBody, NotebookPanel, type CastAction } from './panels';
import { SceneArt } from './SceneArt';

const OUTCOME_TINT = { success: 'var(--c-canon)', partial: 'var(--c-estimate)', incomplete: 'var(--c-estimate)', incorrect: '#E0616A' } as const;
const GRADE_TINT = { exemplary: 'var(--c-canon)', success: 'var(--c-canon)', partial: 'var(--c-estimate)', costly: '#E0616A' } as const;

/**
 * One scenario — an Investigation Division case or a Rank Challenge —
 * played through the shared engine and store (features/scenario). Phases
 * as on mobile: briefing → explore → report → result. Desktop: the scene
 * and its narration on the left, the team, the list of what is here and
 * the actions on the right; the notebook stays open beside them on wide
 * windows. Progress is saved after every action, as on mobile.
 */
export function ScenarioScreen({ scenarioId, difficulty }: { scenarioId: string; difficulty?: Difficulty }) {
  const sc = getScenario(scenarioId);
  const play = useScenarios((s) => s.plays[scenarioId]);
  const start = useScenarios((s) => s.start);
  const progress = useUser((s) => s.progress);
  useEffect(() => { if (sc && !play) start(sc.id, difficulty); }, [sc, play, start, difficulty]);
  const phase = play?.phase;
  useEffect(() => { document.querySelector('.app__content')?.scrollTo({ top: 0 }); }, [phase]);

  if (!sc) return <div className="page"><EmptyState kanji="迷" title="This scenario doesn’t exist" action={<Button variant="ghost" onClick={goBack}>Go back</Button>} /></div>;
  if (!isRevealed(sc.gate, progress)) return <div className="page"><EmptyState kanji="護" title="Sealed at your spoiler setting" action={<Button variant="ghost" onClick={goBack}>Go back</Button>}>This scenario relies on story you haven’t reached yet.</EmptyState></div>;
  if (!play) return null;
  return (
    <div className="page scenario" data-kind={sc.kind} style={{ ['--sc' as string]: ACCENT[sc.kind] }}>
      <Header sc={sc} play={play} />
      {play.phase === 'briefing' ? <Briefing sc={sc} play={play} /> : null}
      {play.phase === 'explore' ? <Explore sc={sc} play={play} /> : null}
      {play.phase === 'report' && sc.kind === 'investigation' ? <Report sc={sc} play={play} /> : null}
      {play.phase === 'done' ? <Result sc={sc} play={play} /> : null}
    </div>
  );
}

const leaveTo = (sc: Scenario) => () => navigate(sc.kind === 'investigation' ? { name: 'intel' } : { name: 'academy' });

function Header({ sc, play }: { sc: Scenario; play: Play }) {
  return (
    <header className="sc-head">
      <button type="button" className="btn btn--quiet" onClick={leaveTo(sc)} title="Leave — your progress is kept"><Icon name="back" size={16} />{sc.kind === 'investigation' ? 'Cases' : 'Academy'}</button>
      <div className="sc-head__title">
        <span className="label sc-accent">{sc.kind === 'investigation' ? `${sc.code} · ${DIFFICULTY_META[play.difficulty ?? 'genin'].label}` : `${sc.code} · ${RANK_META[sc.rank].label} challenge`}</span>
        <h1 className="heading">{sc.title}</h1>
      </div>
      <SaveIndicator />
    </header>
  );
}

function CastRow({ sc, ids, onOpen, busy }: { sc: Scenario; ids: string[]; onOpen: (m: CastMember) => void; busy?: Set<string> }) {
  const progress = useUser((s) => s.progress);
  return (
    <div className="cast-row">
      {ids.map((id) => {
        const m = sc.cast.find((c) => c.id === id);
        if (!m) return null;
        const e = getVisibleEntity({ kind: 'character', id: m.character }, progress);
        const helps = busy?.has(id);
        return (
          <button key={id} type="button" className="cast" onClick={() => onOpen(m)} title={`${e?.name ?? m.role}${helps ? ' — can help here' : ''}`}>
            <span className="cast__img">
              {e ? <Art entity={{ kind: 'character', id: e.id }} placement="thumbnail" element={e.element} mark={markOf(e)} className="cast__art" /> : <span className="cast__blank" />}
              {helps ? <span className="cast__dot" /> : null}
            </span>
            <span className="caption secondary">{m.role}</span>
          </button>
        );
      })}
    </div>
  );
}

/* Briefing ------------------------------------------------------------- */

function Briefing({ sc, play }: { sc: Scenario; play: Play }) {
  const run = useScenarios((s) => s.run);
  const start = useScenarios((s) => s.start);
  const [member, setMember] = useState<CastMember>();
  return (
    <div className="sc-brief">
      <div className="sc-brief__art"><SceneArt preset={sc.scenes[0]!.art} /></div>
      <div className="sc-brief__body">
        <OriginalTag />
        <span className="label muted">{`Briefing · from ${sc.briefing.from}`}</span>
        {sc.briefing.situation.map((p) => <p key={p} className="body">{p}</p>)}
        <div className="sc-objective"><span className="label sc-accent">Your objective</span><p className="bodyStrong">{sc.briefing.objective}</p><p className="small secondary">{sc.briefing.why}</p></div>
        <span className="label muted">Who’s involved</span>
        <CastRow sc={sc} ids={sc.cast.map((c) => c.id)} onOpen={setMember} />
        <p className="caption muted">Click a portrait to learn about them. You can do this any time.</p>
        {sc.kind === 'investigation' ? (
          <>
            <span className="label muted">Difficulty — you can change it until you begin</span>
            <DifficultyPicker value={play.difficulty ?? 'genin'} onChange={(d) => start(sc.id, d)} />
            <p className="caption secondary">{DIFFICULTY_META[play.difficulty ?? 'genin'].blurb}</p>
          </>
        ) : (
          <><span className="label muted">This challenge tests</span><div className="chips">{sc.tests.map((t) => <Tag key={t} label={t.toUpperCase()} tint={ACCENT[sc.kind]} />)}</div></>
        )}
        <span className="label muted">How it works</span>
        <p className="small secondary">{sc.kind === 'investigation'
          ? 'Click places and people in the scene to examine them. Ask your team to use their abilities. Most actions take time, and dawn won’t wait. When you’re ready, file your report.'
          : 'Talk to people, ask your teammates for help, and decide how to handle each situation. Your choices shape how the mission ends.'}</p>
        <button type="button" className="btn sc-primary" onClick={() => run(sc.id, (p) => begin(sc, p, Date.now()))}>{sc.kind === 'investigation' ? 'Begin investigation' : 'Begin mission'}</button>
        <OriginalNote />
      </div>
      <CharacterPanel sc={sc} member={member} onClose={() => setMember(undefined)} />
    </div>
  );
}

export function DifficultyPicker({ value, onChange }: { value: Difficulty; onChange: (d: Difficulty) => void }) {
  return (
    <div className="diff-row" role="radiogroup" aria-label="Difficulty">
      {DIFFICULTIES.map((d) => (
        <button key={d} type="button" role="radio" aria-checked={d === value} className="diff" onClick={() => onChange(d)} title={DIFFICULTY_META[d].blurb}>
          <span className="jp-small">{DIFFICULTY_META[d].kanji}</span>
          <span className="bodyStrong">{DIFFICULTY_META[d].label}</span>
          <span className="caption muted">{DIFFICULTY_META[d].level}</span>
        </button>
      ))}
    </div>
  );
}

/* Explore -------------------------------------------------------------- */

function costLabel(sc: Scenario, e: { cost?: number }): string {
  const n = costOf(sc, e);
  return n === 0 ? 'no time' : `${n} step${n > 1 ? 's' : ''} of time`;
}

function Explore({ sc, play }: { sc: Scenario; play: Play }) {
  const run = useScenarios((s) => s.run);
  const cls = useWindowClass();
  const [picked, setPicked] = useState<{ scene: string; id: string } | null>(null);
  const focus = picked?.scene === play.scene ? picked.id : null;
  const setFocus = (id: string | null) => setPicked(id ? { scene: play.scene, id } : null);
  const [member, setMember] = useState<CastMember>();
  const [notebook, setNotebook] = useState(false);
  const scene = sceneById(sc, play.scene);
  const here = interactionsHere(sc, play);
  const d = play.difficulty;
  const helpers = new Set(here.filter((i) => i.kind === 'ability' && i.actor && available(play, i) && !exhausted(play, i)).map((i) => i.actor as string));
  const inlineNotebook = cls === 'ultra';

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.ctrlKey || e.metaKey || e.altKey || (t && ['INPUT', 'TEXTAREA'].includes(t.tagName))) return;
      if (e.key.toLowerCase() === 'n' && !inlineNotebook) { e.preventDefault(); setNotebook((o) => !o); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [inlineNotebook]);

  if (!scene) return null;
  const pending = play.pending ? here.find((i) => i.id === play.pending) : undefined;
  const focused = focus ? here.find((i) => i.id === focus) : undefined;
  const left = timeLeft(sc, play);
  const clock = clockOf(sc, play);
  const act = (i: Interaction) => { setFocus(null); run(sc.id, (p) => interact(sc, p, i.id, Date.now())); };
  const select = (i: Interaction) => { if (exhausted(play, i) || i.choices.length || !available(play, i) || costOf(sc, i) === 0) act(i); else setFocus(i.id); };
  const placed = here.filter((i) => i.at);
  const listed = here.filter((i) => i.kind !== 'ability');
  const castActions = (m: CastMember): CastAction[] => here.filter((i) => i.actor === m.id && !exhausted(play, i)).map((i) => ({
    id: i.id, label: i.label,
    detail: !available(play, i) ? i.locked : i.prompt ?? (i.choices.length || sc.kind !== 'investigation' ? undefined : costLabel(sc, i)),
    onPress: () => { setMember(undefined); act(i); },
  }));
  const tipBudget = sc.kind === 'investigation' ? rulesOf(sc, play).tips : 0;

  return (
    <div className="sc-explore" data-notebook={inlineNotebook || undefined}>
      <div className="sc-explore__stage">
        <div className="sc-status">
          {clock !== undefined && left !== undefined && sc.kind === 'investigation' ? (
            <span className="sc-status__item"><Icon name="clock" size={14} /><span className="caption secondary">{sc.clock.label}</span><Pips value={left} max={clock} tint={left <= 2 ? 'var(--c-seal)' : ACCENT[sc.kind]} label={sc.clock.label} /></span>
          ) : null}
          {sc.kind === 'trial' ? sc.meters.map((m) => (
            <span key={m.id} className="sc-status__item"><span className="caption secondary">{m.label}</span><Pips value={play.meters[m.id] ?? m.start} max={m.max} tint={ACCENT[sc.kind]} label={m.label} /></span>
          )) : null}
        </div>
        <div className="stage">
          <SceneArt preset={scene.art} />
          <span className="stage__place label">{scene.place}</span>
          {placed.map((i) => {
            const done = exhausted(play, i); const locked = !available(play, i); const lead = isLead(sc, play, i);
            return (
              <button key={i.id} type="button" className="hotspot" style={{ left: `${(i.at?.x ?? 0) * 100}%`, top: `${(i.at?.y ?? 0) * 100}%` }}
                data-done={done || undefined} data-locked={locked || undefined} data-lead={lead || undefined} data-selected={focus === i.id || play.pending === i.id || undefined}
                onClick={() => select(i)} aria-label={`${i.label}${done ? ', done' : locked ? ', locked' : lead ? ', worth a look' : ''}`}>
                <span className="hotspot__mark">{i.kanji}</span>
                <span className="hotspot__label">{i.label}</span>
              </button>
            );
          })}
        </div>
        <div className="sc-narration" key={`${play.updatedAt}-${focus}`} aria-live="polite">
          {pending ? (
            <>
              <span className="label sc-accent">{pending.label}</span>
              <p className="body">{say(pending.text, d)}</p>
              {pending.prompt ? <p className="caption muted">{pending.prompt}</p> : null}
              <div className="sc-choices">
                {pending.choices.filter((c) => choiceAvailable(play, pending, c)).map((c) => (
                  <button key={c.id} type="button" className="sc-choice" onClick={() => run(sc.id, (p) => choose(sc, p, pending.id, c.id, Date.now()))}>
                    <span className="bodyStrong">{c.label}</span>{sc.kind === 'investigation' ? <span className="caption muted">{costLabel(sc, c)}</span> : null}
                  </button>
                ))}
                <button type="button" className="btn btn--quiet" onClick={() => run(sc.id, (p) => closeChoices(p))}>Not now</button>
              </div>
            </>
          ) : focused ? (
            <>
              <span className="label sc-accent">{focused.label}</span>
              {focused.prompt ? <p className="small secondary">{focused.prompt}</p> : null}
              <div className="row-actions">
                <button type="button" className="btn sc-primary" onClick={() => act(focused)}>{`${focused.verb}${sc.kind === 'investigation' ? ` · ${costLabel(sc, focused)}` : ''}`}</button>
                <button type="button" className="btn btn--quiet" onClick={() => setFocus(null)}>Cancel</button>
              </div>
            </>
          ) : play.last ? (
            <>
              <span className="label" data-tone={play.last.tone}>{play.last.title}</span>
              <p className="body">{play.last.text}</p>
              {play.last.clues.map((id) => {
                const c = clueById(sc, id);
                if (!c) return null;
                return (
                  <button key={id} type="button" className="new-clue" style={{ borderColor: CLUE_KIND[c.kind]!.tint }} onClick={() => setNotebook(true)}>
                    <span className="caption" style={{ color: CLUE_KIND[c.kind]!.tint }}>{`NEW · ${CLUE_KIND[c.kind]!.label.toUpperCase()}`}</span>
                    <span className="bodyStrong">{c.title}</span>
                  </button>
                );
              })}
              {play.last.meters ? (
                <div className="chips">{Object.entries(play.last.meters).map(([k, v]) => {
                  const m = sc.kind === 'trial' ? sc.meters.find((x) => x.id === k) : undefined;
                  return <Tag key={k} label={`${m?.label ?? k} ${v > 0 ? '+' : ''}${v}`.toUpperCase()} tint={v > 0 ? 'var(--c-canon)' : 'var(--c-seal)'} />;
                })}</div>
              ) : null}
            </>
          ) : <p className="small muted">Click something in the scene, or pick it from the list.</p>}
        </div>
      </div>

      <aside className="sc-explore__side" aria-label="Your team and the scene">
        <section className="panel">
          <span className="label muted">{helpers.size ? 'Your team — a dot means they can help here' : 'Your team'}</span>
          <CastRow sc={sc} ids={scene.cast} onOpen={setMember} busy={helpers} />
        </section>
        <section className="panel">
          <span className="label muted">Here</span>
          <div className="here-list">
            {listed.map((i) => {
              const done = exhausted(play, i); const locked = !available(play, i); const lead = isLead(sc, play, i);
              return (
                <button key={i.id} type="button" className="here" data-lead={lead || undefined} data-off={done || locked || undefined} onClick={() => select(i)}>
                  <span className="jp-small here__k">{i.kanji}</span>
                  <span className="here__t"><span className="small">{i.label}</span>{locked && i.locked ? <span className="caption muted">{i.locked}</span> : null}</span>
                  {done ? <Icon name="check" size={15} /> : locked ? <Icon name="lock" size={14} /> : <span className="caption secondary">{i.verb}</span>}
                </button>
              );
            })}
          </div>
        </section>
        <section className="sc-dock">
          {sc.kind === 'investigation' && left === 0 ? <p className="caption estimate">{sc.clock.out}</p> : null}
          <div className="row-actions">
            {sc.kind === 'investigation' && tipBudget !== 0 ? (
              <Button variant="ghost" className={nextTip(sc, play) ? undefined : 'is-quiet'} onClick={() => run(sc.id, (p) => askTip(sc, p, Date.now()))} title="Ask your team for advice. Costs no time.">
                {tipBudget < 0 ? 'Advice' : `Advice · ${tipsLeft(sc, play)}`}
              </Button>
            ) : null}
            {sc.kind === 'investigation' ? <button type="button" className={`btn ${left === 0 ? 'sc-primary' : 'btn--ghost sc-outline'}`} onClick={() => run(sc.id, (p) => openReport(p, Date.now()))}>File report</button> : null}
            {!inlineNotebook ? <Button variant="quiet" icon="note" onClick={() => setNotebook(true)} title="Notebook (N)">{`${sc.kind === 'investigation' ? 'Notebook' : 'Notes'} · ${play.clues.length}`}</Button> : null}
          </div>
        </section>
        {inlineNotebook ? <section className="panel"><NotebookBody sc={sc} play={play} /></section> : null}
      </aside>
      <CharacterPanel sc={sc} member={member} onClose={() => setMember(undefined)} actions={member ? castActions(member) : []} />
      <NotebookPanel sc={sc} play={play} open={notebook} onClose={() => setNotebook(false)} />
    </div>
  );
}

/* Report --------------------------------------------------------------- */

function Report({ sc, play }: { sc: Investigation; play: Play }) {
  const run = useScenarios((s) => s.run);
  const finish = useScenarios((s) => s.finish);
  const rules = rulesOf(sc, play);
  const d = play.draft;
  const missing = missingFromDraft(sc, play);
  const held = play.clues.map((id) => clueById(sc, id)).filter((c) => c !== undefined);
  const edit = (patch: Partial<typeof d>) => run(sc.id, (p) => editDraft(p, patch, Date.now()));
  const canReturn = (timeLeft(sc, play) ?? 0) > 0;
  const toggleSupport = (id: string) => edit({ supports: d.supports.includes(id) ? d.supports.filter((x) => x !== id) : [...d.supports, id].slice(-rules.supports) });
  let count = 0;
  const n = () => ++count;
  return (
    <div className="sc-report">
      <div className="sc-report__form">
        <header><h2 className="heading">Your report</h2>
          <p className="small secondary">{`${DIFFICULTY_META[play.difficulty ?? 'genin'].label}: ${DIFFICULTY_META[play.difficulty ?? 'genin'].reasoning}`}</p>
          <p className="caption muted">Your conclusion is judged only on what you actually found.</p></header>
        <Q n={n()} title={sc.report.theory.prompt}>{sc.report.theory.options.map((o) => <Opt key={o.id} label={o.label} on={d.theory === o.id} onClick={() => edit({ theory: o.id })} />)}</Q>
        {rules.supports > 0 ? (
          <Q n={n()} title={`Which discoveries prove it? Choose ${rules.supports}.`}>
            {held.length ? held.map((c) => <Opt key={c.id} multi label={c.title} detail={`${CLUE_KIND[c.kind]!.label} · ${c.source}`} on={d.supports.includes(c.id)} onClick={() => toggleSupport(c.id)} />) : <p className="small muted">You haven’t found anything yet.</p>}
          </Q>
        ) : null}
        {rules.misled ? (
          <Q n={n()} title="What misled the investigation?">
            {held.length ? held.map((c) => <Opt key={c.id} label={c.title} detail={c.source} on={d.misled === c.id} onClick={() => edit({ misled: c.id })} />) : <p className="small muted">You haven’t found anything yet.</p>}
          </Q>
        ) : null}
        <Q n={n()} title={sc.report.recommendation.prompt}>{sc.report.recommendation.options.map((o) => <Opt key={o.id} label={o.label} on={d.recommendation === o.id} onClick={() => edit({ recommendation: o.id })} />)}</Q>
        {missing.length ? <p className="caption estimate">{missing.join(' ')}</p> : null}
        <div className="row-actions">
          <button type="button" className="btn sc-primary" disabled={missing.length > 0} onClick={() => finish(sc.id)}>File the report</button>
          {canReturn ? <Button variant="quiet" onClick={() => run(sc.id, (p) => backToScene(p, Date.now()))}>Keep investigating</Button> : <span className="caption muted">{sc.clock.out}</span>}
        </div>
      </div>
      <aside className="panel sc-report__notes"><NotebookBody sc={sc} play={play} /></aside>
    </div>
  );
}

function Q({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return <fieldset className="sc-q"><legend className="label sc-accent">{`${n} · ${title}`}</legend>{children}</fieldset>;
}

function Opt({ label, detail, on, onClick, multi }: { label: string; detail?: string; on: boolean; onClick: () => void; multi?: boolean }) {
  return (
    <button type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={on} className="sc-opt" data-multi={multi || undefined} onClick={onClick}>
      <span className="sc-opt__box" />
      <span><span className="small">{label}</span>{detail ? <span className="caption muted">{detail}</span> : null}</span>
    </button>
  );
}

/* Result --------------------------------------------------------------- */

function Result({ sc, play }: { sc: Scenario; play: Play }) {
  const start = useScenarios((s) => s.start);
  const reconsider = useScenarios((s) => s.reconsider);
  const [confirm, setConfirm] = useState<{ d?: Difficulty } | null>(null);
  const body = confirm ? (sc.kind === 'investigation'
    ? `Start ${sc.title} again at ${DIFFICULTY_META[confirm.d ?? 'genin'].label}. Your result stays in your history.`
    : `Start ${sc.title} again. Your result stays in your history.`) : '';
  return (
    <div className="sc-result">
      {sc.kind === 'investigation' ? (() => {
        const r = evaluateInvestigation(sc, { ...play, attempts: play.attempts - 1 });
        return (
          <>
            <header><span className="label" style={{ color: OUTCOME_TINT[r.outcome] }}>{`${DIFFICULTY_META[play.difficulty ?? 'genin'].label} · case closed`}</span><h2 className="title">{r.headline}</h2></header>
            <div className="result-lines">
              {r.lines.map((l) => (
                <div key={l.label} className="result-line" style={{ borderLeftColor: MARK_TINT[l.mark] }}>
                  <span className="label" style={{ color: MARK_TINT[l.mark] }}>{`${l.label} · ${l.mark === 'good' ? 'sound' : l.mark === 'weak' ? 'partly' : 'not supported'}`}</span>
                  <p className="small">{l.text}</p>
                </div>
              ))}
            </div>
            {r.canRetry ? (
              <div className="panel"><p className="small secondary">At Genin you may reconsider once. Your discoveries are all still in your notebook.</p><button type="button" className="btn sc-primary" onClick={() => reconsider(sc.id)}>Reconsider</button></div>
            ) : null}
            {r.epilogue && !r.canRetry ? <Block title="What happened next"><p className="body">{r.epilogue}</p></Block> : null}
            {!r.canRetry ? <Block title="What really happened">{r.truth.map((t) => <p key={t} className="small secondary">{t}</p>)}</Block> : null}
            {!r.canRetry && r.misleading.length ? <Block title="What pointed the wrong way">{r.misleading.map((m) => <p key={m.title} className="small secondary">{`${m.title}: ${m.note}`}</p>)}</Block> : null}
            {!r.canRetry && r.missed.length && r.outcome !== 'success' ? (
              <Block title="Discoveries you didn’t make"><p className="small secondary">{r.missed.map((m) => m.title).join(' · ')}</p><p className="caption muted">You didn’t need all of these — any of them would have helped prove what happened.</p></Block>
            ) : null}
            {r.bonuses.map((b) => <p key={b} className="small" style={{ color: 'var(--c-canon)' }}>{b}</p>)}
            {!r.canRetry ? <Block title="Play this case again"><DifficultyPicker value={play.difficulty ?? 'genin'} onChange={(d) => setConfirm({ d })} /></Block> : null}
          </>
        );
      })() : (() => {
        const r = evaluateTrial(sc, play);
        return (
          <>
            <header><span className="label" style={{ color: GRADE_TINT[r.ending.grade] }}>Mission debrief</span><h2 className="title">{r.ending.title}</h2></header>
            <Block title="Kakashi’s verdict"><p className="body">{r.ending.text}</p></Block>
            <div className="meters">{r.meters.map((m) => <div key={m.id} className="meters__row"><span className="small secondary">{m.label}</span><Pips value={m.value} max={m.max} tint={ACCENT[sc.kind]} label={m.label} /></div>)}</div>
            {r.decisions.length ? <Block title="Decisions that mattered">{r.decisions.map((x) => <div key={x.label}><p className="bodyStrong">{x.label}</p><p className="small secondary">{x.note}</p></div>)}</Block> : null}
            <Block title="What was really going on">{sc.truth.map((t) => <p key={t} className="small secondary">{t}</p>)}</Block>
            <div><button type="button" className="btn sc-primary" onClick={() => setConfirm({})}>Try again</button></div>
          </>
        );
      })()}
      <div className="row-actions"><Button variant="quiet" icon="back" onClick={leaveTo(sc)}>{sc.kind === 'investigation' ? 'Back to cases' : 'Back to the Academy'}</Button></div>
      <OriginalTag /><OriginalNote />
      <ConfirmDialog open={!!confirm} title="Play again?" body={body} confirm="Play again" onCancel={() => setConfirm(null)}
        onConfirm={() => { start(sc.id, confirm?.d); setConfirm(null); }} />
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return <section className="sc-block"><span className="label muted">{title}</span>{children}</section>;
}
