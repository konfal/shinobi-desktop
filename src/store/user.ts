import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AnimeSeries, EntityRef, NatureKey, ReaderProgress } from '@/database/types';
import {
  applyProgress, chooseMedium, chooseMode, setProtection, START,
  type Medium, type ReadingPlaces, type ReadingPosition,
} from '@/features/spoilers/protection';
import { forget, forgetAll, remember } from '@/features/search/history';
import { putBack, without } from '@/features/saved/model';
import { boundaryOf, type NarutoQuery } from '@/features/search/narutoHistory';
import { persistStorage } from '@/services/storage/persist';

import { completeUser } from './userMigration';

const same = (a: EntityRef, b: EntityRef) => a.kind === b.kind && a.id === b.id;
const key = (r: EntityRef) => `${r.kind}:${r.id}`;

/**
 * The reader's own fictional shinobi identity. Purely for fun: nothing here
 * says anything about the reader as a person.
 */
export interface ShinobiIdentity {
  name?: string;
  village?: string;
  /** A fictional affiliation the reader chose, not a claim of descent. */
  clan?: string;
  nature?: NatureKey;
  specialization?: Specialization;
  /** Key of an unlocked title (rank or achievement). */
  title?: string;
}

export const SPECIALIZATIONS = ['ninjutsu', 'genjutsu', 'taijutsu', 'medical', 'sensory', 'sealing', 'puppetry', 'intelligence'] as const;
export type Specialization = (typeof SPECIALIZATIONS)[number];

export interface QuizRecord { at: string; category: string; correct: number; total: number }

interface UserState {
  /** Spoiler protection, as the spoiler engine reads it ('full' = off). Defaults to the very start of the story. */
  progress: ReaderProgress;
  /**
   * Where the reader actually is in the story. Kept while protection is off, so
   * turning it back on restores it. Never advanced by turning protection off.
   */
  position: ReadingPosition;
  /** One place per medium the reader has set: following one never costs them another. */
  places: ReadingPlaces;
  /** The anime series followed last. */
  series: AnimeSeries;
  recent: EntityRef[];
  saved: EntityRef[];
  /** Recent searches with the boundary each was made under. Read them through `narutoQueries`, never directly. */
  searchHistory: NarutoQuery[];
  /** Every entity the user has opened — feeds Academy progression. */
  discovered: string[];
  /** Hero environment the user last chose. */
  heroIndex: number;
  identity: ShinobiIdentity;
  /** Question keys answered correctly at least once (each counts once). */
  mastered: string[];
  /** Question keys answered wrongly and not yet mastered — offered again first. */
  missed: string[];
  /** Recent quiz results, newest first. */
  quizzes: QuizRecord[];
  /** Village-scale 3D regions entered. */
  regions: string[];

  setProgress: (p: ReaderProgress) => void;
  /** Turn Naruto spoiler protection on (at the saved position) or off. */
  setProtection: (on: boolean) => void;
  /** The Manga / Anime / Off switch. */
  chooseSpoilerMode: (mode: ReaderProgress['mode']) => void;
  /** Follow the manga, Naruto or Shippuden, from the place saved for it. */
  chooseMedium: (medium: Medium) => void;
  visit: (r: EntityRef) => void;
  toggleSaved: (r: EntityRef) => void;
  /** Removes several bookmarks at once. The Journal is never touched. */
  removeSaved: (refs: EntityRef[]) => void;
  /** Takes a removal back; `before` is the list it was made on. */
  restoreSaved: (before: readonly EntityRef[], removed: EntityRef[]) => void;
  isSaved: (r: EntityRef) => boolean;
  pushSearch: (q: string) => void;
  removeSearch: (q: string) => void;
  /** All of this universe's searches on this device, hidden ones included. */
  clearSearches: () => void;
  setHeroIndex: (i: number) => void;
  setIdentity: (patch: Partial<ShinobiIdentity>) => void;
  recordAnswer: (key: string, correct: boolean) => void;
  recordQuiz: (r: QuizRecord) => void;
  enterRegion: (id: string) => void;
}

