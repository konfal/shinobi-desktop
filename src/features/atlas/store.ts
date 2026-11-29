import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

import type { AtlasCategory } from './types';

/**
 * The reader's atlas preferences: which kinds of place are shown. Kept
 * across sessions; "reset view" never touches them.
 */
interface AtlasPrefs {
  hidden: AtlasCategory[];
  toggle: (c: AtlasCategory) => void;
  showAll: () => void;
}

export const useAtlasPrefs = create<AtlasPrefs>()(
  persist(
    (set) => ({
      hidden: [],
      toggle: (c) => set((s) => ({ hidden: s.hidden.includes(c) ? s.hidden.filter((x) => x !== c) : [...s.hidden, c] })),
      showAll: () => set({ hidden: [] }),
    }),
    { name: 'shinobi-atlas-prefs', version: 1, storage: createJSONStorage(() => persistStorage), partialize: ({ hidden }) => ({ hidden }) },
  ),
);
