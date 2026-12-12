import { z } from 'zod';

/**
 * Runtime schema for all content. Every snapshot — bundled, cached or fetched
 * from Supabase — is validated against this before the app uses it.
 * The TypeScript types in ./types.ts are inferred from these schemas.
 */

export const elementKey = z.enum(['lightning', 'fire', 'water', 'wind', 'earth', 'sharingan', 'sage', 'neutral']);
export const entityKind = z.enum(['character', 'jutsu', 'clan', 'village', 'organization', 'location', 'event', 'era']);
export const animeSeries = z.enum(['naruto', 'shippuden']);
export const natureKey = z.enum(['fire', 'wind', 'lightning', 'earth', 'water', 'yin', 'yang']);
export const jutsuClass = z.enum(['ninjutsu', 'genjutsu', 'taijutsu', 'dojutsu', 'kekkei-genkai']);
/**
 * Relationship types describe the TARGET's role relative to the source
 * ("Itachi → Sasuke: sibling, note 'Younger brother'").
 * `family` covers kin beyond the explicit parent/child/sibling/spouse types.
 */
export const relationshipType = z.enum([
  'family', 'parent', 'child', 'sibling', 'spouse',
  'mentor', 'student', 'rival', 'ally', 'enemy', 'teammate',
  'member', 'leader', 'founder', 'commander', 'subordinate',
]);
export const confidence = z.enum(['canon', 'estimate', 'editorial', 'speculation']);

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'ids are lowercase kebab-case slugs');

export const spoilerGate = z.object({
  manga: z.number().int().positive(),
  anime: z.object({ series: animeSeries, episode: z.number().int().positive() }).optional(),
});

/**
 * How trustworthy a spoiler gate is:
 * - `verified`: an editor checked the chapter/episode.
 * - `sourced`: taken from a structured source field (e.g. a debut chapter).
 * - `inferred`: derived by rule (e.g. earliest member debut) — needs review.
 * - `cited`: the gate equals the chapter where a cited source shows the fact.
 * - `unverified`: reveal point unknown. The fact carries NO gate (no invented
 *   or placeholder chapter) and is shown only when spoiler protection is off.
 * Absent = legacy hand-written gate (treated as needing review).
 */
export const gateStatus = z.enum(['verified', 'sourced', 'cited', 'inferred', 'unverified']);

/**
 * Where a fact appears in the story, by medium. Keeps anime-only, novel and game material apart from manga canon.
 * `boruto` marks the sequel continuity (Boruto manga/anime, Naruto Gaiden, the Blank Period): never shown as
 * original-series fact.
 */
export const canonType = z.enum(['manga', 'anime', 'anime-only', 'novel', 'databook', 'game', 'movie', 'supplementary', 'boruto']);

/**
 * Factual verification of a single claim — separate from spoiler gating and
 * from schema validity (a record can be structurally valid and still wrong).
 * - `unverified`: machine-imported or never checked.
 * - `needs_review`: researched, with evidence that points at a primary source, but no editor has checked that source.
 * - `verified`: an editor checked the primary source (set only through an editorial decision).
 * - `disputed`: sources disagree; the record says which one SHINOBI follows.
 * - `unknown`: the story does not establish the value; nothing is invented.
 * - `rejected`: shown to be wrong; kept only in audit reports, never shipped.
 */
export const verificationStatus = z.enum(['unverified', 'needs_review', 'verified', 'disputed', 'unknown', 'rejected']);

/**
 * Official ninja rank. Deliberately NOT a measure of strength: a genin with
 * Kage-level power is still a genin. `kage` is the village leader's rank —
 * the office itself (e.g. "Fifth Kazekage") is recorded as `position`.
 * ANBU is a unit, not a rank (see `unit`). `unknown` = not established.
 */
export const ninjaRank = z.enum(['academy-student', 'genin', 'chunin', 'tokubetsu-jonin', 'jonin', 'kage', 'none', 'unknown']);

/**
 * Story period a rank record covers. The original manga is `part-1`
 * (ch. 1–238, plus the Kakashi Gaiden flashback 239–244), `part-2`
 * (ch. 245–699) and `epilogue` (ch. 700). `before-series` is backstory shown
 * in flashback. `post-series` is everything after the original manga
 * (Blank Period, The Last, Naruto Gaiden, Boruto) and is never presented as
 * the character's state in the original story.
 */
