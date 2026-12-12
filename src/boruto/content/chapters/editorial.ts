import { z } from 'zod';

import type { BorutoKind } from '../schema.ts';

import type { ChapterSeries } from './schema.ts';

/**
 * The editorial layer of a Boruto chapter: what SHINOBI writes about the
 * chapter itself (its overview, key developments, why it matters, where it
 * sits in the story) and the entities it links to, each with the nature of
 * the link and a line saying why.
 *
 * It sits on top of the generated chapter index (chapters.generated.ts:
 * numbers, titles, volumes, arcs, dates) and next to the reverse index of
 * citations (citations.ts: what other records say happens here). It never
 * repeats either: no titles, volumes or dates live here.
 *
 * Source of truth: editorial.json (written by the content dashboard and by
 * hand), mirrored into editorial.generated.ts by
 * `npm run content:boruto-chapter-editorial` so the app and Node share one
 * import. Status and provenance stay internal: the reader app shows a record
 * only once it is verified or published, and never says which.
 */

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'ids are lowercase kebab-case slugs');
const gate = z.object({
  manga: z.number().int().min(1).max(80).optional(),
  anime: z.number().int().min(1).max(293).optional(),
  tbv: z.number().int().min(1).optional(),
});

/**
 * Where a record is in the editorial workflow.
 *  draft         being written; never shown, not even in development builds
 *  researched    written from the sources listed, not yet checked against the chapter by a person
 *  needs_review  a problem was found (a fact, a gate, a link); fix before verifying
 *  verified      a named editor checked it against the chapter
 *  published     approved for readers
 * Readers see verified and published records. Development builds also show
 * researched ones so the page can be checked on a device.
 */
export const editorialStatusValues = ['draft', 'researched', 'needs_review', 'verified', 'published'] as const;
export const editorialStatus = z.enum(editorialStatusValues);
export type EditorialStatus = (typeof editorialStatusValues)[number];

/**
 * How an entity relates to the chapter. Deliberately not interchangeable:
 *   people, groups and places  central · introduced · appears · mentioned
 *   abilities and tools        used · explained · introduced · mentioned
 *   events                     begins · continues · turning-point · concludes
 * `introduced` means the chapter is the entity's first appearance in the
 * manga; `mentioned` means it is talked about but not shown.
 */
export const linkRoleValues = ['central', 'introduced', 'appears', 'mentioned', 'used', 'explained', 'begins', 'continues', 'turning-point', 'concludes'] as const;
export const linkRole = z.enum(linkRoleValues);
export type LinkRole = (typeof linkRoleValues)[number];

export const ROLES_FOR: Record<BorutoKind, readonly LinkRole[]> = {
  character: ['central', 'introduced', 'appears', 'mentioned'],
  clan: ['central', 'introduced', 'appears', 'mentioned'],
  organization: ['central', 'introduced', 'appears', 'mentioned'],
  team: ['central', 'introduced', 'appears', 'mentioned'],
  village: ['central', 'introduced', 'appears', 'mentioned'],
  location: ['central', 'introduced', 'appears', 'mentioned'],
  era: ['central', 'mentioned'],
  ability: ['used', 'explained', 'introduced', 'mentioned'],
  artifact: ['used', 'explained', 'introduced', 'mentioned'],
  event: ['begins', 'continues', 'turning-point', 'concludes'],
};

export const editorialLink = z.object({
  /** Catalogue id (src/boruto/content/catalogue.ts). */
  id: slug,
  role: linkRole,
  /** Why the entity is on this page: what it does or what happens to it here. One sentence, original. */
  note: z.string().min(12).max(200),
  /** Only when the link itself reveals something later than the chapter (rare). Never earlier than the chapter. */
  gate: gate.optional(),
});

