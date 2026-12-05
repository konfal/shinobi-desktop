/**
 * SHINOBI Chronicle — engine.
 *
 * Chronicle is a layer over records SHINOBI already has, not a second
 * database:
 * - characters are the canonical character records (roster.ts points at them);
 * - events are the Living Timeline's canonical events, one record each, with
 *   every character linked through that event's participant records;
 * - in-universe order comes from the evidence-based chronology engine
 *   (database/historical/chronology.ts) — never from invented dates;
 * - story order is the chapter at which the reader learns of the event (the
 *   record's own spoiler gate), kept separate from in-universe order;
 * - perspectives (content/perspectives.ts) add one character's view of one
 *   event; the event's shared account stays where it is.
 *
 * Everything returned has already been filtered by the reader's progress:
 * hidden events, participants and claims are dropped here and only counted,
 * so no screen can leak them (titles, portraits, search, comparisons).
 */
import { content } from '../../database/contentStore.ts';
import type { ArchiveEntry, Character, ClaimBasis, Gated, ParticipantRole, ReaderProgress } from '../../database/types.ts';
import { hiddenCount, isFactRevealed, reveal } from '../spoilers/spoilers.ts';
import { historyIndex, shell, visibleEntity, type HistoryCategory } from '../timeline/engine/history.ts';

import { perspectiveFor, perspectivesOf, type Claim, type ContentStatus, type Perspective } from './content/perspectives.ts';
import { ROSTER, rosterEntry, type Coverage, type RosterEntry } from './roster.ts';
import { compareText } from '../../utils/compare.ts';

export type JourneyMode = 'chronological' | 'story' | 'key';

export const MODES: Record<JourneyMode, { label: string; note: string }> = {
  chronological: { label: 'Chronological', note: 'In the order things happened in the world' },
  story: { label: 'Story order', note: 'In the order the reader learns of them' },
  key: { label: 'Key moments', note: 'The turning points only' },
};

export interface Milestone {
  /** Canonical event id (also the stable list key). */
  id: string;
  event: ArchiveEntry;
  category?: HistoryCategory;
  role?: ParticipantRole;
  /** The participant record's note: their part in the event. */
  note?: string;
  /** Position in in-universe order (evidence first, then period). */
  chronoRank: number;
  /** Chapter at which the reader learns of the event, if placed in the manga. */
  revealChapter?: number;
  key: boolean;
  /** A written perspective exists for this character and is visible. */
  perspective: boolean;
}

export interface Journey {
  entry: RosterEntry;
  character: Character;
  mode: JourneyMode;
  milestones: Milestone[];
  /** Milestones beyond the reader's progress (never which ones). */
  hidden: number;
  /** True when key moments were picked automatically, not editorially. */
  keyDerived: boolean;
}

const charKey = (id: string) => `character:${id}`;

/** A roster character the reader may know about, as its spoiler-safe shell. */
export function chronicleCharacter(id: string, progress: ReaderProgress): Character | undefined {
  if (!rosterEntry(id)) return undefined;
  return visibleEntity({ kind: 'character', id }, progress) as Character | undefined;
}

/** Visible roster entries with their characters, in roster order. */
export function rosterView(progress: ReaderProgress): { entry: RosterEntry; character: Character }[] {
  return ROSTER.flatMap((entry) => {
    const character = chronicleCharacter(entry.id, progress);
    return character ? [{ entry, character }] : [];
  });
}

function participations(id: string) {
  return historyIndex().byEntity.get(charKey(id)) ?? [];
}

/** Every milestone of a character's journey at this progress, in the given order. */
export function journey(id: string, mode: JourneyMode, progress: ReaderProgress): Journey | undefined {
  const entry = rosterEntry(id);
  const character = chronicleCharacter(id, progress);
  if (!entry || !character) return undefined;
  const idx = historyIndex();
  const all = participations(id).filter((p) => p.how === 'participant');
  const visible = all.filter((p) => isFactRevealed(p.event, progress) && isFactRevealed(p.fact, progress));
  const editorialKey = new Set(entry.key ?? []);
  const keyDerived = editorialKey.size === 0;
  const isKey = (e: ArchiveEntry, role?: ParticipantRole) =>
    keyDerived ? e.history?.scale === 'major' && role !== 'witness' && role !== 'supporter' : editorialKey.has(e.id);

  let milestones: Milestone[] = visible.map((p) => {
    const perspective = perspectiveFor(p.event.id, id);
    return {
      id: p.event.id,
      event: shell(p.event),
      category: p.event.history?.category,
      role: p.role,
      note: p.note,
      chronoRank: idx.chronology.rank.get(p.event.id) ?? Number.MAX_SAFE_INTEGER,
      revealChapter: p.event.gate?.manga,
      key: isKey(p.event, p.role),
      perspective: !!perspective && isFactRevealed(perspective.role, progress),
    };
  });
  // Same event listed twice (participant record + character's own list): keep one.
  milestones = milestones.filter((m, i) => milestones.findIndex((x) => x.id === m.id) === i);
  milestones = sortMilestones(milestones, mode);
  if (mode === 'key') milestones = milestones.filter((m) => m.key);
  const hiddenIds = new Set(all.filter((p) => !visible.includes(p)).map((p) => p.event.id));
  for (const m of milestones) hiddenIds.delete(m.id);
  return { entry, character, mode, milestones, hidden: hiddenIds.size, keyDerived };
}