export const storyPeriod = z.enum(['before-series', 'part-1', 'part-2', 'epilogue', 'post-series']);

export const rankRecord = z.object({
  rank: ninjaRank,
  period: storyPeriod,
  /** Office held in this period — authority, not rank ("Fifth Hokage", "Acting Hokage"). */
  position: z.string().min(1).optional(),
  /** Unit or corps served in (e.g. "ANBU"), when the source treats it as a rank. */
  unit: z.string().min(1).optional(),
  /** How the record is established. */
  basis: z.enum([
    'shown',            // promotion or rank shown/stated on the page
    'databook',         // stated in an official databook, not shown in a chapter
    'position',         // derived from an office the story shows them holding
    'not-promoted',     // the story establishes that no promotion happened
    'source-listing',   // only a secondary source's listing (e.g. a wiki infobox)
    'not-established',  // the story never states it
  ]),
  /** Which continuity establishes it. */
  continuity: canonType,
  verification: verificationStatus,
  /** Stable id used by the audit ledger and editorial decisions. */
  claim: z.string().min(1),
  note: z.string().min(1).optional(),
  /** Set only by an editorial decision (admin dashboard): who checked the primary source, and when. */
  reviewedBy: z.string().min(1).optional(),
  reviewedAt: z.string().optional(),
});

/**
 * Fact-level citation. `verified` means an editor checked the primary
 * material; `cross-checked` means a secondary source cites a specific
 * chapter/episode (e.g. a wiki footnote) and agrees with our data.
 */
export const citation = z.object({
  canon: canonType,
  chapter: z.number().int().min(1).max(700).optional(),
  pages: z.string().optional(),
  chapterTitle: z.string().optional(),
  episode: z.object({ series: animeSeries, episode: z.number().int().positive() }).optional(),
  /** Non-chapter works, e.g. "Itachi Shinden", "Third databook". */
  work: z.string().optional(),
  url: z.string().url().optional(),
  sourceTitle: z.string().optional(),
  verification: z.enum(['verified', 'cross-checked', 'needs-review', 'disputed', 'unverified']),
  confidence: z.enum(['high', 'medium', 'low']),
  note: z.string().optional(),
});

export const gated = <T extends z.ZodType>(value: T) => z.object({
  value,
  gate: spoilerGate.optional(),
  gateStatus: gateStatus.optional(),
  /** Where this single fact came from, when it differs from the entity's main source. */
  origin: z.enum(['curated', 'imported']).optional(),
  /** Fact-level evidence. Multiple when sources corroborate or disagree. */
  cites: z.array(citation).optional(),
});

export const entityRef = z.object({ kind: entityKind, id: slug });

/**
 * Editorial lifecycle. `rejected` records never reach a snapshot (they live
 * in import reports); everything else may ship, with UI disclosure.
 */
export const reviewStatus = z.enum(['imported', 'normalized', 'needs-review', 'reviewed', 'verified']);

export const sourceRef = z.object({
  work: z.string().min(1),
  locator: z.string().optional(),
  url: z.string().url().optional(),
  /** Identifier in the external system, e.g. "dattebayo:character:1293". */
  externalId: z.string().optional(),
  retrievedAt: z.string().optional(),
  licence: z.string().optional(),
});

export const provenance = z.object({
  sources: z.array(sourceRef).min(1),
  status: reviewStatus,
  confidence: z.enum(['high', 'medium', 'low']).optional(),
  /** Disagreements between sources that an editor should resolve. */
  conflicts: z.array(z.string()).optional(),
  updatedAt: z.string().optional(),
});

const entityBase = {
  id: slug,
  name: z.string().min(1),
  nameJp: z.string().optional(),
  romaji: z.string().optional(),
  tagline: z.string().min(1),
  element: elementKey,
  gate: spoilerGate.optional(),
  gateStatus: gateStatus.optional(),
  /** Evidence for the entity's own reveal point. */
  cites: z.array(citation).optional(),
  provenance,
};

