import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

import type { JourneyMode } from './engine';

/**
 * Where the reader is in each Chronicle, kept on the device: recently opened
 * Chronicles (for "Continue exploring"), the view mode, and the last
 * milestone opened per character so a Chronicle reopens where it was left.
 */
interface ChronicleState {
  recent: string[];
  mode: JourneyMode;
  lastMilestone: Record<string, string>;
  opened: (characterId: string) => void;
  setMode: (mode: JourneyMode) => void;
  setLastMilestone: (characterId: string, eventId: string) => void;
}

const MAX_RECENT = 8;

export const useChronicle = create<ChronicleState>()(
  persist(
    (set) => ({
      recent: [],
      mode: 'chronological',
      lastMilestone: {},
      opened: (id) => set((s) => (s.recent[0] === id ? s : { recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, MAX_RECENT) })),
      setMode: (mode) => set({ mode }),
      setLastMilestone: (id, eventId) => set((s) => ({ lastMilestone: { ...s.lastMilestone, [id]: eventId } })),
    }),
    {
      name: 'shinobi-chronicle',
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ recent, mode, lastMilestone }) => ({ recent, mode, lastMilestone }),
    },
  ),
);
