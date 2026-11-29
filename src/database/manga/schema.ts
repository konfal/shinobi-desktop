/**
 * The canonical chapter model for the Manga Archive and the Chapter Finder.
 *
 * One record per chapter is assembled from three layers, never duplicated:
 *  1. catalog    — number, verified title, part, arc, neighbours (all 700);
 *  2. editorial  — original written breakdowns authored in the admin
 *                  dashboard (`content/chapters.json`), validated here;
 *  3. evidence   — links derived at runtime from facts elsewhere in SHINOBI
 *                  that cite the chapter (milestones, timeline stages…).
 *
 * Search documents and embeddings are derived from the same record (see
 * features/manga/finder/documents.ts), so the archive and the Finder can
 * never disagree about what a chapter contains.
 *
 * Spoiler rule: a chapter is its own reveal point. An event inside it may be
 * gated later (e.g. an identity that is only revealed afterwards); nothing is
 * gated earlier than its chapter.
 */
import { z } from 'zod';

const slug = z.string().regex(/^[a-z0-9-]+$/, 'lowercase-kebab id');
const chapterNo = z.number().int().min(1).max(700);

/**
 * Editorial status of a written breakdown (a chapter without one is "missing").
 *  draft         being written; never shown to readers
 *  needs_review  written and validated, not yet checked by a person against the chapter
 *  verified      a named editor checked it against the chapter (lastVerifiedAt + verifiedBy)
 *  published     explicitly approved for readers after verification
 * Automated tooling may write draft or needs_review only.
 */
export const contentStatusValues = ['draft', 'needs_review', 'verified', 'published'] as const;
// Records written before the five-state model used 'review'.
export const contentStatus = z.preprocess((v) => (v === 'review' ? 'needs_review' : v), z.enum(contentStatusValues));

/** How a character relates to the chapter. These are deliberately not interchangeable. */
export const involvement = z.enum(['appears', 'mentioned', 'discussed', 'historicallyReferenced']);

/**
 * What the chapter does with an event.
 * - introduced: the event begins here.
 * - occurs:     the event happens primarily here.
 * - continues:  an event that began earlier develops here.
 * - resolved:   the event concludes here.
 * - referenced: the event is recalled, retold or mentioned, not depicted.
 */
export const eventRole = z.enum(['introduced', 'occurs', 'continues', 'resolved', 'referenced']);

export const eventType = z.enum([
  'battle', 'technique', 'revelation', 'conversation', 'death', 'revival', 'first-meeting', 'introduction',
  'training', 'decision', 'relationship', 'flashback', 'arrival', 'departure', 'mission', 'political', 'transformation', 'other',
]);

export const importance = z.enum(['minor', 'major', 'critical']);

/** Hides an identity until the reader reaches the chapter that reveals it ("the masked man" → a name). */
export const identityMask = z.object({
  characterId: slug,
  /** How the reader knows them before the reveal, e.g. "the masked man". */
  shownAs: z.string().min(1),
  revealedAt: chapterNo,
});

export const chapterEventSchema = z.object({
  id: slug,
  /** Short, scannable heading for the sequence. */
  title: z.string().min(3).max(90),
  /** Original summarised prose — what happens, never a transcription. */
  description: z.string().min(40).max(900),
  eventType,
  characterIds: z.array(slug),
  locationIds: z.array(slug).default([]),
  jutsuIds: z.array(slug).default([]),
  importance,
  eventRole,
  /** Groups the same event across chapters (e.g. "naruto-vs-pain"), enabling context/continuation answers. */
  threadId: slug.optional(),
  /** Defaults to the chapter. Never earlier than the chapter. */
  revealAt: chapterNo.optional(),
  masks: z.array(identityMask).optional(),
  /** What changes as a result, in one line. */
  consequence: z.string().min(10).max(300).optional(),
  /** Where the scene takes place, in words (e.g. "the bridge construction site"), when no location record exists. */
  setting: z.string().min(3).max(120).optional(),
  /** Other ways a reader might describe this moment ("Naruto's first shadow clones", "the scroll theft"). */
  keywords: z.array(z.string().min(2).max(80)).default([]),
});

