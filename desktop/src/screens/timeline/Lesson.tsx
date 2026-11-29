import { useEffect, useMemo, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { getArchive } from '@/database/repository';
import { buildLesson, scoreActivity, type Activity } from '@/features/timeline/learning/activities';
import { daysUntilDue, masteryLevel, type ConceptRecord } from '@/features/timeline/learning/mastery';
import { useHistory } from '@/features/timeline/store/history';
import { useUser } from '@/store/user';

import { goBack, Link, navigate } from '../../router/router';
import { Button } from '../../ui/Button';
import { EditorialLabel } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';
import { LevelBadge, Paras } from './kit';
import { SealedRecord } from './shared';

const STAGES = ['Discover', 'Understand', 'Connect', 'Apply', 'Recall'] as const;
const SKILL = { recall: 'Recall', chronology: 'Chronology', causal: 'Cause and effect', interpretation: 'Interpretation', relationship: 'Relationships', comparison: 'Comparison' } as const;

/**
 * A lesson in five stages. Discover and Understand teach; Connect, Apply and
 * Recall ask the reader to use what they learned, with an explanation after
 * every answer. The result updates mastery and schedules the next review.
 * Keyboard: 1–4 or A–D pick an option, Enter continues.
 */
export function TimelineLessonScreen({ id }: { id: string }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const record = useHistory((s) => s.records[id]);
  const session = useHistory((s) => s.session);
  const read = useHistory((s) => s.read);
  const [attempt] = useState(() => record?.sessions.length ?? 0);
  const lesson = useMemo(() => buildLesson(id, progress, attempt), [id, progress, attempt]);
  const [stage, setStage] = useState(0);
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<{ a: Activity; score: number }[]>([]);
  const [before] = useState(() => masteryLevel(record));
  const [result, setResult] = useState<ConceptRecord | null>(null);

  useEffect(() => { document.querySelector('.app__content')?.scrollTo({ top: 0 }); }, [stage, step, result]);

  if (!lesson) return <SealedRecord exists={getArchive(id)?.kind === 'event'} />;
  const reviewing = attempt > 0;
  const activities: Activity[][] = [[], [], lesson.connect.activities, lesson.apply, lesson.recall];
  const current = activities[stage]?.[step];
  const total = activities.flat().length;

  const next = () => {
    if (stage >= 2 && step < activities[stage].length - 1) { setStep(step + 1); return; }
    let s = stage + 1;
    while (s < STAGES.length && s >= 2 && !activities[s].length) s++;
    if (s >= STAGES.length) {
      // No practice was possible at this spoiler setting: count the reading, record no score.
      if (!scores.length) { read(id, 'event'); goBack(); return; }
      const avg = scores.reduce((n, x) => n + x.score, 0) / scores.length;
      setResult(session(id, 'event', avg, lesson.scale));
      return;
    }
    setStage(s);
    setStep(0);
  };
  const answered = (a: Activity, score: number) => setScores((xs) => [...xs.filter((x) => x.a.id !== a.id), { a, score }]);

  return (
    <div className="page page--narrow lesson">
      <div className="lesson__top">
        <button type="button" className="icon-btn" aria-label="Close the lesson" onClick={goBack}><Icon name="close" size={20} /></button>
        <div className="lesson__progress" aria-label={`Stage ${Math.min(stage + 1, 5)} of 5: ${STAGES[Math.min(stage, 4)]}`}>
          {STAGES.map((s, i) => (
            <span key={s} className="lesson__stage" data-state={result || i < stage ? 'done' : i === stage ? 'now' : undefined}>
              <i />
              <span className="caption">{s}</span>
            </span>
          ))}
        </div>
      </div>

      <header className="page-head">
        <EditorialLabel>{reviewing ? 'Review' : 'Lesson'}</EditorialLabel>
        <h1 className="heading">{lesson.title}</h1>
      </header>

      {result ? (
        <Result lesson={lesson.title} scores={scores} before={before} rec={result} />
      ) : stage === 0 ? (
        <section className="lesson__step">
          <span className="label muted">Discover · what happened and why it matters</span>
          <Paras items={lesson.discover.intro} lead />
          {lesson.discover.when ? <p className="small secondary">{lesson.discover.when}</p> : null}
          {lesson.discover.keyIdeas.length ? (
            <div className="panel">
              <span className="label muted">Keep these in mind</span>
              {lesson.discover.keyIdeas.map((k, i) => <p key={i} className="body">{`${i + 1}. ${k}`}</p>)}
            </div>
          ) : null}
          <Continue onClick={next} label="Understand it" />
        </section>
      ) : stage === 1 ? (
        <section className="lesson__step">
          <span className="label muted">Understand · the world before, and why it happened</span>
          <Paras items={lesson.understand.context} />
          {lesson.understand.causes.length ? <Bullets title="Causes" items={lesson.understand.causes} /> : null}
          {lesson.understand.consequences.length ? <Bullets title="Consequences" items={lesson.understand.consequences} /> : null}
          <Link to={{ name: 'timeline-event', id }} className="caption accent-link">Read the full account first →</Link>
          {lesson.connect.links.length ? (
            <div className="panel">
              <span className="label muted">Connections to carry forward</span>
              {lesson.connect.links.map((l) => <p key={l.event.id} className="small secondary">{`${l.label} “${l.event.name}”: ${l.explanation}`}</p>)}
            </div>
          ) : null}
          <Continue onClick={next} label={total ? 'Put it to work' : 'Finish'} />
        </section>
      ) : current ? (
        <section className="lesson__step" key={current.id}>
          <span className="label muted">{`${STAGES[stage]} · ${SKILL[current.skill]} · ${step + 1} of ${activities[stage].length}`}</span>
          <ActivityView activity={current} onAnswered={(score) => answered(current, score)} onNext={next} />
        </section>
      ) : null}
    </div>
  );
}

function Continue({ onClick, label }: { onClick: () => void; label: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || (e.target as HTMLElement)?.closest('input, textarea, button, a')) return;
      e.preventDefault();
      onClick();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClick]);
  return <div className="lesson__continue"><Button iconAfter="arrow" onClick={onClick}>{label}</Button><span className="caption muted">or press Enter</span></div>;
}

