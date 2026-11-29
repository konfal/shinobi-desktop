import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { onBenchmark, type BenchmarkResult } from '@/features/atlas/perf';
import { persistStorage } from '@/services/storage/persist';

import type { Probe } from './profile';

/** Persisted measurements for the device report (newest first, capped). */
interface DiagnosticsState {
  benchmarks: BenchmarkResult[];
  probes?: { at: string; results: Probe[] };
  addBenchmark: (r: BenchmarkResult) => void;
  setProbes: (results: Probe[]) => void;
  clear: () => void;
}

export const useDiagnostics = create<DiagnosticsState>()(
  persist(
    (set) => ({
      benchmarks: [],
      addBenchmark: (r) => set((s) => ({ benchmarks: [r, ...s.benchmarks].slice(0, 10) })),
      setProbes: (results) => set({ probes: { at: new Date().toISOString(), results } }),
      clear: () => set({ benchmarks: [], probes: undefined }),
    }),
    { name: 'shinobi-diagnostics', version: 2, migrate: () => ({ benchmarks: [] }), storage: createJSONStorage(() => persistStorage) },
  ),
);

// World Atlas benchmarks land here wherever they are started.
onBenchmark((r) => useDiagnostics.getState().addBenchmark(r));