export const relationship = z.object({
  target: entityRef,
  type: relationshipType,
  note: z.string().min(1),
  /** How the relationship reads from the target's side, e.g. "Older brother". */
  inverseNote: z.string().min(1).optional(),
  /** The bond no longer holds (e.g. a former teammate). */
  former: z.boolean().optional(),
  /** When it held, in story terms, e.g. "Part I" or "Third Shinobi World War". */
  period: z.string().optional(),
});

/** How a character relates to a technique. Never inferred from chakra nature alone. */
export const techniqueRole = z.enum(['created', 'learned', 'used', 'inherited', 'capable', 'associated']);

/** Chronological milestones; irst-* kinds separate visual, named and substantial debuts. */
export const milestoneKind = z.enum([
  'first-appearance', 'first-named', 'first-substantial', 'anime-debut',
  'birth', 'academy', 'graduation', 'promotion', 'joined', 'left', 'leader',
  'battle', 'betrayal', 'death', 'revival', 'revelation', 'return', 'other',
]);

export const profileSection = z.object({
  key: z.string().min(1),
  title: z.string().min(1),
  kanji: z.string().min(1),
  paragraphs: z.array(gated(z.string().min(1))),
});

export const characterSchema = z.object({
  ...entityBase,
  aliases: z.array(gated(z.string().min(1))),
  clan: gated(slug).optional(),
  village: gated(slug).optional(),
  affiliations: z.array(gated(z.object({ ref: entityRef, role: z.string().min(1) }))),
  occupations: z.array(gated(z.string().min(1))),
  natures: z.array(gated(natureKey)),
  /** May be empty for imported records — completeness is reported, never faked. */
  intro: z.array(gated(z.string().min(1))),
  sections: z.array(profileSection),
  /** Jutsu ids. The jutsu's "known users" list is derived from this. */
  techniques: z.array(gated(slug).extend({ role: techniqueRole.optional() })),
  relationships: z.array(gated(relationship)),
  events: z.array(gated(slug)),
  debut: spoilerGate,
  /** Identity facts (sex, species, birthday, blood type, status…), each gated and cited. */
  facts: z.array(gated(z.object({ label: z.string().min(1), value: z.string().min(1) }))).optional(),
  /** Chronology: debuts, deaths, revelations… each with its own gate and citations. */
  milestones: z.array(gated(z.object({ kind: milestoneKind, label: z.string().min(1), event: slug.optional() }))).optional(),
  /** Editorial weight: major profiles are held to a higher completeness bar. */
  importance: z.enum(['major', 'supporting', 'minor']).optional(),
  /**
   * Ninja rank over time — one record per period, each gated, cited and
   * carrying its own verification status. The single source for every rank
   * shown anywhere in the app (profile, Chronicle, battle cards, assistant).
   * Ranks never live in `occupations` or affiliation roles.
   */
  ranks: z.array(gated(rankRecord)).optional(),
});

/** A label/value fact (e.g. "Hand seals: none"), gated and cited like any other fact. */
const factRow = gated(z.object({ label: z.string().min(1), value: z.string().min(1) }));

export const jutsuSchema = z.object({
  ...entityBase,
  /** Other names the technique is known by (romanised Japanese, translations, nicknames). Also search terms. */
  aliases: z.array(gated(z.string().min(1))).optional(),
  classification: z.array(jutsuClass),
  rank: gated(z.string()).optional(),
  natures: z.array(natureKey),
  /** How the technique works: the spoiler-light lead. Longer write-ups go in `sections`. */
  description: z.array(gated(z.string().min(1))),
  /** Key facts: hand seals, range, creator, first use, canon notes… only what the story establishes. */
  facts: z.array(factRow).optional(),
  /** In-depth write-up under headings (history, variations, strengths and limits…), each paragraph gated. */
  sections: z.array(profileSection).optional(),
  /** Related techniques, clans or places. How each differs is explained in `sections`, never implied. */
  related: z.array(gated(entityRef)).optional(),
  simulation: z.enum(['rasengan', 'chidori']).optional(),
  /**
   * How the technique could be visualised or simulated (lab/3D planning).
   * Describes on-page appearance only — never invents mechanics the story doesn't show.
   */
  simulationProfile: z.object({
    form: z.enum(['sphere', 'blade', 'beam', 'projectile', 'wave', 'aura', 'construct', 'field', 'binding', 'illusion', 'sealing', 'transformation', 'summoning', 'body']),
    delivery: z.enum(['held', 'thrown', 'charge', 'area', 'static', 'contact', 'gaze']),
    scale: z.enum(['hand', 'body', 'building', 'landscape']),
    /** How suitable it is for a real-time particle/shader simulation. */
    potential: z.enum(['high', 'medium', 'low']),
    note: z.string().optional(),
  }).optional(),
});

