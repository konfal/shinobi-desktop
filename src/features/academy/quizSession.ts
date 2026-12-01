/**
 * Quiz sessions: the state of one quiz in progress, kept outside the screen.
 *
 * Why this exists: the quiz used to live entirely in the screen's local state,
 * seeded with `Date.now()` when the screen mounted. Anything that mounted the
 * screen again — opening a recommended record on desktop (its router shows
 * one screen at a time), a web reload, Android restoring the app, an error
 * boundary retry — silently drew a brand-new quiz and reset the reader to
 * question 1. A session is now created once, stored, and found again by its
 * id (carried in the quiz's URL) or, failing that, as the unfinished session
 * for that category.
 *
 * Pure and platform-free: the store (quizSessionStore.ts) persists it, the
 * screens render it, and the tests drive it under Node.
 */
import type { QuizRecord } from '../../store/user.ts';

import { drawQuiz, type Category, type Question } from './challenges.ts';

export type QuizCategory = Category | 'mixed' | 'review';

export const QUIZ_LENGTH = 10;

/** An unfinished session older than this is not resumed: a fresh quiz is drawn instead. */
export const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export interface QuizAnswer {
  /** Option id the reader chose. */
  picked: string;
  correct: boolean;
  /** Correct, and the question had never been mastered before — earns Archive points once. */
  newlyMastered: boolean;
}

export interface QuizSession {
  id: string;
  category: QuizCategory;
  /** Seed the questions were drawn with (kept for diagnosis). */
  seed: number;
  /** The questions exactly as drawn, so a restored quiz shows the same wording and option order. */
  questions: Question[];
  /** The question on screen. */
  index: number;
  /** Answers by question key — at most one per question, never changed once given. */
  answers: Record<string, QuizAnswer>;
  finished: boolean;
  /** The result has been added to the reader's history (exactly once). */
  recorded: boolean;
  startedAt: number;
  updatedAt: number;
}

/** A random-enough id; uniqueness only matters among this device's sessions. */
export function newSessionId(now: number, random: () => number = Math.random): string {
  return `q${now.toString(36)}${Math.floor(random() * 0xffffff).toString(36)}`;
}

export function drawSession(args: {
  id: string; category: QuizCategory; seed: number; pool: Question[];
  mastered: ReadonlySet<string>; missed: ReadonlySet<string>; now: number; length?: number;
}): QuizSession {
  const { category, pool, mastered, missed, seed } = args;
  const length = args.length ?? QUIZ_LENGTH;
  const questions = category === 'review'
    ? drawQuiz(pool.filter((q) => missed.has(q.key)), 'any', length, seed, mastered, missed)
    : drawQuiz(pool, category, length, seed, mastered, missed);
  return { id: args.id, category, seed, questions, index: 0, answers: {}, finished: false, recorded: false, startedAt: args.now, updatedAt: args.now };
}

export const currentQuestion = (s: QuizSession): Question | undefined => s.questions[s.index];

/** The answer given to the question on screen, if any. */
export const pickedNow = (s: QuizSession): string | null => {
  const q = currentQuestion(s);
  return q ? s.answers[q.key]?.picked ?? null : null;
};

export const scoreOf = (s: QuizSession) => Object.values(s.answers).filter((a) => a.correct).length;
export const gainedOf = (s: QuizSession) => Object.values(s.answers).filter((a) => a.newlyMastered).length;

/** What answering means for the reader's long-term record (mastered / missed). */
export interface AnswerEffect { key: string; correct: boolean }

/**
 * Records an answer to the question on screen. A second answer to the same
 * question (a double tap, a restored screen) changes nothing and has no effect.
 */
export function answer(s: QuizSession, optionId: string, mastered: ReadonlySet<string>, now: number): { session: QuizSession; effect: AnswerEffect | null } {
  const q = currentQuestion(s);
  if (s.finished || !q || s.answers[q.key] || !q.options.some((o) => o.id === optionId)) return { session: s, effect: null };
  const correct = optionId === q.answer;
  const entry: QuizAnswer = { picked: optionId, correct, newlyMastered: correct && !mastered.has(q.key) };
  return {
    session: { ...s, answers: { ...s.answers, [q.key]: entry }, updatedAt: now },
    effect: { key: q.key, correct },
  };
}

/**
 * Moves to the next question once the current one is answered. After the last
 * question the session finishes and returns its result — once: finishing an
 * already finished session returns no result to record again.
 */
export function advance(s: QuizSession, now: number): { session: QuizSession; completed: QuizRecord | null } {
  const q = currentQuestion(s);
  if (s.finished || !q || !s.answers[q.key]) return { session: s, completed: null };
  if (s.index + 1 < s.questions.length) return { session: { ...s, index: s.index + 1, updatedAt: now }, completed: null };
  const completed: QuizRecord | null = s.recorded ? null : {
    at: new Date(now).toISOString(), category: s.category, correct: scoreOf(s), total: s.questions.length,
  };
  return { session: { ...s, finished: true, recorded: true, updatedAt: now }, completed };
}

/**
 * Whether a stored session may be shown to this reader now: all its questions
 * must still exist in the current pool — a lowered spoiler setting or a
 * content update that withdrew a question invalidates it rather than showing
 * something the reader should not see.
 */
export function stillValid(s: QuizSession, poolKeys: ReadonlySet<string>): boolean {
  return s.questions.length > 0 && s.questions.every((q) => poolKeys.has(q.key));
}

export type Resolution = { action: 'use'; id: string } | { action: 'start' };

/**
 * Which session a quiz screen shows when it mounts.
 *  - The session named in the URL, if it is the stored one: exactly as it was,
 *    finished or not (returning from a record to a finished quiz shows its result).
 *  - Otherwise the unfinished session for this category, if recent and still valid
 *    (navigating away and coming back resumes rather than restarts).
 *  - Otherwise a new one.
 */
export function resolveSession(existing: QuizSession | undefined, opts: { sessionParam?: string | null; poolKeys: ReadonlySet<string>; now: number }): Resolution {
  if (!existing) return { action: 'start' };
  const named = !!opts.sessionParam && opts.sessionParam === existing.id;
  // A finished quiz shows only its score, so it can be shown again whatever the pool now holds.
  if (named && existing.finished) return { action: 'use', id: existing.id };
  if (!stillValid(existing, opts.poolKeys)) return { action: 'start' };
  if (named) return { action: 'use', id: existing.id };
  if (!existing.finished && opts.now - existing.updatedAt <= SESSION_MAX_AGE_MS) return { action: 'use', id: existing.id };
  return { action: 'start' };
}
