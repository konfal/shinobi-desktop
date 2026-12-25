import { useEffect, useState } from 'react';

import { coverImage, getVisibleEntity } from '@/database/repository';
import type { EntityRef } from '@/database/types';
import { counted, roundSummary } from '@/features/academy/availability';
import { CATEGORIES, questionArt } from '@/features/academy/challenges';
import type { QuizCategory } from '@/features/academy/quizSession';
import { useQuizSession } from '@/features/academy/useQuizSession';
import { useUser } from '@/store/user';

import { focusPosition, imageSrc } from '../../platform/images';
import { goBack, Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Button, LinkButton } from '../../ui/Button';
import { EditorialLabel } from '../../ui/Editorial';
import { EmptyState } from '../../ui/States';

const VALID = new Set<string>(['mixed', 'review', ...CATEGORIES.map((c) => c.key)]);

/**
 * A knowledge quiz (mobile QuizScreen): up to ten questions from the shared pool,
 * missed ones first, scored once per question ever. Keys 1–5 pick an answer,
 * Enter moves on.
 */
export function QuizScreen({ category: raw, session: sessionParam, onSession }: { category: string; session?: string; onSession: (id: string) => void }) {
  const category = (VALID.has(raw) ? raw : 'mixed') as QuizCategory;
  const progress = useUser((s) => s.progress);
  const meta = CATEGORIES.find((c) => c.key === category);
  // The quiz lives in the shared session store (src/features/academy), not in this screen. Opening a
  // record replaces this screen, and Back mounts it again: the session id in the URL brings back the same quiz.
  const quiz = useQuizSession(category, sessionParam, onSession, meta?.minRank);
  const { session, question: q, picked, score, gained, mastered, locked, outdated, nextLength } = quiz;
  const art = q ? questionArt(q, !!picked) : null;
  const questions = session?.questions ?? [];
  const index = session?.index ?? 0;
  const finished = !!session?.finished;
  const title = category === 'mixed' ? 'Mixed quiz' : category === 'review' ? 'Review missed' : meta?.title ?? 'Quiz';
  const choose = quiz.choose;
  const next = quiz.next;
  const again = quiz.again;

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
        : !quiz.ready ? null
        : outdated ? <EmptyState kanji="封" title="This quiz is behind your spoiler setting" action={nextLength ? <Button onClick={again}>{`New quiz · ${counted(nextLength, 'question')}`}</Button> : <LinkButton to={{ name: 'academy' }} variant="ghost">Back to Academy</LinkButton>}>You changed what may be shown, and some of its questions go further. What you already answered still counts.</EmptyState>
        : !questions.length ? <EmptyState kanji="無" title="No questions available yet" action={<LinkButton to={{ name: 'academy' }} variant="ghost">Back to Academy</LinkButton>}>Read further, or explore the archive and come back.</EmptyState>
        : finished ? (
          <section className="quiz__done">
            <p className="title">{`${score} / ${questions.length}`}</p>
            <p className="body secondary">{roundSummary(gained, score, questions.length)}</p>
            <div className="row-actions">{nextLength ? <Button onClick={again}>{`Another round · ${counted(nextLength, 'question')}`}</Button> : null}<Button variant="ghost" onClick={goBack}>Back to Academy</Button></div>
          </section>
        ) : q ? (
          <section key={q.key} className="quiz__q">
            <div className="quiz__progress">
              <span className="caption muted">{`Question ${index + 1} of ${questions.length}${mastered.includes(q.key) ? ' · already mastered' : ''}`}</span>
              <span className="meter"><span className="meter__fill" style={{ width: `${((index + (picked ? 1 : 0)) / questions.length) * 100}%` }} /></span>
            </div>
            <div className="quiz__body">
              {art ? <Illustration subject={art.subject} label={art.label} /> : null}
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

/** The question's picture, shown only when `questionArt` allows it. */
function Illustration({ subject, label }: { subject: EntityRef; label?: string }) {
  const progress = useUser((s) => s.progress);
  const image = coverImage(subject, subject.kind === 'character' ? 'portrait' : 'hero', progress);
  const src = image ? imageSrc(image) : undefined;
  const [failed, setFailed] = useState(false);
  if (!image || !src || failed) return null;
  return <img className="quiz__img" src={src} alt={label ?? image.caption ?? ''} style={{ objectPosition: focusPosition(image, 'top') }} onError={() => setFailed(true)} />;
}
