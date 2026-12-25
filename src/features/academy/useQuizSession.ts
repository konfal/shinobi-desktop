import { useCallback, useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore } from 'react';

import { useUser } from '@/store/user';

import { eligibleQuestions, QUIZ_LENGTH } from './availability';
import { currentQuestion, gainedOf, pickedNow, scoreOf, stillValid, type QuizCategory } from './quizSession';
import { quizSessions, useQuizSessions } from './quizSessionStoreApp';
import { useAcademy } from './useAcademy';

const subscribeUserHydration = (onChange: () => void) => useUser.persist.onFinishHydration(onChange);
const userHydrated = () => useUser.persist.hasHydrated();

let mounts = 0;

/**
 * The quiz a screen shows, kept in the quiz session store instead of the
 * screen. On mount the screen asks for the session named in its URL (or the
 * unfinished one for its category) and a new quiz is drawn only when there is
 * none; `onSession` reports the id so the screen can keep it in its URL.
 *
 * A category that needs a higher Archive rank (`minRank`) stays locked: nothing is drawn then.
 */
export function useQuizSession(category: QuizCategory, sessionParam: string | undefined, onSession: (id: string) => void, minRank?: number) {
  const { pool, mastered, missed, rank } = useAcademy();
  const locked = minRank !== undefined && rank.index < minRank;
  const storeReady = useQuizSessions((s) => s.hydrated);
  const userReady = useSyncExternalStore(subscribeUserHydration, userHydrated, userHydrated);
  const ready = storeReady && userReady;
  // One token per mounted screen: the store remembers which screen opened each category.
  const [owner] = useState(() => `m${++mounts}`);
  const report = useEffectEvent((id: string) => onSession(id));

  // Resolved once per mount (and again only if the category changes): later store, pool or URL
  // updates never redraw the quiz under the reader.
  const open = useEffectEvent(() => {
    const s = quizSessions.getState().open(category, pool, sessionParam, owner);
    if (s && s.id !== sessionParam) report(s.id);
  });
  useEffect(() => {
    if (ready && !locked) open();
  }, [ready, locked, category]);
  useEffect(() => () => quizSessions.getState().release(owner), [owner]);

  const opened = useQuizSessions((s) => s.opened[owner] === category);
  const session = useQuizSessions((s) => (s.opened[owner] === category ? s.sessions[category] : undefined));

  // Protection was tightened (or a record withdrawn) with this quiz open: its questions may no longer be shown.
  const poolKeys = useMemo(() => new Set(pool.map((q) => q.key)), [pool]);
  const outdated = !!session && !session.finished && !stillValid(session, poolKeys);
  // How many questions another round would ask, right now.
  const nextLength = useMemo(() => Math.min(QUIZ_LENGTH, eligibleQuestions(pool, category, new Set(missed)).length), [pool, category, missed]);

  const choose = useCallback((optionId: string) => { if (session) quizSessions.getState().choose(category, session.id, optionId); }, [category, session]);
  const next = useCallback(() => { if (session) quizSessions.getState().next(category, session.id); }, [category, session]);
  const again = useCallback(() => {
    const s = quizSessions.getState().restart(category, pool, owner);
    if (s) onSession(s.id);
  }, [category, pool, owner, onSession]);

  return {
    /** The session has been resolved (or the category is locked): safe to render. */
    ready: locked || opened,
    session,
    question: session && !outdated ? currentQuestion(session) : undefined,
    outdated,
    nextLength,
    picked: session ? pickedNow(session) : null,
    score: session ? scoreOf(session) : 0,
    gained: session ? gainedOf(session) : 0,
    mastered,
    locked,
    choose,
    next,
    again,
  };
}