function Bullets({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="lesson__bullets">
      <span className="label muted">{title}</span>
      <ul>{items.map((t, i) => <li key={i} className="body">{t}</li>)}</ul>
    </div>
  );
}

function ActivityView({ activity, onAnswered, onNext }: { activity: Activity; onAnswered: (score: number) => void; onNext: () => void }) {
  const [score, setScore] = useState<number | null>(null);
  const done = (s: number) => { setScore(s); onAnswered(s); };
  const tone = score === null ? undefined : score >= 0.99 ? 'right' : score > 0 ? 'partly' : 'wrong';
  return (
    <div className="activity">
      <p className="subheading">{activity.prompt}</p>
      {activity.kind === 'choice' ? <Choice a={activity} onDone={done} /> : null}
      {activity.kind === 'order' ? <Order a={activity} onDone={done} /> : null}
      {activity.kind === 'match' ? <Match a={activity} onDone={done} /> : null}
      {activity.kind === 'explain' ? <Explain a={activity} onDone={done} /> : null}
      {score !== null ? (
        <div className="activity__feedback" data-tone={tone} aria-live="polite">
          <span className="label">{tone === 'right' ? '✓ Correct' : tone === 'partly' ? '◐ Partly right' : '✗ Not quite'}</span>
          <p className="body secondary">{activity.explain}</p>
          <Continue onClick={onNext} label="Continue" />
        </div>
      ) : null}
    </div>
  );
}