/**
 * Chronological: in-universe order from the chronology engine.
 * Story: by the chapter where the reader learns of it; events without a
 * manga placement go last, in in-universe order (never guessed).
 * Key: in-universe order (filtered by the caller).
 */
export function sortMilestones(list: Milestone[], mode: JourneyMode): Milestone[] {
  const byChrono = (a: Milestone, b: Milestone) => a.chronoRank - b.chronoRank;
  if (mode !== 'story') return [...list].sort(byChrono);
  return [...list].sort((a, b) => {
    const ra = a.revealChapter ?? Number.MAX_SAFE_INTEGER;
    const rb = b.revealChapter ?? Number.MAX_SAFE_INTEGER;
    return ra - rb || byChrono(a, b);
  });
}

/* ------------------------------------------------------------------ */
/* Perspectives                                                        */
/* ------------------------------------------------------------------ */

export interface PerspectiveView {
  character: Character;
  status: ContentStatus;
  role?: string;
  before: Claim[];
  during: Claim[];
  after: Claim[];
  consequences: { text: string; basis: ClaimBasis; event?: ArchiveEntry }[];
  /** Claims beyond the reader's progress, per phase (never what they say). */
  hidden: { before: number; during: number; after: number; consequences: number };
  sources: NonNullable<Gated<unknown>['cites']>;
}

export interface EventPerspectives {
  event: ArchiveEntry;
  /** Roster characters taking part whom the reader may see, with their written perspective if any. */
  people: { character: Character; role?: ParticipantRole; note?: string; perspective?: PerspectiveView }[];
}

function viewOf(p: Perspective, character: Character, progress: ReaderProgress): PerspectiveView | undefined {
  if (!isFactRevealed(p.role, progress)) return undefined;
  const idx = historyIndex();
  const sources: PerspectiveView['sources'] = [];
  const lists: Gated<unknown>[][] = [[p.role], p.before, p.during, p.after, p.consequences];
  for (const l of lists) for (const f of l) if (isFactRevealed(f, progress)) sources.push(...(f.cites ?? []));
  return {
    character,
    status: p.status,
    role: p.role.value,
    before: reveal(p.before, progress),
    during: reveal(p.during, progress),
    after: reveal(p.after, progress),
    consequences: reveal(p.consequences, progress).map((x) => {
      const e = x.event ? idx.eventById.get(x.event) : undefined;
      return { text: x.text, basis: x.basis, event: e && isFactRevealed(e, progress) ? shell(e) : undefined };
    }),
    hidden: {
      before: hiddenCount(p.before, progress), during: hiddenCount(p.during, progress),
      after: hiddenCount(p.after, progress), consequences: hiddenCount(p.consequences, progress),
    },
    sources,
  };
}

/** One canonical event and the visible roster characters' views of it. */
export function eventPerspectives(eventId: string, progress: ReaderProgress): EventPerspectives | undefined {
  const idx = historyIndex();
  const e = idx.eventById.get(eventId);
  if (!e || !isFactRevealed(e, progress)) return undefined;
  const people: EventPerspectives['people'] = [];
  for (const p of e.history?.participants ?? []) {
    const ref = p.value.ref;
    if (ref.kind !== 'character' || !rosterEntry(ref.id) || !isFactRevealed(p, progress)) continue;
    const character = chronicleCharacter(ref.id, progress);
    if (!character) continue;
    const written = perspectiveFor(eventId, ref.id);
    people.push({ character, role: p.value.role, note: p.value.note, perspective: written ? viewOf(written, character, progress) : undefined });
  }
  return { event: shell(e), people };
}

/* ------------------------------------------------------------------ */
/* Intersections and comparison                                        */
/* ------------------------------------------------------------------ */

export interface Intersection {
  character: Character;
  shared: Milestone[];
}

