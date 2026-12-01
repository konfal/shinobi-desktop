/**
 * Where quiz sessions live while the reader is away from the quiz screen.
 *
 * One session per category (the mixed quiz, each category, "review missed"),
 * persisted so a quiz also survives the app being closed by the system.
 * Writes happen only when the quiz itself changes — an answer, the next
 * question, a new round — never for scrolling or re-renders.
 *
 * The long-term effects of a quiz (questions mastered or missed, the result
 * in the reader's history) are applied here, in the same step as the session
 * change, so they happen exactly once per answer and once per finished quiz
 * whatever the screen does.
 *
 * Built by a factory so tests can give it memory storage and observe the
 * effects; the app's instance is in quizSessionStoreApp.ts.
 */
import { createStore, type StoreApi } from 'zustand/vanilla';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import type { QuizRecord } from '../../store/user.ts';

import type { Question } from './challenges.ts';
import {
  advance, answer, drawSession, newSessionId, resolveSession, type QuizCategory, type QuizSession,
} from './quizSession.ts';

export interface QuizEffects {
  recordAnswer: (key: string, correct: boolean) => void;
  recordQuiz: (r: QuizRecord) => void;
  /** The reader's mastered / missed questions right now. */
  knowledge: () => { mastered: ReadonlySet<string>; missed: ReadonlySet<string> };
}

export interface QuizSessionsState {
  sessions: Partial<Record<QuizCategory, QuizSession>>;
  /**
   * Mounted quiz screens (a token per mount) and the category each has opened;
   * not persisted. A screen shows its category's session only once it has
   * opened it, so it never flashes a session it is about to replace.
   */
  opened: Record<string, QuizCategory>;
  hydrated: boolean;
  /**
   * The session a quiz screen should show on mount: the stored one when it
   * may be resumed (see resolveSession), else a newly drawn one. Returns null
   * when no question is available.
   */
  open: (category: QuizCategory, pool: Question[], sessionParam?: string | null, owner?: string) => QuizSession | null;
  /** Discards any session for the category and draws a new one ("Another round", "Start over"). */
  restart: (category: QuizCategory, pool: Question[], owner?: string) => QuizSession | null;
  /** A quiz screen unmounted. */
  release: (owner: string) => void;
  choose: (category: QuizCategory, sessionId: string, optionId: string) => void;
  next: (category: QuizCategory, sessionId: string) => void;
}

export function createQuizSessionStore(opts: {
  storage: StateStorage;
  effects: QuizEffects;
  now?: () => number;
  random?: () => number;
  name?: string;
}): StoreApi<QuizSessionsState> {
  const now = opts.now ?? Date.now;
  const random = opts.random ?? Math.random;
  // Set by the store creator below, before any hydration can finish.
  let markHydrated: () => void = () => {};

  const store = createStore<QuizSessionsState>()(
    persist(
      (set, get) => {
        markHydrated = () => set({ hydrated: true });
        const draw = (category: QuizCategory, pool: Question[], owner?: string): QuizSession | null => {
          const t = now();
          const { mastered, missed } = opts.effects.knowledge();
          const session = drawSession({
            id: newSessionId(t, random), category, seed: Math.floor(random() * 1_000_000), pool, mastered, missed, now: t,
          });
          const sessions = { ...get().sessions };
          if (session.questions.length) sessions[category] = session;
          else delete sessions[category];
          set((s) => ({ sessions, opened: owner ? { ...s.opened, [owner]: category } : s.opened }));
          return session.questions.length ? session : null;
        };
        const update = (category: QuizCategory, sessionId: string, fn: (s: QuizSession) => QuizSession) => {
          const cur = get().sessions[category];
          if (!cur || cur.id !== sessionId) return; // a stale screen must never touch a newer session
          const nextSession = fn(cur);
          if (nextSession !== cur) set((s) => ({ sessions: { ...s.sessions, [category]: nextSession } }));
        };

        return {
          sessions: {},
          opened: {},
          hydrated: false,
          open: (category, pool, sessionParam, owner) => {
            const existing = get().sessions[category];
            const r = resolveSession(existing, { sessionParam, poolKeys: new Set(pool.map((q) => q.key)), now: now() });
            if (r.action === 'start') return draw(category, pool, owner);
            if (owner) set((s) => ({ opened: { ...s.opened, [owner]: category } }));
            return existing!;
          },
          restart: (category, pool, owner) => draw(category, pool, owner),
          release: (owner) => set((s) => {
            if (!(owner in s.opened)) return s;
            const opened = { ...s.opened };
            delete opened[owner];
            return { opened };
          }),
          choose: (category, sessionId, optionId) => update(category, sessionId, (s) => {
            const r = answer(s, optionId, opts.effects.knowledge().mastered, now());
            if (r.effect) opts.effects.recordAnswer(r.effect.key, r.effect.correct);
            return r.session;
          }),
          next: (category, sessionId) => update(category, sessionId, (s) => {
            const r = advance(s, now());
            if (r.completed) opts.effects.recordQuiz(r.completed);
            return r.session;
          }),
        };
      },
      {
        name: opts.name ?? 'shinobi-quiz',
        version: 1,
        storage: createJSONStorage(() => opts.storage),
        partialize: ({ sessions }) => ({ sessions }),
        onRehydrateStorage: () => () => markHydrated(),
      },
    ),
  );
  // Storage that loads synchronously (web, memory) may finish before the callback above is wired.
  if (store.persist.hasHydrated()) store.setState({ hydrated: true });
  return store;
}