export const editorialSource = z.object({
  name: z.string().min(1),
  url: z.string().url().optional(),
  /** official: the publisher (MANGA Plus, VIZ, Shueisha). secondary: wikis, encyclopaedias, reviews. */
  kind: z.enum(['official', 'secondary']),
  /** What it was used for, in a few words ("chapter events", "title"). */
  usedFor: z.string().min(1),
  /** ISO date the source was read. */
  accessed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

/** A sentence about what follows the chapter. Opens only once the reader has reached `gate`. */
export const gatedLine = z.object({ text: z.string().min(12).max(320), gate });

/* ------------------------------------------------------------------ */
/* The story: a chapter told as a sequence of moments                  */
/* ------------------------------------------------------------------ */

/**
 * What a moment is, narratively. A classification for the editor and a quiet
 * label for the reader, never a required sequence: a chapter uses the few
 * that fit it.
 */
export const momentTypeValues = [
  'opening', 'introduction', 'encounter', 'conversation', 'decision', 'conflict', 'action',
  'tactics', 'revelation', 'turning-point', 'consequence', 'resolution', 'closing',
] as const;
export const momentType = z.enum(momentTypeValues);
export type MomentType = (typeof momentTypeValues)[number];

/**
 * Where a moment sits in time relative to the chapter's present. The order
 * of `moments` is always the order the manga shows them in; `frame` only
 * says that a moment steps out of the present (a flash-forward, a memory),
 * so the page can say so instead of silently reordering events.
 */
export const momentFrameValues = ['present', 'flash-forward', 'flashback', 'parallel'] as const;
export const momentFrame = z.enum(momentFrameValues);
export type MomentFrame = (typeof momentFrameValues)[number];

/**
 * How firmly a line of analysis rests on the manga. The same reader-facing
 * classes Battle Intelligence uses:
 *   explicit        shown or said on the page
 *   supported       not stated, but follows from what is shown
 *   interpretation  a reading of the scene; labelled as such
 */
export const evidenceValues = ['explicit', 'supported', 'interpretation'] as const;
export const evidence = z.enum(evidenceValues);
export type Evidence = (typeof evidenceValues)[number];

/** One point of "Look closer". A point that relies on a later chapter carries that chapter's gate. */
export const deeperPoint = z.object({
  text: z.string().min(30).max(600),
  evidence,
  gate: gate.optional(),
});

/** A canonical record in one moment: the same ids and relationships as the chapter's own links. */
export const momentLink = z.object({
  id: slug,
  role: linkRole,
  gate: gate.optional(),
});

/**
 * Where a moment's facts come from. Internal: shown to editors, never to
 * readers. `source` is the index of an entry in the record's `sources`.
 *   checked        an editor compared the moment with the chapter
 *   corroborated   two independent sources agree
 *   single-source  one secondary source only
 */
export const momentSource = z.object({
  source: z.number().int().min(0),
  /** Where in the source (a section, page range or chapter reference). */
  where: z.string().min(1).max(160).optional(),
  /** What the source supports, in a few words. */
  supports: z.string().min(3).max(240),
  verification: z.enum(['checked', 'corroborated', 'single-source']),
});

/** Frame proportions a visual slot asks for (width:height). */
export const aspectValues = ['21:9', '16:9', '3:2', '4:3', '1:1', '4:5'] as const;
export const aspectRatio = z.enum(aspectValues);
export type AspectRatio = (typeof aspectValues)[number];
export const aspectNumber = (a: AspectRatio): number => { const [w, h] = a.split(':').map(Number); return w! / h!; };

/**
 * A picture a moment would benefit from. The slot is the request (what to
 * show, why, in what frame); the picture itself is a file in the shared image
 * registry under the chapter's reserved key (chapterArt.ts), uploaded,
 * framed and indexed by the image dashboard. Local art requires an open slot gate and a bundled file.
 */
export const imageSlot = z.object({
  kind: z.literal('image'),
  /** Unique in the chapter; the asset id is `<chapter>-<key>` (e.g. nng-1-flash-forward-scene). */
  key: slug,
  purpose: z.enum(['scene', 'character', 'ability', 'location']),
  /** What the picture must show and why it helps. Read by the editor looking for it. */
  brief: z.string().min(40).max(600),
  /** The subject in a few words ("Boruto and his opponent above the ruined village"). */
  subject: z.string().min(4).max(160),
  /** Required composition ("wide; both figures; the Hokage Rock visible"). */
  composition: z.string().min(4).max(240),
  aspect: aspectRatio,
  /** cover: fill the frame around the focal point; contain: the whole picture on the frame's surface. */
  fit: z.enum(['cover', 'contain']),
  /** Opens later than the chapter when the picture shows something the chapter does not yet reveal. Never earlier. */
  gate: gate.optional(),
  /** Optional screen-reader description of the uploaded picture. */
  alt: z.string().min(8).max(240).optional(),
  /** The editor's decision on the uploaded picture for this placement. Absent while no decision was made. */
  review: z.object({
    state: z.enum(['approved', 'rejected']),
    by: z.string().min(1),
    at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    note: z.string().max(300).optional(),
  }).optional(),
});

/**
 * An original explanatory diagram, drawn by the app from data:
 *   chain      cause → effect, two to four steps
 *   structure  the chapter's own shape: which moments step out of the present (computed, no data)
 */
export const diagramSlot = z.object({
  kind: z.literal('diagram'),
  key: slug,
  diagram: z.enum(['chain', 'structure']),
  /** A short heading for the diagram. */
  title: z.string().min(4).max(80),
  steps: z.array(z.object({ label: z.string().min(2).max(40), text: z.string().min(6).max(160) })).min(2).max(4).optional(),
  gate: gate.optional(),
});

export const visualSlot = z.discriminatedUnion('kind', [imageSlot, diagramSlot]);
export type ImageSlot = z.infer<typeof imageSlot>;
export type DiagramSlot = z.infer<typeof diagramSlot>;
export type VisualSlot = z.infer<typeof visualSlot>;

/**
 * One meaningful development of the chapter: what happens (always shown),
 * what makes it understandable (one tap), and what a closer reader might
 * notice (optional). Moments are listed in the order the manga shows them.
 */
export const storyMoment = z.object({
  /** Stable within the chapter; never reused. The moment's full id is `<chapter>:<key>`. Reordering never changes it. */
  key: slug,
  /** Short and specific; says what develops without giving away how. */
  title: z.string().min(4).max(64),
  type: momentType,
  /** Absent means the chapter's present. */
  frame: momentFrame.optional(),
  /** Where and when, in a few words ("Konoha, the Hokage's office"). */
  scene: z.string().min(3).max(80).optional(),
  /** When the moment happens in the story's own chronology, when that differs from where the chapter shows it. */
  chronology: z.string().min(12).max(240).optional(),
  /** Layer 1: what happens, who, what they do, what changes. One to three short paragraphs. */
  essential: z.array(z.string().min(40).max(520)).min(1).max(3),
  /** Layer 2: why it happens; what an unfamiliar reader needs to follow it. */
  context: z.array(z.string().min(40).max(520)).max(2).optional(),
  /** Show layer 2 without a tap, when the scene cannot be followed without it. */
  contextOpen: z.boolean().optional(),
  /** Layer 3: implications, motivation, foreshadowing, each with its evidence class. */
  deeper: z.array(deeperPoint).max(4).optional(),
  /** Layer 4: the canonical records this moment involves. */
  links: z.array(momentLink).max(8).optional(),
  visuals: z.array(visualSlot).max(2).optional(),
  sources: z.array(momentSource).max(6).optional(),
  /** Internal research notes. Dashboard only. */
  research: z.array(z.string().min(1)).optional(),
});
export type StoryMoment = z.infer<typeof storyMoment>;
export type MomentLink = z.infer<typeof momentLink>;

/**
 * Orients the reader before the story: where the chapter begins, the
 * situation, who is involved, what is at stake. Two to four sentences that
 * neither repeat the title nor give away the chapter.
 */
export const chapterIntro = z.object({
  text: z.string().min(80).max(600),
  /** A few people worth knowing before reading on (catalogue character ids). */
  people: z.array(slug).max(4).optional(),
});

export const chapterEditorial = z.object({
  /** Chapter id: `nng-12` / `tbv-12`. */
  id: z.string().regex(/^(nng|tbv)-\d+$/),
  status: editorialStatus,
  /** What happens, in two to four sentences. Original prose; never a transcription. */
  summary: z.string().min(80).max(700),
  /** Further paragraphs, shown on request. */
  more: z.array(z.string().min(40).max(700)).max(3).optional(),
  /** The few developments that matter most, in story order. */
  developments: z.array(z.string().min(12).max(220)).min(1).max(5),
  /** Why the chapter matters in the wider story. Left out when it does not stand out. */
  significance: z.string().min(40).max(400).optional(),
  context: z.object({
    /** What leads into the chapter (earlier chapters only). */
    before: z.string().min(20).max(320).optional(),
    /** What it leads to, each line gated at the chapter that shows it. */
    after: z.array(gatedLine).max(3).optional(),
  }).optional(),
  links: z.array(editorialLink).max(24),
  /** The chapter introduction, shown before the story. */
  intro: chapterIntro.optional(),
  /**
   * The story, in the order the manga shows it. A chapter with moments shows
   * the introduction and the story in place of the summary and key
   * developments; one without keeps its overview.
   */
  moments: z.array(storyMoment).max(16).optional(),
  /** Keep an existing overview available while its new story awaits review. */
  storyDraft: z.literal(true).optional(),
  sources: z.array(editorialSource).min(1),
  /** Open questions and what still needs checking. Dashboard only. */
  research: z.array(z.string().min(1)).optional(),
  verifiedBy: z.string().min(1).optional(),
  lastVerifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const editorialFile = z.object({
  version: z.literal(1),
  chapters: z.array(chapterEditorial),
});

export type ChapterEditorial = z.infer<typeof chapterEditorial>;
export type EditorialLink = z.infer<typeof editorialLink>;
export type EditorialFile = z.infer<typeof editorialFile>;
export type EditorialSource = z.infer<typeof editorialSource>;

/** The series a chapter id belongs to. */
export const seriesOfId = (id: string): ChapterSeries => (id.startsWith('tbv-') ? 'tbv' : 'manga');
