import { z } from 'zod';

import { chapterRef, episodeRef, sourceCheck } from '../chronicle/schema.ts';
import { borutoGate } from '../schema.ts';

/**
 * Dossiers: the long-form knowledge layer of the Boruto encyclopedia.
 *
 * A catalogue record (characters.ts, abilities.ts, world.ts…) holds identity,
 * the short lead, gates, facts and every relationship. A dossier adds the
 * depth a reader needs to *understand* the subject — a person's life by
 * phase, how a power actually works, how an organisation is built — in
 * sections chosen for the subject's kind. It never declares relationships
 * of its own: those stay in the one link system, so the network, rosters and
 * connections never disagree with the prose.
 *
 * Events have their own editorial layer (the Chronicle) and never get a
 * dossier.
 *
 * Every paragraph is gated like the rest of the catalogue. A paragraph is
 * shown only once its entry is unlocked, and anything it says about later
 * chapters carries that later gate (dossiers.test.ts checks both, and the
 * catalogue's spoiler sentinels read dossier text too).
 */

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

/**
 * Where a paragraph's information comes from, when that is not simply the
 * manga. Anime-only and anime-expanded material is labelled in the app so it
 * is never silently merged into the manga's story.
 */
export const continuity = z.enum(['manga', 'tbv', 'anime', 'anime-only', 'anime-expanded', 'novel', 'movie', 'databook']);

export const dossierParagraph = z.object({
  text: z.string().min(1),
  gate: borutoGate.optional(),
  /** Optional desktop subtopic. It inherits this paragraph’s visibility. */
  topic: z.string().min(1).optional(),
  /** Display only matching, already visible catalogue connections. */
  related: z.array(slug).optional(),
  continuity: continuity.optional(),
  /**
   * True when this is the dossier's reading of the story rather than
   * something the story states (a motive, a pattern). Shown with a marker.
   */
  interpretation: z.boolean().optional(),
});

/**
 * The knowledge dimensions a section can cover. Which ones a subject needs
 * depends on its kind (see completeness.ts); a section is written only when
 * there is something real to say.
 */
export const dimension = z.enum([
  // People
  'background', 'biography', 'personality', 'appearance', 'abilities', 'evolution', 'relationships',
  // Powers, tools and concepts
  'origin', 'mechanics', 'capabilities', 'limitations', 'variations', 'users',
  // Groups
  'objectives', 'structure', 'membership', 'operations', 'resources', 'history',
  // Everyone
  'significance', 'mysteries',
]);

export const dossierPart = z.object({
  heading: z.string().min(1),
  gate: borutoGate.optional(),
  text: z.array(dossierParagraph).min(1),
});

export const dossierSection = z.object({
  dimension,
  title: z.string().min(1),
  gate: borutoGate.optional(),
  /** Paragraphs before any parts. */
  text: z.array(dossierParagraph).optional(),
  /** Sub-sections, in order (a life by phase, a group's history by period). */
  parts: z.array(dossierPart).optional(),
}).refine((s) => (s.text?.length ?? 0) + (s.parts?.length ?? 0) > 0, 'a section needs text or parts');

/** Editorial completeness, kept apart from factual verification. */
export const completenessLevel = z.enum(['missing', 'minimal', 'partial', 'substantial', 'comprehensive']);

export const dossier = z.object({
  /** The catalogue record this dossier belongs to. */
  id: slug,
  sections: z.array(dossierSection).min(1),
  references: z.object({
    chapters: z.array(chapterRef).optional(),
    episodes: z.array(episodeRef).optional(),
    other: z.array(z.object({ work: z.string().min(1), note: z.string().min(1), gate: borutoGate.optional() })).optional(),
    /** Where the anime and the manga differ, said plainly. */
    differences: z.array(dossierParagraph).optional(),
  }),
  /** Which sources were consulted, and for what (keys of the Chronicle's source register). */
  provenance: z.array(sourceCheck).min(1),
  review: z.object({
    /** The editor's judgement of how complete the dossier is. Caps the computed score. */
    completeness: completenessLevel,
    /** ISO date of the last research pass. */
    reviewed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    /** What is known to be missing. Listed in the manifest; never shown in the app. */
    gaps: z.array(z.string().min(1)).optional(),
  }),
  /** Open questions and conflicting accounts. Audit only, never shown in the app. */
  research: z.array(z.string().min(1)).optional(),
});

export type Continuity = z.infer<typeof continuity>;
export type DossierParagraph = z.infer<typeof dossierParagraph>;
export type Dimension = z.infer<typeof dimension>;
export type DossierPart = z.infer<typeof dossierPart>;
export type DossierSection = z.infer<typeof dossierSection>;
export type CompletenessLevel = z.infer<typeof completenessLevel>;
export type Dossier = z.infer<typeof dossier>;
