/**
 * On-device CPU profiling for the heavy, non-rendering work the app does.
 * Each probe runs the real code path and reports wall time, so a phone can
 * be compared against the budgets in docs/PERFORMANCE.md. Pure apart from
 * the clock.
 */
import { questionPool } from '../academy/challenges.ts';
import { suggestions } from '../home/discover.ts';
import { checkSnapshot } from '../../database/integrity.ts';
import type { ContentSnapshot, ReaderProgress } from '../../database/types.ts';
import { answer } from '../assistant/assistant.ts';
import { buildAtlas } from '../atlas/model.ts';
import { computeLayout } from '../atlas/layout.ts';

export interface Probe { key: string; label: string; ms: number; budgetMs: number; ok: boolean; detail?: string }

/** Budgets for a mid-range phone; generous on purpose — they catch regressions, not micro-costs. */
export const BUDGETS = {
  integrity: 1500,
  quiz: 400,
  discover: 150,
  assistant: 400,
  atlas: 250,
} as const;

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function time<T>(fn: () => T): { ms: number; value: T } {
  const t = now();
  const value = fn();
  return { ms: Math.round((now() - t) * 10) / 10, value };
}

export function runProbes(snapshot: ContentSnapshot, progress: ReaderProgress): Probe[] {
  const probe = (key: keyof typeof BUDGETS, label: string, fn: () => string | undefined): Probe => {
    const { ms, value } = time(fn);
    return { key, label, ms, budgetMs: BUDGETS[key], ok: ms <= BUDGETS[key], detail: value };
  };
  const out: Probe[] = [
    probe('integrity', 'Validate content snapshot', () => {
      const { issues } = checkSnapshot(snapshot);
      return `${issues.filter((i) => i.level === 'error').length} errors`;
    }),
    probe('quiz', 'Generate quiz questions', () => `${questionPool(snapshot, progress).length} questions`),
    probe('discover', 'Personal suggestions', () => `${suggestions(snapshot, progress, { saved: [{ kind: 'character', id: 'naruto' }], recent: [], discovered: [], identity: { village: 'konoha' } }).length} picks`),
    probe('assistant', 'Answer a question', () => `${answer('Why did Itachi join Akatsuki?', snapshot, progress).passages.length} passages`),
  ];
  out.push(probe('atlas', 'World Atlas model and labels', () => {
    const model = buildAtlas(snapshot.archive, progress, []);
    let shown = 0;
    // One layout per zoom step the map can stop at.
    for (let z = 1; z <= 14; z *= 1.15) shown += computeLayout({ places: model.places, scale: 18.6 * z, zoom: z }).markers.length;
    return `${model.places.length} places · ${shown} markers laid out`;
  }));
  return out;
}
