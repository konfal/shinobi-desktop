import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

import { MAX_SELECTED } from './palette';

/** Who Character Appearances starts with, before the reader picks anyone (filtered by spoiler setting). */
export const DEFAULT_SELECTION = ['naruto', 'sasuke', 'sakura', 'kakashi'] as const;

interface AppearancesState {
  /** The reader's comparison, in the order they added it. `null` until they change it: the defaults apply. */
  selected: string[] | null;
  /** Adds a character (no duplicates). When full, the newest replaces the last one. */
  add: (id: string, current: readonly string[]) => void;
  remove: (id: string, current: readonly string[]) => void;
  toggle: (id: string, current: readonly string[]) => void;
  clear: () => void;
  /** Throws away the current comparison and starts a new one with only this character. */
  startWith: (id: string) => void;
}

const added = (list: readonly string[], id: string) => {
  if (list.includes(id)) return [...list];
  return list.length >= MAX_SELECTED ? [...list.slice(0, MAX_SELECTED - 1), id] : [...list, id];
};

/**
 * The comparison the reader is building. Actions take the selection the
 * screen is showing (defaults included), so the first change keeps what the
 * reader saw instead of starting from nothing.
 */
export const useAppearances = create<AppearancesState>()(
  persist(
    (set) => ({
      selected: null,
      add: (id, current) => set({ selected: added(current, id) }),
      remove: (id, current) => set({ selected: current.filter((x) => x !== id) }),
      // The picker never swaps anyone out silently: when the comparison is full, adding does nothing.
      toggle: (id, current) => set({
        selected: current.includes(id) ? current.filter((x) => x !== id) : current.length >= MAX_SELECTED ? [...current] : [...current, id],
      }),
      clear: () => set({ selected: [] }),
      startWith: (id) => set({ selected: [id] }),
    }),
    {
      name: 'shinobi-appearances',
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ selected }) => ({ selected }),
    },
  ),
);
