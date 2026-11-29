/**
 * Saved investigation progress. Each case keeps its whole working state
 * (case file, wall, hypotheses, chronology, report draft), so a player can
 * leave mid-thought and return to exactly where they were.
 */
import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { persistStorage } from '@/services/storage/persist';

import { getCase } from './cases';
import type { CaseSpec, Difficulty } from './engine/schema';
import { newProgress, type CaseProgress, type Feedback, type Step } from './engine/state';

export interface CaseRecord { caseId: string; difficulty: Difficulty; score: number; grade: string; at: number }

export interface SoundSettings { enabled: boolean; ambience: boolean; volume: number; captions: boolean }

interface IntelState {
  cases: Record<string, CaseProgress>;
  active?: string;
  records: CaseRecord[];
  sound: SoundSettings;
  start: (caseId: string, difficulty: Difficulty) => void;
  abandon: (caseId: string) => void;
  setActive: (caseId: string | undefined) => void;
  /** Applies an engine action and returns its feedback. */
  run: (caseId: string, action: (st: CaseProgress) => Step | CaseProgress) => Feedback[];
  record: (r: CaseRecord) => void;
  setSound: (patch: Partial<SoundSettings>) => void;
}

export const useIntel = create<IntelState>()(
  persist(
    (set, get) => ({
      cases: {},
      active: undefined,
      records: [],
      sound: { enabled: true, ambience: true, volume: 0.6, captions: false },
      start: (caseId, difficulty) => {
        const spec = getCase(caseId);
        if (!spec) return;
        set((s) => ({ cases: { ...s.cases, [caseId]: newProgress(spec, difficulty, Date.now()) }, active: caseId }));
      },
      abandon: (caseId) => set((s) => {
        const cases = { ...s.cases };
        delete cases[caseId];
        return { cases, active: s.active === caseId ? undefined : s.active };
      }),
      setActive: (active) => set({ active }),
      run: (caseId, action) => {
        const st = get().cases[caseId];
        if (!st) return [];
        const out = action(st);
        const step: Step = 'state' in out ? out : { state: out, feedback: [] };
        if (step.state !== st) set((s) => ({ cases: { ...s.cases, [caseId]: step.state } }));
        if (step.feedback.length) pushToasts(step.feedback);
        return step.feedback;
      },
      record: (r) => set((s) => ({ records: [r, ...s.records.filter((x) => !(x.caseId === r.caseId && x.difficulty === r.difficulty && x.at === r.at))].slice(0, 40) })),
      setSound: (patch) => set((s) => ({ sound: { ...s.sound, ...patch } })),
    }),
    {
      name: 'shinobi-intel',
      version: 1,
      storage: createJSONStorage(() => persistStorage),
      partialize: ({ cases, active, records, sound }) => ({ cases, active, records, sound }),
    },
  ),
);

/** The case spec and the player's progress in it. */
export function useCaseProgress(caseId: string): { spec?: CaseSpec; st?: CaseProgress } {
  const st = useIntel((s) => s.cases[caseId]);
  const spec = useMemo(() => getCase(caseId), [caseId]);
  return { spec, st };
}

/* ------------------------------------------------------------------ */
/* Transient feedback (not persisted)                                  */
/* ------------------------------------------------------------------ */

export interface Toast extends Feedback { key: number }

interface ToastState { toasts: Toast[]; dismiss: (key: number) => void }

let seq = 0;
export const useToasts = create<ToastState>()((set) => ({
  toasts: [],
  dismiss: (key) => set((s) => ({ toasts: s.toasts.filter((t) => t.key !== key) })),
}));

/** Shows the important feedback; routine "info" lines are shown inline by screens instead. */
export function pushToasts(fb: Feedback[]) {
  const keep = fb.filter((f) => f.kind !== 'info');
  if (!keep.length) return;
  useToasts.setState((s) => ({ toasts: [...s.toasts, ...keep.map((f) => ({ ...f, key: ++seq }))].slice(-4) }));
}
