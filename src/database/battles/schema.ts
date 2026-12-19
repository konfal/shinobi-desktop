/**
 * Battle Intelligence — the editorial record of one confrontation.
 *
 * A battle is NOT a new kind of archive entity. It is an editorial layer
 * (like the Manga Archive's chapter breakdowns) that points at records
 * SHINOBI already has: participants are character ids, abilities are jutsu
 * ids, the war or mission it belongs to is an event id, the arc is a
 * manga-catalog arc id, chapter titles come from the catalog. Nothing here
 * restates what those records already say.
 *
 * Spoilers. No analytical line carries a hand-written gate. Every line cites
 * the battle's own sources, and its reveal point is DERIVED: the latest
 * manga chapter it cites, and for anime viewers the latest episode that
 * adapts any of those chapters (see `gates.ts`). A line may only be pushed
 * later (`revealAt`), never earlier. So a reader who has reached the first
 * half of a fight sees the first half of the analysis, not nothing and not
 * everything.
 *
 * Identities. A participant whose identity is itself a reveal (the masked
 * man) carries a mask; the validator refuses any line visible before the
 * reveal that names them.
 *
 * Pure Zod, no app imports beyond types: validated in Node and in the app.
 */
import { z } from 'zod';

import { animeSeries, elementKey, entityRef, spoilerGate } from '../schema.ts';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'ids are lowercase kebab-case slugs');
const chapterNo = z.number().int().min(1).max(700);
const episodeRef = z.object({ series: animeSeries, episode: z.number().int().positive() });

/**
 * Editorial workflow. Tools and research write `researching`, `draft` or
 * `needs_review` only; `approved` and `published` are set in the dashboard by
 * a named editor who checked the primary material.
 *  researching   identity and scope only; never shown to readers
 *  draft         being written; never shown to readers
 *  needs_review  complete, every line sourced; shown to readers AS UNREVIEWED research
 *  approved      a named editor checked it against the chapters; shown as reviewed
 *  published     approved and released as reviewed research
 */
export const battleStatusValues = ['researching', 'draft', 'needs_review', 'approved', 'published'] as const;
export const battleStatus = z.enum(battleStatusValues);

/** Classifications are tags, not exclusive categories: one fight can be all of them. */
export const battleType = z.enum(['one-on-one', 'team', 'large-scale', 'tactical', 'ideological']);

/**
 * How firmly a line is established — kept visible to readers.
 *  explicit        shown or stated in the cited chapters
 *  supported       not said in one sentence, but follows from several cited moments
 *  interpretation  SHINOBI's analysis; goes beyond what the story establishes
 */
export const claimConfidence = z.enum(['explicit', 'supported', 'interpretation']);

/** A source of the battle. Lines cite these by id. */
export const battleSource = z.object({
  id: slug,
  /** `anime-original`: material the anime adds; never used as manga evidence. */
  medium: z.enum(['manga', 'anime', 'anime-original', 'databook', 'secondary']),
  chapter: chapterNo.optional(),
  episode: episodeRef.optional(),
  pages: z.string().min(1).optional(),
  /** What in this source supports the lines that cite it — described in our own words, never transcribed. */
  evidence: z.string().min(20).max(600),
  url: z.string().url().optional(),
  /**
   * verified       an editor checked the primary material
   * cross-checked  two independent secondary descriptions agree (e.g. the wiki chapter summary and SHINOBI's Manga Archive breakdown)
   * needs-review   one secondary source only
   */
  verification: z.enum(['verified', 'cross-checked', 'needs-review']),
  /** What it was checked against, e.g. "Narutopedia chapter summary (rev 1440343)". */
  checkedAgainst: z.array(z.string().min(3)).default([]),
}).refine((s) => s.medium !== 'manga' || s.chapter !== undefined, { message: 'a manga source needs its chapter' })
  .refine((s) => (s.medium !== 'anime' && s.medium !== 'anime-original') || s.episode !== undefined, { message: 'an anime source needs its episode' });

/** Push a line's reveal point later than its sources (never earlier). */
const revealAt = spoilerGate.partial({ manga: true }).optional();

/** One sourced statement. */
export const claim = z.object({
  text: z.string().min(12).max(900),
  sources: z.array(slug).min(1),
  confidence: claimConfidence.default('explicit'),
  revealAt,
});

