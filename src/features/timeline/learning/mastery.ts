/**
 * Concept-level mastery and review scheduling — transparent on purpose.
 *
 * A "concept" is an event or an era. What we know about the reader's
 * grasp of it comes only from what they did: opened it, read it to the
 * end, and how they scored in lessons and reviews. Opening a page never
 * counts as learning.
 *
 * Scheduling is a small SM-2 variant:
 *   score < 0.6  → lapse: streak resets, review again tomorrow, ease −0.2
 *   score ≥ 0.6  → streak + 1; interval 1 day, then 3 days, then interval × ease
 *   ease moves with the score (0.8 is neutral), clamped to 1.3–2.8,
 *   and starts lower for major events, which carry more to remember.
 */

export type MasteryLevel = 'not-explored' | 'explored' | 'learning' | 'familiar' | 'proficient' | 'mastered';

export const LEVELS: { key: MasteryLevel; label: string; meaning: string }[] = [
  { key: 'not-explored', label: 'Not explored', meaning: 'Not opened yet.' },
  { key: 'explored', label: 'Explored', meaning: 'Opened, not yet read through or practised.' },
  { key: 'learning', label: 'Learning', meaning: 'Read, or practised with mixed results.' },
  { key: 'familiar', label: 'Familiar', meaning: 'One successful lesson or review.' },
  { key: 'proficient', label: 'Proficient', meaning: 'Recalled well on two separate days.' },
  { key: 'mastered', label: 'Mastered', meaning: 'Recalled reliably over weeks.' },
];

export const levelIndex = (l: MasteryLevel) => LEVELS.findIndex((x) => x.key === l);

export interface ConceptRecord {
  id: string;
  kind: 'event' | 'era';
  firstSeen: number;
  /** Read to the end of the deep dive (or the era page). */
  readAt?: number;
  /** Most recent results first, kept short. */
  sessions: { at: number; score: number }[];
  streak: number;
  ease: number;
  /** Days. */
  interval: number;
  due?: number;
  lastAt?: number;
}

const DAY = 86_400_000;
const PASS = 0.6;

export function newRecord(id: string, kind: ConceptRecord['kind'], now: number): ConceptRecord {
  return { id, kind, firstSeen: now, sessions: [], streak: 0, ease: 2.5, interval: 0 };
}

/** Records a lesson or review result. Pure: returns a new record. */
export function applySession(rec: ConceptRecord, score: number, now: number, scale: 'major' | 'minor' = 'minor'): ConceptRecord {
  const s = Math.max(0, Math.min(1, score));
  const firstSession = rec.sessions.length === 0;
  let ease = firstSession ? (scale === 'major' ? 2.3 : 2.5) : rec.ease;
  let streak = rec.streak;
  let interval: number;
  if (s < PASS) {
    streak = 0;
    interval = 1;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    streak += 1;
    interval = streak === 1 ? 1 : streak === 2 ? 3 : Math.round(Math.max(rec.interval, 1) * ease);
    ease = Math.min(2.8, Math.max(1.3, ease + (s - 0.8) * 0.3));
  }
  return {
    ...rec,
    readAt: rec.readAt ?? now, // a completed lesson includes the reading stages
    sessions: [{ at: now, score: s }, ...rec.sessions].slice(0, 10),
    streak, ease, interval,
    due: now + interval * DAY,
    lastAt: now,
  };
}

/** Distinct days on which the reader succeeded. */
function successDays(rec: ConceptRecord): number {
  return new Set(rec.sessions.filter((x) => x.score >= PASS).map((x) => Math.floor(x.at / DAY))).size;
}

export function masteryLevel(rec: ConceptRecord | undefined): MasteryLevel {
  if (!rec) return 'not-explored';
  if (!rec.sessions.length) return rec.readAt ? 'learning' : 'explored';
  const last = rec.sessions[0].score;
  const days = successDays(rec);
  if (last < PASS) return 'learning';
  if (days >= 3 && last >= 0.85 && rec.interval >= 14) return 'mastered';
  const recent = rec.sessions.slice(0, 2);
  if (days >= 2 && recent.every((x) => x.score >= 0.75)) return 'proficient';
  return 'familiar';
}

export function isDue(rec: ConceptRecord, now: number): boolean {
  return !!rec.due && rec.due <= now;
}

/** Reviews due now, most overdue first. */
export function dueReviews(records: Record<string, ConceptRecord>, now: number): ConceptRecord[] {
  return Object.values(records).filter((r) => isDue(r, now)).sort((a, b) => a.due! - b.due!);
}

/** Days until the next review, or undefined. */
export function daysUntilDue(rec: ConceptRecord | undefined, now: number): number | undefined {
  if (!rec?.due) return undefined;
  return Math.max(0, Math.ceil((rec.due - now) / DAY));
}
