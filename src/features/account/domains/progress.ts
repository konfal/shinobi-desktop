/**
 * Learning and investigation progress as synced records:
 * `shinobi-history` (Living Timeline learning), `shinobi-scenarios`
 * (Investigation Division and rank challenges) and `shinobi-intel` (the
 * classic case files).
 *
 * One record per concept / play / case, so progress on two different things
 * on two devices never conflicts. When the *same* one moved on two devices:
 * - a learning card keeps every practice session from both sides, the
 *   earliest first sight and reading, and the review schedule of whichever
 *   side practised last;
 * - a play or a case keeps the copy worked on most recently (its own
 *   `updatedAt`), because a case file is one train of thought that cannot be
 *   spliced field by field. Abandoning one is a deletion, and propagates.
 * Finished runs and case records are logs: both sides' entries are kept.
 *
 * Not synced (DECISIONS.md → D13): explorer filters and scroll positions
 * (never persisted), the active case pointer and sound settings (this device).
 */
import type { CaseProgress } from '@/features/intel/engine/state';
import type { CaseRecord } from '@/features/intel/store';
import type { Play } from '@/features/scenario/engine';
import type { RunRecord } from '@/features/scenario/store';
import type { ConceptRecord } from '@/features/timeline/learning/mastery';

import type { Json } from '../sync/json.ts';
import { lastWriteWins, log, type Policy } from '../sync/policies.ts';

import { ONE, storeDomain, type Binding, type StoreLike } from './support.ts';

const isObject = (v: Json | null | undefined): v is Record<string, Json> => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v: Json | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

/* ------------------------------------------------------------------ */
/* Shared shapes                                                       */
/* ------------------------------------------------------------------ */

/** One record per entry of a `Record<string, T>` field; a missing entry was deleted when `deletable`. */
function perEntry<S, K extends keyof S>(kind: string, field: K, policy: Policy, options: { deletable: boolean; valid: (v: Json) => boolean }): Binding<S> {
  return {
    kind,
    policy,
    deletable: options.deletable,
    read: (state) => {
      const map = (state[field] ?? {}) as unknown as Record<string, unknown>;
      const out: Record<string, Json> = {};
      for (const [key, value] of Object.entries(map)) if (value != null) out[key] = value as Json;
      return out;
    },
    apply: (state, incoming) => {
      const map = { ...((state[field] ?? {}) as unknown as Record<string, unknown>) };
      let changed = false;
      for (const [key, value] of Object.entries(incoming)) {
        if (value === null) {
          if (options.deletable && key in map) { delete map[key]; changed = true; }
          continue;
        }
        // A record from a newer app version that this one cannot read is left alone.
        if (!options.valid(value)) continue;
        map[key] = value;
        changed = true;
      }
      return changed ? ({ [field]: map } as unknown as Partial<S>) : null;
    },
  };
}

/** The copy whose own `updatedAt` is later; equal → the newer change (both devices agree). */
export const newerWork: Policy = (local, remote, ctx) => {
  if (local.v === null || remote.v === null) return lastWriteWins(local, remote, ctx);
  const a = isObject(local.v) ? num(local.v.updatedAt) ?? 0 : 0;
  const b = isObject(remote.v) ? num(remote.v.updatedAt) ?? 0 : 0;
  if (a !== b) return a > b ? local : remote;
  return lastWriteWins(local, remote, ctx);
};

/* ------------------------------------------------------------------ */
/* Living Timeline learning                                            */
/* ------------------------------------------------------------------ */

export interface HistorySlice { records: Record<string, ConceptRecord> }

/**
 * Two devices practised the same concept: nothing practised is lost. Sessions
 * are merged (newest first, capped as the store caps them), first sight and
 * reading keep the earliest time, and the review schedule follows whichever
 * side practised last — it already accounts for that side's newest session.
 */