/**
 * Which episode adapts which chapters. Anime placement of every line is read
 * from this table; a chapter missing from it keeps its lines hidden from
 * anime-only viewers (the app's safe default).
 */
export const adaptation = z.object({
  episode: episodeRef,
  chapters: z.array(chapterNo).min(1),
  verification: z.enum(['verified', 'cross-checked', 'needs-review']),
  source: z.string().min(3),
});

export const identityMask = z.object({
  characterId: slug,
  /** How the reader knows them before the reveal. */
  shownAs: z.string().min(2),
  /** The battle's title before the reveal. */
  title: z.string().min(3),
  /** First chapter (and episode) where the identity is revealed. */
  revealedAt: spoilerGate,
  /** Words that must not appear in anything visible before the reveal. */
  hiddenNames: z.array(z.string().min(2)).min(1),
});

export const participant = z.object({
  /** For an unnamed unit, character is a battle-local slug and the art comes from its village. */
  squad: z.object({ name: z.string().trim().min(2).max(64), village: slug }).optional(),
  character: slug,
  /** `a` and `b` face each other; `third` acts for its own ends. */
  side: z.enum(['a', 'b', 'third']),
  role: z.enum(['principal', 'ally', 'third-party']),
  /** First chapter of the battle in which they take part. */
  joins: chapterNo,
  /** Their part in this battle, sourced. */
  note: claim.optional(),
});

export const objective = claim.extend({ participant: slug });

export const progressionKind = z.enum(['opening', 'strategy', 'exchange', 'tactical', 'reveal', 'turning-point', 'decisive', 'resolution']);

export const progressionEntry = z.object({
  id: slug,
  phase: slug,
  kind: progressionKind,
  title: z.string().min(3).max(80),
  /** What changes at this point. */
  what: z.string().min(40).max(900),
  /** Why it matters to the confrontation. */
  why: z.string().min(30).max(600),
  /** Who holds the advantage after this moment, if the story makes that clear. */
  balance: z.enum(['a', 'b', 'even']).optional(),
  participants: z.array(slug).min(1),
  abilities: z.array(slug).default([]),
  sources: z.array(slug).min(1),
  confidence: claimConfidence.default('explicit'),
  revealAt,
});

export const tacticCategory = z.enum(['strategy', 'information', 'adaptation', 'counter', 'limitation', 'decisive']);

export const tactic = z.object({
  id: slug,
  category: tacticCategory,
  title: z.string().min(3).max(90),
  explanation: z.string().min(60).max(1200),
  /** When it would stop working — for counters and limitations. */
  condition: z.string().min(20).max(500).optional(),
  participants: z.array(slug).min(1),
  abilities: z.array(slug).default([]),
  sources: z.array(slug).min(1),
  confidence: claimConfidence,
  revealAt,
});

/** A drawn explanation, used only where it helps more than prose. */
export const interactionDiagram = z.enum(['shared-dimension', 'counter']);

export const interaction = z.object({
  id: slug,
  title: z.string().min(3).max(90),
  // A move with no archive entry can still be described in its sourced encounter.
  ability: z.union([
    z.object({ jutsu: slug, user: slug }).strict(),
    z.object({ label: z.string().trim().min(2).max(80), user: slug }).strict(),
  ]),
  against: z.object({ jutsu: slug.optional(), user: slug.optional(), label: z.string().min(2).max(80) }),
  mechanics: z.string().min(40).max(800),
  conditions: z.string().min(20).max(500).optional(),
  limitations: z.string().min(20).max(600).optional(),
  result: z.string().min(20).max(600),
  significance: z.string().min(20).max(600),
  diagram: interactionDiagram.optional(),
  sources: z.array(slug).min(1),
  confidence: claimConfidence,
  revealAt,
});

export const characterImpact = claim.extend({ character: slug });

export const phase = z.object({
  id: slug,
  title: z.string().min(3).max(60),
  from: chapterNo,
  to: chapterNo,
  /** Where it takes place, in words — a location record is linked in `setting` when one exists. */
  where: z.string().min(3).max(120),
});

