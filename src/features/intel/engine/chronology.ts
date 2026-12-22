/**
 * Case chronology. Strictly scenario time: nothing here ever touches the
 * canonical Living Timeline. Known entries come from records; the player
 * judges each entry and places the events nobody recorded.
 */
import type { CaseSpec, ChronoEvent, Presence } from './schema.ts';
import { inDifficulty, type CaseProgress, type ChronoTag } from './state.ts';
import { compareText } from '../../../utils/compare.ts';

export const DAY = 1440;

export const TAG_LABEL: Record<ChronoTag, string> = {
  genuine: 'Accurate as recorded', corroborated: 'Corroborated', falsified: 'Falsified record', 'false-claim': 'Untrue account',
};

export function clock(min: number): string {
  const m = ((min % DAY) + DAY) % DAY;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function timeLabel(e: Pick<ChronoEvent, 'at' | 'until'>): string {
  if (e.at === undefined) return '??:??';
  const next = e.at >= DAY ? ' (+1)' : '';
  return e.until !== undefined ? `${clock(e.at)}–${clock(e.until)}${e.until >= DAY ? ' (+1)' : ''}` : `${clock(e.at)}${next}`;
}

export function visibleEvents(spec: CaseSpec, st: CaseProgress): { known: ChronoEvent[]; unknown: ChronoEvent[] } {
  const seen = spec.chronology.filter((e) => inDifficulty(e.minDifficulty, st.difficulty) && e.sources.some((s) => st.discovered.includes(s)));
  return {
    known: seen.filter((e) => e.at !== undefined).sort((a, b) => a.at! - b.at! || compareText(a.id, b.id)),
    unknown: seen.filter((e) => e.at === undefined),
  };
}

export function placeEvent(st: CaseProgress, id: string, after: string | null, before: string | null, now: number): CaseProgress {
  return { ...st, updatedAt: now, chrono: { ...st.chrono, placements: { ...st.chrono.placements, [id]: { after, before } } } };
}

export function unplaceEvent(st: CaseProgress, id: string, now: number): CaseProgress {
  const placements = { ...st.chrono.placements };
  delete placements[id];
  return { ...st, updatedAt: now, chrono: { ...st.chrono, placements } };
}

export function tagEvent(st: CaseProgress, id: string, tag: ChronoTag | null, now: number): CaseProgress {
  const tags = { ...st.chrono.tags };
  if (tag) tags[id] = tag; else delete tags[id];
  return { ...st, updatedAt: now, chrono: { ...st.chrono, tags } };
}

export type Placement = 'tight' | 'loose' | 'wrong' | 'unplaced';

/** Grades where the player put an unknown-time event against its hidden true time. */
export function gradePlacement(spec: CaseSpec, st: CaseProgress, eventId: string, tight: [string, string], loose: [string, string]): Placement {
  const p = st.chrono.placements[eventId];
  const ev = spec.chronology.find((e) => e.id === eventId);
  if (!p || ev?.trueAt === undefined) return 'unplaced';
  const at = (id: string | null, fallback: number) => (id ? spec.chronology.find((e) => e.id === id)?.at ?? fallback : fallback);
  const lo = at(p.after, -Infinity);
  const hi = at(p.before, Infinity);
  if (!(lo <= ev.trueAt && ev.trueAt <= hi)) return 'wrong';
  const [t0, t1] = tight.map((x) => at(x, NaN)) as [number, number];
  const [l0, l1] = loose.map((x) => at(x, NaN)) as [number, number];
  if (lo >= t0 && hi <= t1) return 'tight';
  if (lo >= l0 && hi <= l1) return 'loose';
  return 'loose';
}

export interface ChronoGrade { placement: Placement; correct: number; considered: number; wrongTags: string[] }

const SUSPECT = new Set(['falsified', 'false-claim']);

/**
 * Untagged entries are read as "accurate as recorded". What matters is
 * catching the entries that are not — and not condemning ones that are.
 */
export function gradeChronology(spec: CaseSpec, st: CaseProgress): ChronoGrade {
  const { known } = visibleEvents(spec, st);
  const key = known.filter((e) => SUSPECT.has(e.truth));
  let correct = 0;
  const wrongTags: string[] = [];
  for (const e of key) {
    if (st.chrono.tags[e.id] === e.truth) correct++;
    else if (st.chrono.tags[e.id]) wrongTags.push(e.id);
  }
  for (const e of known) {
    const t = st.chrono.tags[e.id];
    if (!SUSPECT.has(e.truth) && t && SUSPECT.has(t)) wrongTags.push(e.id);
  }
  const w = spec.solution.theft;
  return { placement: gradePlacement(spec, st, w.event, w.tight, w.loose), correct, considered: key.length, wrongTags };
}

/** Presence lanes the player has records for, grouped by lane. */
export function visiblePresence(spec: CaseSpec, st: CaseProgress): { lane: string; spans: Presence[] }[] {
  const out = new Map<string, Presence[]>();
  for (const p of spec.presence) {
    if (!inDifficulty(p.minDifficulty, st.difficulty) || !st.discovered.includes(p.source)) continue;
    out.set(p.lane, [...(out.get(p.lane) ?? []), p]);
  }
  return [...out.entries()].map(([lane, spans]) => ({ lane, spans }));
}
