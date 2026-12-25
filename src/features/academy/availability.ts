/**
 * What the Academy can truthfully promise: whether a quiz is open, how long
 * it will be, and why it is not. The session draws its questions through the
 * same `eligibleQuestions`, so the number promised is the number asked.
 * Pure; used by both apps and the tests.
 */
import { CATEGORIES, type Question } from './challenges.ts';
import type { QuizCategory, QuizSession } from './quizSession.ts';
import { ranks } from './ranks.ts';

export const QUIZ_LENGTH = 10;

export const counted = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function eligibleQuestions(pool: readonly Question[], category: QuizCategory, missed: ReadonlySet<string>): Question[] {
  if (category === 'review') return pool.filter((q) => missed.has(q.key));
  return pool.filter((q) => (category === 'mixed' ? q.category !== 'lore' : q.category === category));
}

export const quizTitle = (category: QuizCategory) =>
  category === 'mixed' ? 'Mixed quiz' : category === 'review' ? 'Review missed' : CATEGORIES.find((c) => c.key === category)?.title ?? 'Quiz';

/** A quiz's subject in a few words: what a row says beside its availability. */
export const quizAbout = (category: QuizCategory) =>
  category === 'mixed' ? 'A little of everything you have read about.' : category === 'review' ? 'Questions you got wrong, once more.' : CATEGORIES.find((c) => c.key === category)?.blurb ?? '';

export type QuizAvailability =
  | { state: 'open'; eligible: number; length: number; mastered: number; label: string }
  /** Earned with Archive points. */
  | { state: 'rank'; label: string }
  /** Nothing to ask yet at this place in the story. */
  | { state: 'story'; label: string }
  /** Nothing missed: only ever for the review quiz. */
  | { state: 'clear'; label: string };

export function quizAvailability(category: QuizCategory, args: {
  pool: readonly Question[]; mastered: ReadonlySet<string>; missed: ReadonlySet<string>; points: number; rankIndex: number;
}): QuizAvailability {
  const minRank = CATEGORIES.find((c) => c.key === category)?.minRank;
  if (minRank !== undefined && args.rankIndex < minRank) {
    const r = ranks[minRank]!;
    return { state: 'rank', label: `Opens at Archive rank ${r.title}: ${counted(Math.max(1, r.min - args.points), 'more point')} to go.` };
  }
  const eligible = eligibleQuestions(args.pool, category, args.missed);
  if (!eligible.length) {
    return category === 'review'
      ? { state: 'clear', label: 'Nothing to review. Questions you miss wait here.' }
      : { state: 'story', label: 'Opens as you read further.' };
  }
  const length = Math.min(QUIZ_LENGTH, eligible.length);
  const mastered = eligible.filter((q) => args.mastered.has(q.key)).length;
  return {
    state: 'open', eligible: eligible.length, length, mastered,
    label: `${counted(length, 'question')}${category === 'review' ? '' : mastered === eligible.length ? ' · all mastered' : mastered ? ` · ${mastered} of ${eligible.length} mastered` : ''}`,
  };
}

/** The one thing to do next: finish what was started, then go over what was missed, then something new. */
export type NextActivity =
  | { kind: 'resume'; category: QuizCategory; sessionId: string; at: number; of: number }
  | { kind: 'quiz'; category: QuizCategory; length: number }
  | { kind: 'read' };

export function nextQuiz(args: {
  sessions: Partial<Record<QuizCategory, QuizSession>>; pool: readonly Question[];
  mastered: ReadonlySet<string>; missed: ReadonlySet<string>; points: number; rankIndex: number;
}): NextActivity {
  const keys = new Set(args.pool.map((q) => q.key));
  const started = Object.values(args.sessions)
    .filter((s): s is QuizSession => !!s && !s.finished && Object.keys(s.answers).length > 0 && s.questions.every((q) => keys.has(q.key)))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  if (started) return { kind: 'resume', category: started.category, sessionId: started.id, at: started.index + 1, of: started.questions.length };
  const order: QuizCategory[] = ['review', 'mixed', ...CATEGORIES.map((c) => c.key)];
  const open = order.map((category) => ({ category, a: quizAvailability(category, args) }))
    .filter((x): x is { category: QuizCategory; a: Extract<QuizAvailability, { state: 'open' }> } => x.a.state === 'open');
  const pick = open.find((x) => x.category === 'review') ?? open.find((x) => x.a.mastered < x.a.eligible) ?? open[0];
  return pick ? { kind: 'quiz', category: pick.category, length: pick.a.length } : { kind: 'read' };
}

/** How a finished round reads. */
export function roundSummary(gained: number, score: number, total: number): string {
  const learned = gained ? `${counted(gained, 'new question')} mastered, ${counted(gained * 2, 'point')} earned.` : 'No new questions mastered this time. A question earns points once.';
  return score < total ? `${learned} ${total - score === 1 ? 'The one you missed waits' : `The ${total - score} you missed wait`} in Review missed.` : learned;
}
