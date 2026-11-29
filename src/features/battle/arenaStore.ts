import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';
import type { Nature } from '@/simulations/elements/matchups';

export type Side = 'left' | 'right';

interface ArenaState {
  left?: string;
  right?: string;
  natureLeft?: Nature;
  natureRight?: Nature;
  choose: (side: Side, characterId: string) => void;
  setNature: (side: Side, nature: Nature) => void;
  swap: () => void;
}

export const useArena = create<ArenaState>()(
  persist(
    (set) => ({
      choose: (side, id) =>
        set(side === 'left' ? { left: id, natureLeft: undefined } : { right: id, natureRight: undefined }),
      setNature: (side, nature) => set(side === 'left' ? { natureLeft: nature } : { natureRight: nature }),
      swap: () => set((s) => ({ left: s.right, right: s.left, natureLeft: s.natureRight, natureRight: s.natureLeft })),
    }),
    {
      name: 'shinobi-arena',
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ left, right, natureLeft, natureRight }) => ({ left, right, natureLeft, natureRight }),
    },
  ),
);