/* ------------------------------------------------------------------ */
/* Living Timeline: historical eras and events                         */
/* ------------------------------------------------------------------ */

/** What kind of historical event this is. One per event; drives the category mark. */
export const historyCategory = z.enum([
  'war', 'battle', 'political', 'founding', 'clan', 'assassination', 'incident',
  'discovery', 'milestone', 'organization', 'turning-point', 'origin',
]);

/** A participant's part in an event — only what the story supports. */
export const participantRole = z.enum(['leader', 'initiator', 'participant', 'opponent', 'witness', 'victim', 'supporter', 'mediator']);

/**
 * Typed link from this event to another, read from this event's side:
 * "A caused B", "A triggered B", "A contributed to B", "A preceded B",
 * "A happened during B". `related` asserts no order at all.
 * Causal types are only used when the story supports the causation.
 */
export const eventLinkType = z.enum(['caused', 'triggered', 'contributed-to', 'preceded', 'during', 'related']);

/** How a claim stands: shown on the page, read from it, or an interpretation. */
export const claimBasis = z.enum(['canon', 'inference', 'interpretation', 'disputed']);

const para = gated(z.string().min(1));

export const historySchema = z.object({
  /** Events: what kind of event. Eras leave it out. */
  category: historyCategory.optional(),
  /** Editorial weight: major events are held to the full dossier. */
  scale: z.enum(['major', 'minor']).optional(),
  /** Continuities that support the core account (manga canon, anime-only, databook…). */
  canon: z.array(canonType).min(1),
  /** When, to the extent the story establishes it. Never an invented date. */
  when: z.array(para).optional(),
  /** The world before: political, social and personal conditions. */
  context: z.array(para).optional(),
  /** How it developed, in order. */
  origins: z.array(para).optional(),
  /** Eras: the major developments of the period. */
  developments: z.array(para).optional(),
  /** The event's own internal chronology. */
  stages: z.array(gated(z.object({
    title: z.string().min(1),
    text: z.string().min(1),
    /** confirmed = order shown in the story; inferred = order read from it; uncertain = placement unclear. */
    order: z.enum(['confirmed', 'inferred', 'uncertain']),
  }))).optional(),
  causes: z.array(gated(z.object({
    kind: z.enum(['direct', 'long-term', 'political', 'personal', 'ideological', 'circumstance']),
    text: z.string().min(1),
    basis: claimBasis,
  }))).optional(),
  consequences: z.array(gated(z.object({
    kind: z.enum(['political', 'social', 'military', 'relationships', 'leadership', 'generations', 'long-term']),
    text: z.string().min(1),
    basis: claimBasis,
  }))).optional(),
  significance: z.array(para).optional(),
  participants: z.array(gated(z.object({
    ref: entityRef,
    role: participantRole,
    /** Their position at the time and their part in the event. */
    note: z.string().min(1),
  }))).optional(),
  links: z.array(gated(z.object({
    target: slug,
    type: eventLinkType,
    nature: z.enum(['causal', 'consequential', 'political', 'chronological', 'ideological', 'organizational', 'personal', 'thematic']),
    explanation: z.string().min(1),
    basis: claimBasis,
  }))).optional(),
  /** Further exploration: every link says why it is worth following. */
  explore: z.array(gated(z.object({ ref: entityRef, reason: z.string().min(1) }))).optional(),
  /** The ideas a reader should leave with — used by lessons. */
  keyIdeas: z.array(para).optional(),
  /** Hand-written comprehension checks. `answer` indexes `options`. */
  checks: z.array(gated(z.object({
    skill: z.enum(['recall', 'chronology', 'causal', 'interpretation', 'relationship', 'comparison']),
    prompt: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(5),
    answer: z.number().int().nonnegative(),
    explain: z.string().min(1),
  }))).optional(),
});