export const conceptRecord: Policy = (local, remote, ctx) => {
  if (!isObject(local.v) || !isObject(remote.v)) return lastWriteWins(local, remote, ctx);
  const l = local.v;
  const r = remote.v;
  const sessions = new Map<string, Json>();
  for (const s of [...(Array.isArray(r.sessions) ? r.sessions : []), ...(Array.isArray(l.sessions) ? l.sessions : [])]) {
    if (isObject(s)) sessions.set(`${s.at}|${s.score}`, s);
  }
  const merged = [...sessions.values()].sort((x, y) => (num((y as Record<string, Json>).at) ?? 0) - (num((x as Record<string, Json>).at) ?? 0)).slice(0, 12);
  const later = (num(l.lastAt) ?? 0) >= (num(r.lastAt) ?? 0) ? l : r;
  const earliest = (a: Json | undefined, b: Json | undefined) => {
    const x = num(a); const y = num(b);
    return x === undefined ? y : y === undefined ? x : Math.min(x, y);
  };
  const v: Record<string, Json> = { ...later, sessions: merged };
  const firstSeen = earliest(l.firstSeen, r.firstSeen);
  if (firstSeen !== undefined) v.firstSeen = firstSeen;
  const readAt = earliest(l.readAt, r.readAt);
  if (readAt !== undefined) v.readAt = readAt; else delete v.readAt;
  return { v, at: local.at > remote.at ? local.at : remote.at };
};

const validConcept = (v: Json) => isObject(v) && typeof v.id === 'string' && (v.kind === 'event' || v.kind === 'era') && Array.isArray(v.sessions);

export const HISTORY_BINDINGS: Binding<HistorySlice>[] = [
  // `reset()` is a fresh start on this device, not a wish to erase other devices: not a deletion.
  perEntry<HistorySlice, 'records'>('timeline.concept', 'records', conceptRecord, { deletable: false, valid: validConcept }),
];

export const historyDomain = (store: StoreLike<HistorySlice>) => storeDomain('shinobi-history', store, HISTORY_BINDINGS);

/* ------------------------------------------------------------------ */
/* Investigation Division and rank challenges                           */
/* ------------------------------------------------------------------ */

export interface ScenarioSlice { plays: Record<string, Play>; history: RunRecord[] }

const validPlay = (v: Json) => isObject(v) && typeof v.scenarioId === 'string' && typeof v.phase === 'string' && typeof v.updatedAt === 'number';
const validRun = (v: Json) => isObject(v) && typeof v.scenarioId === 'string' && typeof v.outcome === 'string' && typeof v.at === 'number';

export const SCENARIO_BINDINGS: Binding<ScenarioSlice>[] = [
  perEntry<ScenarioSlice, 'plays'>('scenario.play', 'plays', newerWork, { deletable: true, valid: validPlay }),
  {
    kind: 'scenario.history',
    policy: log(
      (e) => (isObject(e) ? `${e.scenarioId}|${e.difficulty ?? ''}|${e.at}` : ''),
      (e) => (isObject(e) ? num(e.at) ?? 0 : 0),
      60,
    ),
    deletable: false,
    isDefault: (v) => Array.isArray(v) && v.length === 0,
    read: (s) => ({ [ONE]: (s.history ?? []) as unknown as Json }),
    apply: (_s, incoming) => {
      const v = incoming[ONE];
      if (!Array.isArray(v)) return null;
      return { history: v.filter(validRun).slice(0, 60) as unknown as RunRecord[] };
    },
  },
];

export const scenarioDomain = (store: StoreLike<ScenarioSlice>) => storeDomain('shinobi-scenarios', store, SCENARIO_BINDINGS);

/* ------------------------------------------------------------------ */
/* Classic case files                                                   */
/* ------------------------------------------------------------------ */

export interface IntelSlice { cases: Record<string, CaseProgress>; records: CaseRecord[] }

const validCase = (v: Json) => isObject(v) && typeof v.caseId === 'string' && typeof v.updatedAt === 'number';
const validCaseRecord = (v: Json) => isObject(v) && typeof v.caseId === 'string' && typeof v.score === 'number' && typeof v.at === 'number';

export const INTEL_BINDINGS: Binding<IntelSlice>[] = [
  perEntry<IntelSlice, 'cases'>('intel.case', 'cases', newerWork, { deletable: true, valid: validCase }),
  {
    kind: 'intel.records',
    policy: log(
      (e) => (isObject(e) ? `${e.caseId}|${e.difficulty}|${e.at}` : ''),
      (e) => (isObject(e) ? num(e.at) ?? 0 : 0),
      40,
    ),
    deletable: false,
    isDefault: (v) => Array.isArray(v) && v.length === 0,
    read: (s) => ({ [ONE]: (s.records ?? []) as unknown as Json }),
    apply: (_s, incoming) => {
      const v = incoming[ONE];
      if (!Array.isArray(v)) return null;
      return { records: v.filter(validCaseRecord).slice(0, 40) as unknown as CaseRecord[] };
    },
  },
];

export const intelDomain = (store: StoreLike<IntelSlice>) => storeDomain('shinobi-intel', store, INTEL_BINDINGS);
