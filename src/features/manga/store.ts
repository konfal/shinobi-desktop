import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ReaderProgress } from '@/database/types';
import { persistStorage } from '@/services/storage/persist';

import {
  clearSearches, emptyTrail, explore, openArc, pushSearch, rememberPosition, sanitize, toggleBookmark,
  type Bookmark, type MangaTrail,
} from './progress';

/**
 * The reader's Manga Archive trail, persisted on this device through the
 * app's existing storage (SQLite key-value store; localStorage on web).
 * Rules live in progress.ts; this file only wires them to Zustand.
 */
interface MangaStore extends MangaTrail {
  explore: (chapter: number) => void;
  openArc: (arcId: string) => void;
  pushSearch: (query: string, progress: ReaderProgress) => void;
  clearSearches: () => void;
  toggleBookmark: (b: Bookmark) => void;
  rememberPosition: (chapter: number, y: number) => void;
  resetTrail: () => void;
}

const trailOf = (s: MangaStore): MangaTrail => ({
  explored: s.explored, lastChapter: s.lastChapter, recentChapters: s.recentChapters, recentArcs: s.recentArcs,
  recentSearches: s.recentSearches, bookmarks: s.bookmarks, positions: s.positions,
});

export const useMangaTrail = create<MangaStore>()(
  persist(
    (set) => ({
      ...emptyTrail(),
      explore: (chapter) => set((s) => explore(trailOf(s), chapter)),
      openArc: (arcId) => set((s) => openArc(trailOf(s), arcId)),
      pushSearch: (query, progress) => set((s) => pushSearch(trailOf(s), query, progress)),
      clearSearches: () => set((s) => clearSearches(trailOf(s))),
      toggleBookmark: (b) => set((s) => toggleBookmark(trailOf(s), b)),
      rememberPosition: (chapter, y) => set((s) => rememberPosition(trailOf(s), chapter, y)),
      resetTrail: () => set(emptyTrail()),
    }),
    {
      name: 'shinobi-manga',
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      partialize: (s) => trailOf(s),
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
    },
  ),
);

/** The trail as plain data, for selectors that compute a view. */
export const selectTrail = trailOf;