/** Eras only: placement among the editorial periods of history. */
export const periodSchema = z.object({
  order: z.number().int(),
  /** Parent era id, for sub-periods. */
  parent: slug.optional(),
  /** Short label for the span, e.g. "Ends with the founding of Konoha". */
  span: z.string().min(1),
  /** How firm the era's boundaries are. Eras are editorial groupings. */
  boundaries: z.enum(['defined', 'approximate', 'editorial']),
  kanji: z.string().min(1),
  /** Scene used for the era cover when no artwork exists. */
  scene: z.string().optional(),
});

export const archiveSchema = z.object({
  ...entityBase,
  kind: z.enum(['clan', 'village', 'organization', 'location', 'event', 'era']),
  /** Spoiler-light lead: what this is and why it matters. */
  overview: z.array(gated(z.string().min(1))),
  facts: z.array(factRow),
  related: z.array(gated(entityRef)),
  /** Other names (e.g. "Hidden Leaf Village"). Also search terms. */
  aliases: z.array(gated(z.string().min(1))).optional(),
  /** In-depth write-up under headings (history, culture, abilities…), each paragraph gated. */
  sections: z.array(profileSection).optional(),
  era: z.string().optional(),
  /**
   * Events only: placement on the timeline. `order` only breaks ties — the
   * order shown comes from evidence (history.links) through
   * historical/chronology.ts. `dating` says what kind of time information
   * exists at all: an exact date, an approximate one, only relative order,
   * only the period, or nothing reliable.
   */
  chronology: z.object({
    order: z.number().int(),
    certainty: z.enum(['established', 'approximate', 'uncertain']),
    dating: z.enum(['exact', 'approximate', 'relative', 'within-period', 'unknown']).optional(),
    note: z.string().optional(),
  }).optional(),
  /** Eras only. */
  period: periodSchema.optional(),
  /** Events and eras: the historical dossier behind the Living Timeline. */
  history: historySchema.optional(),
});

/** Where an image sits in the UI. Covers (portrait, hero…) stand for the entity; the rest only appear in galleries. */
export const imageRole = z.enum(['portrait', 'hero', 'thumbnail', 'environment', 'banner', 'action', 'transformation', 'gallery']);

export const mediaAssetSchema = z.object({
  id: slug,
  entity: entityRef,
  /** Intended placement. */
  role: imageRole,
  status: z.enum(['approved', 'pending-licence', 'missing', 'rejected']),
  /** e.g. 'in-app only', 'no cropping', 'attribution on screen'. */
  restrictions: z.array(z.string()).optional(),
  uri: z.string().url().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  source: z.string().optional(),
  licence: z.string().optional(),
  attribution: z.string().optional(),
  /** Short description shown under gallery images and read by screen readers. */
  caption: z.string().optional(),
  /** Point to keep in frame when cropping, 0–1 from the top-left. */
  focus: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
  /** Dashboard composition override: fill the frame (cover) or show the whole picture (contain). Wins over the automatic framing rules. */
  fit: z.enum(['cover', 'contain']).optional(),
  /**
   * Visual spoiler gate. Without one, a cover image inherits its entity's gate;
   * an action, transformation or gallery image without one is treated as
   * unverified and only shown with spoiler protection off.
   */
  gate: spoilerGate.optional(),
  gateStatus: gateStatus.optional(),
});

export const snapshotSchema = z.object({
  /** Monotonic. The bundled snapshot is version 0. */
  version: z.number().int().nonnegative(),
  /**
   * Canon-correction revision the snapshot was built with. The app refuses
   * cached or published snapshots older than the bundle's revision, so a
   * correction can never be undone by a stale cache.
   */
  canonRevision: z.number().int().nonnegative().optional(),
  publishedAt: z.string(),
  characters: z.array(characterSchema),
  jutsu: z.array(jutsuSchema),
  archive: z.array(archiveSchema),
  assets: z.array(mediaAssetSchema),
});