export const chapterCharacterSchema = z.object({
  characterId: slug,
  involvement,
  /** Shown instead of the name before the identity is revealed. */
  mask: identityMask.omit({ characterId: true }).optional(),
});

export const relatedKind = z.enum([
  'continuation', 'earlier-context', 'later-consequence', 'same-event', 'same-character', 'same-battle', 'same-revelation', 'thematic',
]);

export const relatedChapterSchema = z.object({
  chapter: chapterNo,
  kind: relatedKind,
  note: z.string().min(5).max(200),
});

export const contentSourceSchema = z.object({
  name: z.string().min(1),
  url: z.string().url().optional(),
  accessDate: z.string().nullable().default(null),
  attribution: z.string().nullable().default(null),
  license: z.string().nullable().default(null),
  /** What this source was used for (e.g. "chapter number of Itachi's death"). */
  usedFor: z.string().optional(),
});

/** One authored chapter breakdown — the editorial layer. */
export const chapterContentSchema = z.object({
  number: chapterNo,
  /** Concise original explanation: what it is about, its central development, why it matters. */
  summary: z.string().min(60).max(900),
  events: z.array(chapterEventSchema).min(1),
  characters: z.array(chapterCharacterSchema),
  locationIds: z.array(slug).default([]),
  jutsuIds: z.array(slug).default([]),
  /** Narrative developments, each one line. */
  developments: z.array(z.string().min(10).max(300)).default([]),
  /** Why this chapter matters. Split so interpretation is never presented as canon. */
  significance: z.object({
    canon: z.string().min(20).max(600),
    interpretation: z.string().min(20).max(600).optional(),
  }),
  related: z.array(relatedChapterSchema).default([]),
  themes: z.array(z.string().min(2)).default([]),
  keywords: z.array(z.string().min(2)).default([]),
  /** 1 (routine) … 5 (series-defining). Must be defended by a critical/major event. */
  narrativeImportance: z.number().int().min(1).max(5),
  /** "quiet": a short or transitional chapter whose real content is one or two moments. Exempts it from the event-count floor. */
  pace: z.enum(['standard', 'quiet']).default('standard'),
  contentStatus,
  provenance: z.object({
    sources: z.array(contentSourceSchema).min(1),
    authoringMethod: z.enum(['original', 'edited', 'assisted']),
    lastVerifiedAt: z.string().nullable(),
    verifiedBy: z.string().optional(),
    notes: z.string().optional(),
  }),
  updatedAt: z.string().optional(),
});

export const chapterContentFileSchema = z.object({
  version: z.literal(1),
  /** Editorial guidelines version the records were written against (docs/MANGA_ARCHIVE.md). */
  guidelines: z.string(),
  chapters: z.array(chapterContentSchema),
});

export type ContentStatus = (typeof contentStatusValues)[number];
export type Involvement = z.infer<typeof involvement>;
export type EventRole = z.infer<typeof eventRole>;
export type EventType = z.infer<typeof eventType>;
export type Importance = z.infer<typeof importance>;
export type IdentityMask = z.infer<typeof identityMask>;
export type ChapterEvent = z.infer<typeof chapterEventSchema>;
export type ChapterCharacter = z.infer<typeof chapterCharacterSchema>;
export type RelatedKind = z.infer<typeof relatedKind>;
export type RelatedChapter = z.infer<typeof relatedChapterSchema>;
export type ContentSource = z.infer<typeof contentSourceSchema>;
export type ChapterContent = z.infer<typeof chapterContentSchema>;
export type ChapterContentFile = z.infer<typeof chapterContentFileSchema>;
export type ChapterContentInput = z.input<typeof chapterContentSchema>;
