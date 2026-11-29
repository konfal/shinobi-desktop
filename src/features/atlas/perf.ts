import { create } from 'zustand';

/**
 * Frame timing for the atlas benchmark (Profile → Diagnostics). Frames are
 * sampled on the UI thread while a scripted pan-and-zoom flight runs, since
 * that is where map movement is rendered.
 */
export interface BenchmarkResult {
  durationS: number;
  frames: number;
  avgFps: number;
  /** Average FPS of the slowest 1% of frames. */
  low1Fps: number;
  p95Ms: number;
  maxMs: number;
  device: string;
  at: string;
}

/** Notified when a benchmark completes (the diagnostics report keeps a history). */
let benchmarkListener: ((r: BenchmarkResult) => void) | undefined;
export function onBenchmark(fn: (r: BenchmarkResult) => void) { benchmarkListener = fn; }

interface PerfState {
  running: boolean;
  result?: BenchmarkResult;
  start: () => void;
  finish: (r: BenchmarkResult) => void;
}

export const useAtlasPerf = create<PerfState>()((set) => ({
  running: false,
  start: () => set({ running: true, result: undefined }),
  finish: (result) => { set({ running: false, result }); benchmarkListener?.(result); },
}));

/** Summarises frame deltas (ms). Pure — unit-tested. */
export function summarize(deltasMs: number[]): Pick<BenchmarkResult, 'frames' | 'avgFps' | 'low1Fps' | 'p95Ms' | 'maxMs'> {
  const frames = deltasMs.length;
  if (!frames) return { frames: 0, avgFps: 0, low1Fps: 0, p95Ms: 0, maxMs: 0 };
  const sorted = [...deltasMs].sort((a, b) => a - b);
  const total = deltasMs.reduce((a, b) => a + b, 0);
  const worst = sorted.slice(Math.floor(frames * 0.99));
  const worstAvg = worst.reduce((a, b) => a + b, 0) / worst.length;
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    frames,
    avgFps: round(1000 / (total / frames)),
    low1Fps: round(1000 / worstAvg),
    p95Ms: round(sorted[Math.min(frames - 1, Math.floor(frames * 0.95))]),
    maxMs: round(sorted[frames - 1]),
  };
}
