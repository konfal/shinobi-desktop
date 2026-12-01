import { useStore } from 'zustand';

import { persistStorage } from '@/services/storage/persist';
import { useUser } from '@/store/user';

import { createQuizSessionStore, type QuizSessionsState } from './quizSessionStore';

/** The app's quiz sessions, wired to the reader's record in the user store. */
export const quizSessions = createQuizSessionStore({
  storage: persistStorage,
  effects: {
    recordAnswer: (key, correct) => useUser.getState().recordAnswer(key, correct),
    recordQuiz: (r) => useUser.getState().recordQuiz(r),
    knowledge: () => {
      const u = useUser.getState();
      return { mastered: new Set(u.mastered), missed: new Set(u.missed) };
    },
  },
});

export function useQuizSessions<T>(selector: (s: QuizSessionsState) => T): T {
  return useStore(quizSessions, selector);
}