export const battleRecord = z.object({
  id: slug,
  /** Which continuity this battle belongs to. Only `naruto` is implemented. */
  universe: z.enum(['naruto']),
  title: z.string().min(3).max(80),
  aliases: z.array(z.object({ text: z.string().min(2), from: chapterNo })).default([]),
  kanji: z.string().min(1).max(4),
  element: elementKey,
  series: z.array(z.enum(['naruto', 'shippuden'])).min(1),
  /** Manga-catalog arc id (src/database/manga/catalog.ts). */
  arc: slug,
  types: z.array(battleType).min(1),
  /** Where the analysis rests: the manga, with the anime as adaptation. Anime-original battles are not yet supported. */
  canon: z.enum(['manga']),
  span: z.object({ from: chapterNo, to: chapterNo }),
  adaptation: z.array(adaptation).default([]),
  mask: identityMask.optional(),
  setting: z.object({ text: z.string().min(3).max(200), locations: z.array(entityRef).default([]) }),
  /** Existing timeline events this battle is part of or connected to (event ids). */
  events: z.array(slug).default([]),
  phases: z.array(phase).min(1),
  participants: z.array(participant).min(2),
  overview: z.object({
    /** Safe at the battle's first chapter: who, where, what is at stake. Used on cards. */
    premise: claim,
    context: z.array(claim).default([]),
    conditions: z.array(claim).default([]),
    significance: z.array(claim).default([]),
  }),
  objectives: z.array(objective).default([]),
  progression: z.array(progressionEntry).default([]),
  tactics: z.array(tactic).default([]),
  interactions: z.array(interaction).default([]),
  outcome: z.object({
    result: claim.optional(),
    immediate: z.array(claim).default([]),
    later: z.array(claim).default([]),
    characters: z.array(characterImpact).default([]),
  }),
  sources: z.array(battleSource).min(1),
  related: z.object({
    battles: z.array(z.object({ id: slug, note: z.string().min(5).max(200) })).default([]),
    /** `sources` push the line's reveal point later than the battle's own (e.g. a reason that names a masked identity). */
    entities: z.array(z.object({ ref: entityRef, reason: z.string().min(5).max(200), sources: z.array(slug).default([]) })).default([]),
  }).default({ battles: [], entities: [] }),
  editorial: z.object({
    status: battleStatus,
    /** Orders the landing page; lowest first. */
    priority: z.number().int().min(1).max(999).default(100),
    /** Featured on the landing page while set (lowest rank wins). The blurb is a sourced, gated line. */
    featured: z.object({ rank: z.number().int().min(1).max(99), blurb: claim }).optional(),
    research: z.object({
      method: z.string().min(20),
      consulted: z.array(z.object({ name: z.string().min(3), url: z.string().url().optional(), retrievedAt: z.string().optional(), usedFor: z.string().min(3) })).min(1),
      limitations: z.array(z.string().min(10)).default([]),
    }),
    reviewedBy: z.string().min(2).optional(),
    reviewedAt: z.string().optional(),
    lastVerifiedAt: z.string().nullable().default(null),
    version: z.number().int().min(1),
    notes: z.string().optional(),
    updatedAt: z.string().optional(),
  }),
});

export const battleFileSchema = z.object({
  version: z.literal(1),
  battles: z.array(battleRecord),
});

export type BattleStatus = z.infer<typeof battleStatus>;
export type BattleType = z.infer<typeof battleType>;
export type ClaimConfidence = z.infer<typeof claimConfidence>;
export type BattleSource = z.infer<typeof battleSource>;
export type BattleClaim = z.infer<typeof claim>;
export type Adaptation = z.infer<typeof adaptation>;
export type BattleMask = z.infer<typeof identityMask>;
export type BattleParticipant = z.infer<typeof participant>;
export type BattleObjective = z.infer<typeof objective>;
export type ProgressionKind = z.infer<typeof progressionKind>;
export type ProgressionEntry = z.infer<typeof progressionEntry>;
export type TacticCategory = z.infer<typeof tacticCategory>;
export type Tactic = z.infer<typeof tactic>;
export type Interaction = z.infer<typeof interaction>;
export type InteractionDiagram = z.infer<typeof interactionDiagram>;
export type CharacterImpact = z.infer<typeof characterImpact>;
export type BattlePhase = z.infer<typeof phase>;
export type Battle = z.infer<typeof battleRecord>;
export type BattleFile = z.infer<typeof battleFileSchema>;

/** Statuses a reader can see. Unreviewed research is shown, and labelled as such. */
export const READER_STATUSES: readonly BattleStatus[] = ['needs_review', 'approved', 'published'];
/** Statuses that mean a named editor checked the primary material. */
export const REVIEWED_STATUSES: readonly BattleStatus[] = ['approved', 'published'];
