import { useEffect, useMemo, useState } from 'react';

import { coverImage, getVisibleEntity } from '@/database/repository';
import type { EntityRef } from '@/database/types';
import { CATEGORIES, drawQuiz, type Category, type Question } from '@/features/academy/challenges';
import { useAcademy } from '@/features/academy/useAcademy';
import { useUser } from '@/store/user';

import { focusPosition, imageSrc } from '../../platform/images';
import { goBack, Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Button, LinkButton } from '../../ui/Button';
import { EditorialLabel } from '../../ui/Editorial';
import { EmptyState } from '../../ui/States';

const LENGTH = 10;
const VALID = new Set<string>(['mixed', 'review', ...CATEGORIES.map((c) => c.key)]);

/**
 * A knowledge quiz (mobile QuizScreen): ten questions from the shared pool,
 * missed ones first, scored once per question ever. Keys 1–5 pick an answer,
 * Enter moves on.
 */
export function QuizScreen({ category: raw }: { category: string }) {
  const category = (VALID.has(raw) ? raw : 'mixed') as Category | 'mixed' | 'review';
  const progress = useUser((s) => s.progress);
  const recordAnswer = useUser((s) => s.recordAnswer);
  const recordQuiz = useUser((s) => s.recordQuiz);
  const { pool, mastered, missed, rank } = useAcademy();
  const [round, setRound] = useState(() => Date.now() % 1_000_000);
  const questions = useMemo<Question[]>(() => {
    const m = new Set(mastered);
    const x = new Set(missed);
    if (category === 'review') return drawQuiz(pool.filter((q) => x.has(q.key)), 'any', LENGTH, round, m, x);
    return drawQuiz(pool, category, LENGTH, round, m, x);
  }, [round, category]); // eslint-disable-line react-hooks/exhaustive-deps
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [gained, setGained] = useState(0);
  const [finished, setFinished] = useState(false);
  const meta = CATEGORIES.find((c) => c.key === category);
  const title = category === 'mixed' ? 'Mixed quiz' : category === 'review' ? 'Review missed' : meta?.title ?? 'Quiz';
  const locked = meta?.minRank !== undefined && rank.index < meta.minRank;
  const q = questions[index];

  const choose = (id: string) => {
    if (picked || !q) return;
    const correct = id === q.answer;
    setPicked(id);
    if (correct) { setScore((s) => s + 1); if (!mastered.includes(q.key)) setGained((g) => g + 1); }
    recordAnswer(q.key, correct);
  };
  const next = () => {
    if (index + 1 < questions.length) { setIndex(index + 1); setPicked(null); return; }
    recordQuiz({ at: new Date().toISOString(), category, correct: score, total: questions.length });
    setFinished(true);
  };
  const again = () => { setRound((r) => r + 1); setIndex(0); setPicked(null); setScore(0); setGained(0); setFinished(false); };

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (finished || !q || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!picked && /^[1-9]$/.test(e.key)) { const o = q.options[Number(e.key) - 1]; if (o) { e.preventDefault(); choose(o.id); } }
      else if (picked && e.key === 'Enter') { e.preventDefault(); next(); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  return (
    <div className="page page--narrow quiz">
      <EditorialLabel>{`Academy · ${title}`}</EditorialLabel>
      {locked ? <EmptyState kanji="鍵" title="The advanced lore examination opens at Chunin rank" action={<LinkButton to={{ name: 'academy' }} variant="ghost">Back to Academy</LinkButton>} />
        : !questions.length ? <EmptyState kanji="無" title="No questions available yet" action={<LinkButton to={{ name: 'academy' }} variant="ghost">Back to Academy</LinkButton>}>Read further, or explore the archive and come back.</EmptyState>
        : finished ? (
          <section className="quiz__done">
            <p className="title">{`${score} / ${questions.length}`}</p>
            <p className="body secondary">{gained ? `${gained} new question${gained > 1 ? 's' : ''} mastered · +${gained * 2} points.` : 'No new questions mastered this round — repeats never count twice.'}</p>
            {score < questions.length ? <p className="small muted">Missed questions wait for you under “Review missed”.</p> : null}
            <div className="row-actions"><Button onClick={again}>Another round</Button><Button variant="ghost" onClick={goBack}>Back to Academy</Button></div>
          </section>
        ) : q ? (
          <section key={q.key} className="quiz__q">
            <div className="quiz__progress">
              <span className="caption muted">{`Question ${index + 1} of ${questions.length}${mastered.includes(q.key) ? ' · already mastered' : ''}`}</span>
              <span className="meter"><span className="meter__fill" style={{ width: `${((index + (picked ? 1 : 0)) / questions.length) * 100}%` }} /></span>
            </div>
            <div className="quiz__body">
              {q.subject ? <Illustration subject={q.subject} /> : null}
              <div className="quiz__main">
                <h1 className="heading">{q.prompt}</h1>
                <div className="quiz__options" role="radiogroup" aria-label="Answers">
                  {q.options.map((o, i) => {
                    const state = !picked ? undefined : o.id === q.answer ? 'right' : o.id === picked ? 'wrong' : 'off';
                    return (
                      <button key={o.id} type="button" role="radio" aria-checked={o.id === picked} disabled={!!picked} data-state={state} className="quiz__option" onClick={() => choose(o.id)}>
                        <kbd>{i + 1}</kbd><span>{o.label}</span>
                      </button>
                    );
                  })}
                </div>
                {picked ? (
                  <div className="quiz__feedback" aria-live="polite">
                    <p className="bodyStrong" data-ok={picked === q.answer || undefined}>{picked === q.answer ? 'Correct' : 'Not quite'}</p>
                    <p className="small secondary">{q.explain}</p>
                    <div className="chips">
                      {q.links.map((l) => { const e = getVisibleEntity(l, progress); return e ? <Link key={`${l.kind}:${l.id}`} to={recordRoute(l)} className="entity-chip">{e.name}</Link> : null; })}
                    </div>
                    <Button onClick={next} iconAfter="arrow">{index + 1 < questions.length ? 'Next question' : 'See results'}</Button>
                  </div>
                ) : <p className="caption muted">Press 1–{q.options.length} to answer.</p>}
              </div>
            </div>
          </section>
        ) : null}
    </div>
  );
}

/** A picture of the question's subject that does not give the answer away (shared `subject`). */
function Illustration({ subject }: { subject: EntityRef }) {
  const progress = useUser((s) => s.progress);
  const image = coverImage(subject, subject.kind === 'character' ? 'portrait' : 'hero', progress);
  const src = image ? imageSrc(image) : undefined;
  const [failed, setFailed] = useState(false);
  if (!image || !src || failed) return null;
  return <img className="quiz__img" src={src} alt={image.caption ?? ''} style={{ objectPosition: focusPosition(image, 'top') }} onError={() => setFailed(true)} />;
}