export const useUser = create<UserState>()(
  persist(
    (set, get) => ({
      progress: START,
      position: START,
      places: {},
      series: 'naruto',
      recent: [],
      saved: [],
      searchHistory: [],
      discovered: [],
      heroIndex: 0,
      identity: {},
      mastered: [],
      missed: [],
      quizzes: [],
      regions: [],

      setProgress: (progress) => set((s) => applyProgress(s, progress)),
      setProtection: (on) => set((s) => setProtection(s, on)),
      chooseSpoilerMode: (mode) => set((s) => chooseMode(s, mode)),
      chooseMedium: (medium) => set((s) => chooseMedium(s, medium)),
      visit: (r) =>
        set((s) => ({
          recent: [r, ...s.recent.filter((x) => !same(x, r))].slice(0, 12),
          discovered: s.discovered.includes(key(r)) ? s.discovered : [...s.discovered, key(r)],
        })),
      toggleSaved: (r) =>
        set((s) => ({ saved: s.saved.some((x) => same(x, r)) ? s.saved.filter((x) => !same(x, r)) : [r, ...s.saved] })),
      removeSaved: (refs) => set((s) => ({ saved: without(s.saved, refs) })),
      restoreSaved: (before, removed) => set((s) => ({ saved: putBack(s.saved, before, removed) })),
      isSaved: (r) => get().saved.some((x) => same(x, r)),
      pushSearch: (q) => set((s) => {
        const searchHistory = remember(s.searchHistory, q, boundaryOf(s.progress), Date.now());
        return searchHistory === s.searchHistory ? s : { searchHistory };
      }),
      removeSearch: (q) => set((s) => ({ searchHistory: forget(s.searchHistory, q) })),
      clearSearches: () => set((s) => ({ searchHistory: forgetAll(s.searchHistory) })),
      setHeroIndex: (heroIndex) => set({ heroIndex }),
      setIdentity: (patch) => set((s) => ({ identity: { ...s.identity, ...patch } })),
      recordAnswer: (key, correct) =>
        set((s) => (correct
          ? { mastered: s.mastered.includes(key) ? s.mastered : [...s.mastered, key], missed: s.missed.filter((k) => k !== key) }
          : { missed: s.mastered.includes(key) || s.missed.includes(key) ? s.missed : [...s.missed, key] })),
      recordQuiz: (r) => set((s) => ({ quizzes: [r, ...s.quizzes].slice(0, 30) })),
      enterRegion: (id) => set((s) => (s.regions.includes(id) ? s : { regions: [...s.regions, id] })),
    }),
    {
      name: 'shinobi-user',
      version: 4,
      storage: createJSONStorage(() => persistStorage),
      // v1 → v2 adds identity and challenge progress; v3 keeps the reading position apart
      // from the protection switch (from the stored setting when it was not 'Off'); v4 gives each medium its own place and each search the boundary it was made under. Existing data is kept.
      migrate: (persisted) => {
        const p = (persisted ?? {}) as Partial<UserState>;
        return { identity: {}, mastered: [], missed: [], quizzes: [], regions: [], ...completeUser(p) } as unknown as UserState;
      },
      partialize: ({ progress, position, places, series, recent, saved, searchHistory, discovered, heroIndex, identity, mastered, missed, quizzes, regions }) => ({
        progress, position, places, series, recent, saved, searchHistory, discovered, heroIndex, identity, mastered, missed, quizzes, regions,
      }),
    },
  ),
);

/** Resolves once the stored reader settings have been read, so nothing gated on them flashes at launch. */
export function userReady(): Promise<void> {
  if (useUser.persist.hasHydrated()) return Promise.resolve();
  return new Promise((resolve) => {
    const stop = useUser.persist.onFinishHydration(() => { stop(); resolve(); });
  });
}
