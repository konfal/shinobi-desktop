import { useMemo, useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

import { DEFAULT_PROGRESS, type BorutoProgress } from './content/spoilers';
import { forget, forgetAll, readHistory, remember, type PastQuery } from '@/features/search/history';
import { currentReader, onReader } from '@/features/search/reader';

import { recordVisit, recordReading, type Visit } from './progressModel';
import { borutoQueries } from './searchHistory';

/**
 * The reader's progress in the Boruto universe, kept apart from the Naruto
 * store (`shinobi-user`): bookmarks, reading history, completed entries and
 * spoiler settings are per universe, so switching never mixes or loses them.
 * The account itself is shared and untouched.
 */
interface BorutoUserState {
  spoilers: BorutoProgress;
  saved: string[];
  /** Newest first. Each visit keeps the furthest point read. */
  history: Visit[];
  completed: string[];
  /** Chronicle events the reader has marked as explored. Their own choice, never inferred. */
  explored: string[];
  /** Recent searches with the progress each was made under. Read them through `useBorutoQueries`. */
  searchHistory: PastQuery<BorutoProgress>[];
  /**
   * Chapter pages opened (ids like `tbv-12`), newest first. Opening a chapter is
   * not reading it: only the reader's own spoiler progress says what is read.
   */
  chaptersOpened: string[];
  chapterGallery: boolean;
  setChapterGallery: (gallery: boolean) => void;
  chapterBookmarks: string[];
  toggleChapterBookmark: (id: string) => void;
  /** Whether the reader has been shown the spoiler setup once. */
  spoilerSetupSeen: boolean;

  setSpoilers: (patch: Partial<BorutoProgress>) => void;
  toggleSaved: (id: string) => void;
  toggleExplored: (id: string) => void;
  visit: (id: string) => void;
  read: (id: string, fraction: number) => void;
  pushSearch: (q: string) => void;
  removeSearch: (q: string) => void;
  clearSearches: () => void;
  openedChapter: (id: string) => void;
  clearHistory: () => void;
  markSpoilerSetupSeen: () => void;
}

const isProgress = (v: unknown): v is BorutoProgress => {
  const p = v as BorutoProgress | null;
  return !!p && typeof p === 'object' && [p.anime, p.manga, p.tbv].every((n) => typeof n === 'number');
};

export const useBoruto = create<BorutoUserState>()(
  persist(
    (set) => ({
      spoilers: DEFAULT_PROGRESS,
      saved: [],
      history: [],
      completed: [],
      explored: [],
      searchHistory: [],
      chaptersOpened: [],
      chapterGallery: false,
      setChapterGallery: (chapterGallery) => set({ chapterGallery }),
      chapterBookmarks: [],
      toggleChapterBookmark: (id) => set(({ chapterBookmarks: ids }) => ({ chapterBookmarks: ids.includes(id) ? ids.filter(x => x !== id) : [id, ...ids] })),
      spoilerSetupSeen: false,

      setSpoilers: (patch) => set((s) => ({ spoilers: { ...s.spoilers, ...patch } })),
      toggleSaved: (id) => set((s) => ({ saved: s.saved.includes(id) ? s.saved.filter((x) => x !== id) : [id, ...s.saved] })),
      toggleExplored: (id) => set((s) => ({ explored: s.explored.includes(id) ? s.explored.filter((x) => x !== id) : [...s.explored, id] })),
      visit: (id) => set((s) => ({ history: recordVisit(s.history, id, Date.now()) })),
      read: (id, fraction) => set((s) => {
        const { history, completed } = recordReading(s.history, id, fraction);
        if (history === s.history) return s;
        return { history, completed: completed && !s.completed.includes(id) ? [...s.completed, id] : s.completed };
      }),
      pushSearch: (q) => set((s) => {
        const searchHistory = remember(s.searchHistory, q, s.spoilers.protection ? s.spoilers : null, Date.now(), currentReader());
        return searchHistory === s.searchHistory ? s : { searchHistory };
      }),
      removeSearch: (q) => set((s) => ({ searchHistory: forget(s.searchHistory, q, currentReader()) })),
      clearSearches: () => set((s) => ({ searchHistory: forgetAll(s.searchHistory, currentReader()) })),
      openedChapter: (id) => set((s) => (s.chaptersOpened[0] === id ? s : { chaptersOpened: [id, ...s.chaptersOpened.filter((x) => x !== id)].slice(0, 12) })),
      clearHistory: () => set({ history: [] }),
      markSpoilerSetupSeen: () => set({ spoilerSetupSeen: true }),
    }),
    {
      name: 'shinobi-boruto-user',
      version: 2,
      storage: createJSONStorage(() => persistStorage),
      // v2 keeps the progress each search was made under; searches from before have none and stay hidden under protection.
      migrate: (persisted) => {
        const p = (persisted ?? {}) as Record<string, unknown>;
        return { ...p, searchHistory: readHistory(p.searchHistory, p.recentSearches, isProgress), recentSearches: [] } as unknown as BorutoUserState;
      },
      partialize: ({ spoilers, saved, history, completed, explored, searchHistory, chaptersOpened, chapterGallery, chapterBookmarks, spoilerSetupSeen }) => ({ spoilers, saved, history, completed, explored, searchHistory, chaptersOpened, chapterGallery, chapterBookmarks, spoilerSetupSeen }),
    },
  ),
);

/** The searches the current reader may see again, at their current progress. */
export function useBorutoQueries(): string[] {
  const list = useBoruto((s) => s.searchHistory);
  const spoilers = useBoruto((s) => s.spoilers);
  const reader = useSyncExternalStore(onReader, currentReader, currentReader);
  return useMemo(() => borutoQueries(list, spoilers, reader), [list, spoilers, reader]);
}
