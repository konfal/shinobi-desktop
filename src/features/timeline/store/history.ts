import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { EntityRef } from '@/database/types';
import { persistStorage } from '@/services/storage/persist';

import { applySession, newRecord, type ConceptRecord } from '../learning/mastery';
import type { HistoryCategory } from '../engine/history';

/**
 * The reader's history learning: what they opened, read and practised, and
 * when each concept is next due for review. Kept apart from the general user
 * store so it can grow (and be reset) without touching anything else.
 *
 * Explorer filters and scroll positions live here too (not persisted), so
 * returning to the atlas or the explorer lands where the reader left it.
 */
export interface ExplorerState {
  categories: HistoryCategory[];
  entity?: EntityRef;
  query: string;
  majorOnly: boolean;
  collapsed: string[];
}

interface HistoryState {
  records: Record<string, ConceptRecord>;
  /** Ephemeral UI memory (not persisted). */
  explorer: ExplorerState;
  scroll: Record<string, number>;

  seen: (id: string, kind: ConceptRecord['kind']) => void;
  read: (id: string, kind: ConceptRecord['kind']) => void;
  session: (id: string, kind: ConceptRecord['kind'], score: number, scale?: 'major' | 'minor') => ConceptRecord;
  setExplorer: (patch: Partial<ExplorerState>) => void;
  remember: (screen: string, y: number) => void;
  reset: () => void;
}

const initialExplorer: ExplorerState = { categories: [], query: '', majorOnly: false, collapsed: [] };

export const useHistory = create<HistoryState>()(
  persist(
    (set, get) => ({
      records: {},
      explorer: initialExplorer,
      scroll: {},

      seen: (id, kind) => set((s) => (s.records[id] ? s : { records: { ...s.records, [id]: newRecord(id, kind, Date.now()) } })),
      read: (id, kind) => set((s) => {
        const rec = s.records[id] ?? newRecord(id, kind, Date.now());
        return rec.readAt ? s : { records: { ...s.records, [id]: { ...rec, readAt: Date.now() } } };
      }),
      session: (id, kind, score, scale) => {
        const rec = applySession(get().records[id] ?? newRecord(id, kind, Date.now()), score, Date.now(), scale);
        set((s) => ({ records: { ...s.records, [id]: rec } }));
        return rec;
      },
      setExplorer: (patch) => set((s) => ({ explorer: { ...s.explorer, ...patch } })),
      remember: (screen, y) => set((s) => ({ scroll: { ...s.scroll, [screen]: y } })),
      reset: () => set({ records: {} }),
    }),
    {
      name: 'shinobi-history',
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ records }) => ({ records }),
    },
  ),
);