/** Other roster characters whose journeys share visible events with this one. */
export function intersections(id: string, progress: ReaderProgress): Intersection[] {
  const mine = journey(id, 'chronological', progress);
  if (!mine) return [];
  const out: Intersection[] = [];
  for (const { entry, character } of rosterView(progress)) {
    if (entry.id === id) continue;
    const theirs = new Set(journey(entry.id, 'chronological', progress)?.milestones.map((m) => m.id) ?? []);
    const shared = mine.milestones.filter((m) => theirs.has(m.id));
    if (shared.length) out.push({ character, shared });
  }
  return out.sort((a, b) => b.shared.length - a.shared.length || compareText(a.character.name, b.character.name));
}

export interface Comparison {
  a: Journey;
  b: Journey;
  /** Events both took part in, in in-universe order, with each one's part. */
  shared: { event: ArchiveEntry; a: Milestone; b: Milestone }[];
  /** Events only one of them took part in. */
  onlyA: Milestone[];
  onlyB: Milestone[];
}

export function compare(aId: string, bId: string, progress: ReaderProgress): Comparison | undefined {
  const a = journey(aId, 'chronological', progress);
  const b = journey(bId, 'chronological', progress);
  if (!a || !b || aId === bId) return undefined;
  const inB = new Map(b.milestones.map((m) => [m.id, m]));
  const inA = new Set(a.milestones.map((m) => m.id));
  return {
    a, b,
    shared: a.milestones.filter((m) => inB.has(m.id)).map((m) => ({ event: m.event, a: m, b: inB.get(m.id)! })),
    onlyA: a.milestones.filter((m) => !inB.has(m.id)),
    onlyB: b.milestones.filter((m) => !inA.has(m.id)),
  };
}

/* ------------------------------------------------------------------ */
/* Honest status                                                       */
/* ------------------------------------------------------------------ */

export interface ChronicleStatus {
  status: ContentStatus;
  coverage: Coverage;
  /** Canonical events linked to the character (all, regardless of spoilers). */
  milestones: number;
  /** Written Chronicle perspectives for this character. */
  perspectives: number;
  /** Of those, verified by an editor. */
  verifiedPerspectives: number;
  /** Canonical events the character takes part in that already carry an editor review. */
  reviewedEvents: number;
}

/**
 * What exists for a Chronicle — counted from the records, never assumed.
 * The status is the weakest stage reached:
 * - missing: no milestones linked at all;
 * - researching: canonical milestones are linked but no Chronicle narrative is written;
 * - draft / needs-verification: narrative exists, at its weakest status;
 * - verified / published only when every written piece is.
 * It is computed without spoiler filtering: it describes the content, not the reader.
 */
export function chronicleStatus(id: string): ChronicleStatus | undefined {
  const entry = rosterEntry(id);
  if (!entry || !content().characters.get(id)) return undefined;
  const linked = new Set(participations(id).filter((p) => p.how === 'participant').map((p) => p.event.id));
  const written = [...linked].map((e) => perspectiveFor(e, id)).filter((p): p is Perspective => !!p);
  const events = [...linked].map((e) => historyIndex().eventById.get(e));
  const reviewedEvents = events.filter((e) => e?.provenance?.status === 'verified').length;
  const RANK: ContentStatus[] = ['missing', 'researching', 'draft', 'needs-verification', 'verified', 'published'];
  let status: ContentStatus;
  if (!linked.size) status = 'missing';
  else if (!written.length) status = 'researching';
  else status = written.reduce<ContentStatus>((low, p) => (RANK.indexOf(p.status) < RANK.indexOf(low) ? p.status : low), 'published');
  return {
    status, coverage: entry.coverage, milestones: linked.size, perspectives: written.length,
    verifiedPerspectives: written.filter((p) => p.status === 'verified' || p.status === 'published').length,
    reviewedEvents,
  };
}

export const STATUS_LABEL: Record<ContentStatus, string> = {
  missing: 'Missing',
  researching: 'Researching',
  draft: 'Draft',
  'needs-verification': 'Needs verification',
  verified: 'Verified',
  published: 'Published',
};

/** Events with perspectives, for featuring on the Chronicle home. */
export function eventsWithPerspectives(progress: ReaderProgress): ArchiveEntry[] {
  const idx = historyIndex();
  const ids = new Set(perspectivesOfAll());
  return idx.events.filter((e) => ids.has(e.id) && isFactRevealed(e, progress)).map(shell);
}
function perspectivesOfAll(): string[] {
  return historyIndex().events.filter((e) => perspectivesOf(e.id).length > 0).map((e) => e.id);
}
