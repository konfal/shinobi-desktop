import { z } from 'zod';

import { borutoGate, gatedText } from '../schema.ts';

/**
 * The Celestial Chronicle: the editorial layer of the Boruto timeline.
 *
 * An event's identity, gate, era, importance, sources, chronology and every
 * relationship (people, groups, places, causes and consequences) live on its
 * catalogue record (world.ts), in the one Boruto link system. This layer adds
 * only what a historical article needs on top: the written record, the roles
 * people played (keyed by the catalogue's own links), source references and
 * research provenance. A role can only be written for someone the catalogue
 * already links to the event (chronicle.test.ts), so the two never disagree.
 *
 * Every paragraph is gated like the rest of the catalogue: an article is shown
 * only once its event is unlocked, and anything it says about later chapters
 * carries that later gate.
 */

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

/** What kind of history an event is. Drives the label on cards and a filter. */
export const chronicleCategory = z.enum(['conflict', 'revelation', 'upheaval', 'mission', 'origin', 'aftermath']);

/**
 * How precisely a reference is pinned.
 * - `chapter`: the chapter is named by its own title or stated outright in the source.
 * - `volume`: the source places the development within a volume, not a chapter:
 *   the range shown is that volume's chapters.
 */
export const precision = z.enum(['chapter', 'volume']);

/** How far a claim has been checked. Shown in the article's source section and in the audit. */
export const verification = z.enum([
  /** Checked against the published chapter or episode listing. */
  'listed',
  /** Read only in a secondary summary of the listing, or from one source with no second to confirm it. */
  'partial',
  /** Not yet checked. Never displayed as fact. */
  'unverified',
]);

export const chapterRef = z.object({
  /** Original manga chapters (1–80) or Two Blue Vortex chapters (counted from 1). */
  series: z.enum(['manga', 'tbv']),
  from: z.number().int().min(1),
  to: z.number().int().min(1).optional(),
  /** What happens there, in a few words. */
  note: z.string().min(1),
  precision,
  status: verification,
  gate: borutoGate.optional(),
  /**
   * What the chapter is cited for, when the editor states it (see
   * chapters/schema.ts ReferenceKind). Left out, it is read from the note
   * only when the note says it outright.
   */
  kind: z.enum(['introduction', 'explanation', 'limitation', 'development', 'revelation', 'moment']).optional(),
});

export const episodeRef = z.object({
  from: z.number().int().min(1).max(293),
  to: z.number().int().min(1).max(293).optional(),
  note: z.string().min(1),
  /** How the episodes relate to the manga. */
  treatment: z.enum(['adaptation', 'expanded', 'original']),
  status: verification,
  gate: borutoGate.optional(),
});

/** Research provenance for one source consulted for this event. */
export const sourceCheck = z.object({
  /** Key in the source register (sources.ts). */
  source: slug,
  /** What was checked there. */
  covers: z.string().min(1),
  status: verification,
});

/** A role written for someone (or some group, or place) that the catalogue links to the event. */
export const roleNote = z.object({
  id: slug,
  /** A few words, shown under the name. */
  role: z.string().min(1),
  /** Who they are, what they did and what it changed for them. */
  text: z.array(gatedText).optional(),
  gate: borutoGate.optional(),
});

/** People without a Boruto entry yet: named in the article, not linked, listed in the audit. */
export const unlinkedFigure = z.object({ name: z.string().min(1), role: z.string().min(1), gate: borutoGate.optional() });

export const cause = z.object({
  kind: z.enum(['immediate', 'long-term', 'motivation', 'circumstance']),
  text: z.string().min(1),
  /** True when this is the Chronicle's reading of the story rather than something it states. */
  interpretation: z.boolean().optional(),
  gate: borutoGate.optional(),
});

export const concept = z.object({
  term: z.string().min(1),
  /** The Boruto entry that explains it fully, when there is one. */
  id: slug.optional(),
  text: z.string().min(1),
  gate: borutoGate.optional(),
});

export const chronicleArticle = z.object({
  /** The catalogue event this article belongs to. */
  id: slug,
  category: chronicleCategory,
  /** The lead under the title: what happened and why it matters, in two or three sentences. */
  summary: z.array(gatedText).min(1),
  background: z.array(gatedText).min(1),
  /** The account, in chronological subsections. */
  happened: z.array(z.object({ heading: z.string().min(1), text: z.array(gatedText).min(1), gate: borutoGate.optional() })).min(1),
  /** Roles for the people the catalogue links to the event. */
  people: z.array(roleNote).optional(),
  /** Roles for the organisations, clans and teams linked to the event. */
  groups: z.array(roleNote).optional(),
  /** Why each place linked to the event mattered. */
  places: z.array(roleNote).optional(),
  others: z.array(unlinkedFigure).optional(),
  causes: z.array(cause).optional(),
  consequences: z.array(gatedText).optional(),
  significance: z.array(gatedText).min(1),
  concepts: z.array(concept).optional(),
  takeaways: z.array(gatedText).min(1),
  references: z.object({
    chapters: z.array(chapterRef).optional(),
    episodes: z.array(episodeRef).optional(),
    /** Films, novels and other material, in words (no numbering to verify). */
    other: z.array(z.object({ work: z.string().min(1), note: z.string().min(1), gate: borutoGate.optional() })).optional(),
    /** Where the anime and the manga differ, said plainly. */
    differences: z.array(gatedText).optional(),
  }),
  provenance: z.array(sourceCheck).min(1),
  /** Open questions and what still needs checking. Shown in the audit, never in the app. */
  research: z.array(z.string().min(1)).optional(),
});

export type ChronicleCategory = z.infer<typeof chronicleCategory>;
export type ChapterRef = z.infer<typeof chapterRef>;
export type EpisodeRef = z.infer<typeof episodeRef>;
export type Verification = z.infer<typeof verification>;
export type RoleNote = z.infer<typeof roleNote>;
export type ChronicleArticle = z.infer<typeof chronicleArticle>;

export const CATEGORY_LABEL: Record<ChronicleCategory, string> = {
  conflict: 'Conflict',
  revelation: 'Revelation',
  upheaval: 'Upheaval',
  mission: 'Mission',
  origin: 'Beginnings',
  aftermath: 'Aftermath',
};
