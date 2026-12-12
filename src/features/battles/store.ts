import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

/**
 * What the reader has opened in Battle Intelligence, kept on the device.
 *
 * Only genuine interaction is recorded: which battles were opened, when, and
 * the section last open in each. There is no "progress" or "completed" — a
 * battle that was opened has only been opened.
 */
export type BattleSection = 'overview' | 'progression' | 'tactics' | 'abilities' | 'impact' | 'sources' | 'related';

export interface Opened { id: string; at: string; section: BattleSection }

interface BattleHistoryState {
  opened: Opened[];
  open: (id: string) => void;
  setSection: (id: string, section: BattleSection) => void;
}

const MAX = 10;

export const useBattleHistory = create<BattleHistoryState>()(
  persist(
    (set) => ({
      opened: [],
      open: (id) => set((s) => {
        const prev = s.opened.find((o) => o.id === id);
        return { opened: [{ id, at: new Date().toISOString(), section: prev?.section ?? 'overview' }, ...s.opened.filter((o) => o.id !== id)].slice(0, MAX) };
      }),
      setSection: (id, section) => set((s) => (s.opened.some((o) => o.id === id && o.section === section)
        ? s
        : { opened: s.opened.map((o) => (o.id === id ? { ...o, section } : o)) })),
    }),
    {
      name: 'shinobi-battles',
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ opened }) => ({ opened }),
    },
  ),
);
