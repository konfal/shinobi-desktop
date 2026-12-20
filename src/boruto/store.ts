import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

import { DEFAULT_PROGRESS, type BorutoProgress } from './content/spoilers';
import { recordVisit, recordReading, type Visit } from './progressModel';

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
  recentSearches: string[];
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
  openedChapter: (id: string) => void;
  clearHistory: () => void;
  markSpoilerSetupSeen: () => void;
}

export const useBoruto = create<BorutoUserState>()(
  persist(
    (set) => ({
      spoilers: DEFAULT_PROGRESS,
      saved: [],
      history: [],
      completed: [],
      explored: [],
      recentSearches: [],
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
        const v = q.trim();
        if (v.length < 2) return s;
        return { recentSearches: [v, ...s.recentSearches.filter((x) => x.toLowerCase() !== v.toLowerCase())].slice(0, 8) };
      }),
      openedChapter: (id) => set((s) => (s.chaptersOpened[0] === id ? s : { chaptersOpened: [id, ...s.chaptersOpened.filter((x) => x !== id)].slice(0, 12) })),
      clearHistory: () => set({ history: [] }),
      markSpoilerSetupSeen: () => set({ spoilerSetupSeen: true }),
    }),
    {
      name: 'shinobi-boruto-user',
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ spoilers, saved, history, completed, explored, recentSearches, chaptersOpened, chapterGallery, chapterBookmarks, spoilerSetupSeen }) => ({ spoilers, saved, history, completed, explored, recentSearches, chaptersOpened, chapterGallery, chapterBookmarks, spoilerSetupSeen }),
    },
  ),
);
