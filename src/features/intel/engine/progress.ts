/** Where the player stands in a case — for the HUD, never a gate. */
import type { CaseSpec, Stage } from './schema.ts';
import { allMet, type CaseProgress } from './state.ts';

export function stageDone(spec: CaseSpec, st: CaseProgress, s: Stage): boolean {
  if (s.done.length && !allMet(st, s.done)) return false;
  switch (s.signal) {
    case 'briefing': return st.briefingRead;
    case 'request': return st.requests.length > 0;
    case 'contradiction': return st.contradictions.length > 0;
    case 'window': return !!st.chrono.placements[spec.solution.theft.event];
    case 'hypothesis': return st.hypotheses.some((h) => h.tested);
    case 'report': return !!st.submitted;
    default: return s.done.length > 0;
  }
}

export function stages(spec: CaseSpec, st: CaseProgress) {
  return spec.stages.map((s) => ({ ...s, complete: stageDone(spec, st, s) }));
}

export function nextStage(spec: CaseSpec, st: CaseProgress) {
  return stages(spec, st).find((s) => !s.complete);
}
