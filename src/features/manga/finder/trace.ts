/**
 * An opt-in observer for offline evaluation. There is deliberately no singleton,
 * recorder, console output, storage, transport or user identifier here. Only the
 * research harness supplies a sink. Pass stable locators, never private text.
 */
import type { FinderResult } from './finder.ts';

export interface TraceCandidate {
  chapter: number;
  id?: string;
  source?: string;
  score?: number;
  exact?: number;
  coverage?: number;
  similarity?: number;
  entities?: number;
  lexical?: number;
  type?: number;
  reason?: string;
  features?: number[];
  support?: unknown;
}

export interface SearchStep {
  stage: string;
  ms?: number;
  reason?: string;
  confidence?: FinderResult['confidence'];
  rows?: TraceCandidate[];
  details?: unknown;
}

export type SearchTrace = (step: SearchStep) => void;

export function traceResult(trace: SearchTrace | undefined, stage: string, result: FinderResult,
  started: number, previous?: FinderResult, reason?: string) {
  if (!trace) return;
  const items = [result.best, ...result.groups.flatMap(g => g.items), ...result.candidates];
  const changed = previous && previous.best?.chapter !== result.best?.chapter;
  trace({
    stage, ms: Date.now() - started, confidence: result.confidence,
    reason: reason ?? (changed ? result.best?.why ?? result.notices[0] : previous?.confidence !== result.confidence
      ? result.best?.why ?? result.notices[0] : 'retained'),
    rows: items.flatMap(m => m ? [{ chapter: m.chapter, id: m.eventId, score: m.score, source: m.matchedKind }] : []),
  });
}