function Choice({ a, onDone }: { a: Extract<Activity, { kind: 'choice' }>; onDone: (s: number) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const pick = (i: number) => { if (picked !== null || i >= a.options.length) return; setPicked(i); onDone(scoreActivity(a, i)); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea')) return;
      const n = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : /^[a-dA-D]$/.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 97 : -1;
      if (n >= 0) { e.preventDefault(); pick(n); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <div className="activity__options" role="radiogroup">
      {a.options.map((o, i) => {
        const state = picked === null ? undefined : i === a.answer ? 'right' : i === picked ? 'wrong' : 'off';
        return (
          <button key={i} type="button" role="radio" aria-checked={picked === i} disabled={picked !== null} className="quiz__option" data-state={state} onClick={() => pick(i)}>
            <span className="label muted">{String.fromCharCode(65 + i)}</span>
            <span className="activity__opt">{o}</span>
            {state === 'right' ? <span className="label canon">✓</span> : state === 'wrong' ? <span className="label seal-text">✗</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/** Ordering by clicking (keyboard- and screen-reader-friendly), as on mobile. */
function Order({ a, onDone }: { a: Extract<Activity, { kind: 'order' }>; onDone: (s: number) => void }) {
  const [seq, setSeq] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const label = (id: string) => a.items.find((x) => x.id === id)!.label;
  const pool = a.items.filter((x) => !seq.includes(x.id));
  return (
    <div className="activity__order">
      <p className="caption secondary">Click the items in the order they happened. Click a placed item to remove it.</p>
      <ol className="order-seq">
        {seq.map((id, i) => {
          const ok = checked ? a.answer[i] === id : undefined;
          return (
            <li key={id}>
              <button type="button" disabled={checked} className="order-seq__item" data-ok={ok === undefined ? undefined : String(ok)} onClick={() => setSeq(seq.filter((x) => x !== id))}
                aria-label={`Position ${i + 1}: ${label(id)}${ok === false ? ', wrong position' : ok ? ', correct' : ''}. Click to remove.`}>
                <span className="label accent-2">{i + 1}</span><span className="body">{label(id)}</span>
              </button>
            </li>
          );
        })}
        {!seq.length ? <li className="caption muted">Your sequence will appear here.</li> : null}
      </ol>
      {pool.map((x) => (
        <button key={x.id} type="button" className="quiz__option" onClick={() => setSeq([...seq, x.id])} aria-label={`Add ${x.label}`}>
          <Icon name="arrow" size={14} /><span className="activity__opt">{x.label}</span>
        </button>
      ))}
      {!checked && seq.length === a.items.length ? <Button onClick={() => { setChecked(true); onDone(scoreActivity(a, seq)); }}>Check the order</Button> : null}
    </div>
  );
}

function Match({ a, onDone }: { a: Extract<Activity, { kind: 'match' }>; onDone: (s: number) => void }) {
  const [left, setLeft] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const usedRight = new Set(Object.values(pairs));
  return (
    <div className="activity__match">
      <p className="caption secondary">Choose a person, then their part. Choose a pair again to undo it.</p>
      <div className="match-cols">
        <div className="match-col">
          {a.left.map((l) => {
            const r = pairs[l.id];
            const ok = checked ? a.pairs[l.id] === r : undefined;
            return (
              <button key={l.id} type="button" disabled={checked} className="quiz__option match-left" aria-pressed={left === l.id}
                data-state={ok === undefined ? undefined : ok ? 'right' : 'wrong'}
                onClick={() => { if (r) { const p = { ...pairs }; delete p[l.id]; setPairs(p); } else setLeft(left === l.id ? null : l.id); }}>
                <span className="activity__opt"><span className="bodyStrong">{l.label}</span>{r ? <span className="small secondary">{a.right.find((x) => x.id === r)!.label}</span> : null}</span>
              </button>
            );
          })}
        </div>
        <div className="match-col">
          <span className="label muted">{left ? 'Their part' : 'Choose a person first'}</span>
          {a.right.filter((x) => !usedRight.has(x.id)).map((x) => (
            <button key={x.id} type="button" className="quiz__option" disabled={!left || checked} onClick={() => { if (left) { setPairs({ ...pairs, [left]: x.id }); setLeft(null); } }}>
              <span className="activity__opt small">{x.label}</span>
            </button>
          ))}
        </div>
      </div>
      {!checked && Object.keys(pairs).length === a.left.length ? <Button onClick={() => { setChecked(true); onDone(scoreActivity(a, pairs)); }}>Check the matches</Button> : null}
    </div>
  );
}

function Explain({ a, onDone }: { a: Extract<Activity, { kind: 'explain' }>; onDone: (s: number) => void }) {
  const [text, setText] = useState('');
  const [shown, setShown] = useState(false);
  const [rated, setRated] = useState(false);
  return (
    <div className="activity__explain">
      <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your answer…" aria-label="Your explanation" readOnly={shown} rows={6} />
      {!shown ? <Button variant="ghost" onClick={() => setShown(true)}>Compare with a model answer</Button> : (
        <>
          <div className="panel">
            <span className="label muted">A good answer covers</span>
            <ul className="lesson__bullets">{a.points.map((p, i) => <li key={i} className="body">{p}</li>)}</ul>
            <p className="small secondary">{a.model}</p>
          </div>
          {!rated ? (
            <div className="rate">
              <span className="label muted">How did your answer compare?</span>
              <div className="rate__row">
                {([['covered', 'Covered it'], ['partly', 'Partly'], ['missed', 'Missed it']] as const).map(([k, l]) => (
                  <button key={k} type="button" className="btn btn--ghost" onClick={() => { setRated(true); onDone(scoreActivity(a, k)); }}>{l}</button>
                ))}
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function Result({ lesson, scores, before, rec }: { lesson: string; scores: { a: Activity; score: number }[]; before: ReturnType<typeof masteryLevel>; rec: ConceptRecord }) {
  const avg = scores.length ? scores.reduce((n, x) => n + x.score, 0) / scores.length : 0;
  const after = masteryLevel(rec);
  const bySkill = new Map<string, number[]>();
  for (const s of scores) bySkill.set(s.a.skill, [...(bySkill.get(s.a.skill) ?? []), s.score]);
  const days = daysUntilDue(rec, rec.lastAt ?? 0);
  const missed = scores.filter((s) => s.score < 0.99);
  return (
    <section className="lesson__step">
      <div className="panel">
        <span className="label muted">Result</span>
        <span className="title">{`${Math.round(avg * 100)}%`}</span>
        <span className="lesson__levels"><LevelBadge level={before} compact /><span className="caption muted">→</span><LevelBadge level={after} /></span>
        <p className="small secondary">
          {days !== undefined ? `Next review of “${lesson}” in ${days} day${days === 1 ? '' : 's'}. ${avg < 0.6 ? 'A lower score brings it back sooner.' : 'Each successful review spaces the next one further out.'}` : ''}
        </p>
      </div>
      {bySkill.size ? (
        <div className="skill-table">
          <span className="label muted">By skill</span>
          {[...bySkill].map(([k, xs]) => (
            <div key={k} className="skill-table__row"><span className="small">{SKILL[k as keyof typeof SKILL]}</span><span className="small secondary">{`${Math.round((xs.reduce((x, y) => x + y, 0) / xs.length) * 100)}%`}</span></div>
          ))}
        </div>
      ) : null}
      {missed.length ? (
        <div className="lesson__bullets">
          <span className="label muted">Worth another look</span>
          <ul>{missed.map((m) => <li key={m.a.id} className="small secondary">{m.a.prompt}</li>)}</ul>
        </div>
      ) : null}
      <div className="row-actions">
        <Button onClick={goBack}>Done</Button>
        <Button variant="ghost" icon="academy" onClick={() => navigate({ name: 'timeline-learn' }, { replace: true })}>Your history</Button>
      </div>
    </section>
  );
}
