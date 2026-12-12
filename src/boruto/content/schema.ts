import { z } from 'zod';

/**
 * Boruto universe content model.
 *
 * The Naruto snapshot (src/database/schema.ts) is built around the original
 * manga: its spoiler gates are chapter numbers 1–700 and its citations are
 * capped at chapter 700. Boruto needs three independent progress tracks
 * (anime, manga, Two Blue Vortex), so its records live in their own small
 * catalogue instead of bending that schema.
 *
 * Identity is NOT duplicated: a person or place that also exists in the
 * Naruto archive carries `canonical`, a reference to that one record (e.g.
 * Boruto → character:boruto-uzumaki). The Boruto record holds only what is
 * specific to this universe and era: its own summary, gates, links and
 * image slots. Boruto-only people and things (Kawaki, Karma, Kara) have no
 * canonical record.
 */

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'ids are lowercase kebab-case slugs');

/** What an entry is. Drives its archive category, image slot and detail layout. */
export const borutoKind = z.enum([
  'character', 'ability', 'clan', 'organization', 'team', 'village', 'location', 'event', 'era', 'artifact',
]);

/** Ability families. Each has its own detail layout; Karma is not forced into the jutsu shape. */
export const abilityType = z.enum([
  'jutsu', 'dojutsu', 'karma', 'kekkei-genkai', 'tool', 'otsutsuki', 'transformation', 'summoning',
  /** Powers the story gives a user without placing them in a family (Eida's charm, Code's Claw Marks…). */
  'special',
]);

/** Where an entry is shown: the media the information comes from. */
export const borutoSource = z.enum(['manga', 'anime', 'tbv', 'anime-only', 'novel', 'movie', 'databook']);

/** Editorial story periods of the Boruto era, in order (see eras.ts for their boundaries). */
export const borutoEra = z.enum(['new-generation', 'chunin-exams', 'kara', 'code', 'two-blue-vortex']);

/**
 * When something is revealed, per medium. A value is the chapter/episode
 * AFTER which the reader may see it; Two Blue Vortex chapters are counted
 * separately. A medium left out means "not revealed through that medium"
 * (for example, no anime gate on material the anime never adapted, or where
 * the episode is not verified). No gate at all = the series' premise.
 *
 * Gates are set at the END of the manga volume (or a safe episode after the
 * arc) that reveals the fact, so they can be late but never early.
 */
export const borutoGate = z.object({
  manga: z.number().int().min(1).max(80).optional(),
  anime: z.number().int().min(1).max(293).optional(),
  tbv: z.number().int().min(1).optional(),
});

export const gatedText = z.object({ text: z.string().min(1), gate: borutoGate.optional() });

/** Relationship between two Boruto entries, read from the entry that holds it. */
export const linkType = z.enum([
  'family', 'teammate', 'mentor', 'student', 'rival', 'ally', 'opponent',
  'member', 'leader', 'founder', 'user', 'bearer', 'origin', 'located-in', 'participant', 'related',
  /**
   * Between two events, read like every link from the declaring side:
   * `{ to: B, type: 'cause' }` on A says B led to A; `consequence` says A led to B.
   */
  'cause', 'consequence',
]);

export const borutoLink = z.object({
  to: slug,
  type: linkType,
  /** Why the link exists, in a few words. Every link must say what it rests on. */
  note: z.string().min(1),
  gate: borutoGate.optional(),
});

export const borutoFact = z.object({ label: z.string().min(1), value: z.string().min(1), gate: borutoGate.optional() });

export const borutoEntrySchema = z.object({
  id: slug,
  kind: borutoKind,
  name: z.string().min(1),
  nameJp: z.string().optional(),
  /** Other names, also search terms. Gated: an alias can be a spoiler. */
  aliases: z.array(z.object({ value: z.string().min(1), gate: borutoGate.optional() })).optional(),
  /** Placeholder mark until artwork is uploaded: one or two kanji chosen for meaning, or a geometric sign. */
  kanji: z.string().min(1).max(3),
  /** What the kanji means, read to screen readers and shown under large placeholders. */
  kanjiMeaning: z.string().min(1),
  /** One spoiler-light line. Shown on cards and search results. */
  tagline: z.string().min(1),
  /** The lead: what this is and why it matters, paragraph by paragraph, each gated. */
  overview: z.array(gatedText.extend({ topic: z.string().min(1).optional() })).min(1),
  facts: z.array(borutoFact).optional(),
  links: z.array(borutoLink).optional(),
  /** The same person/place in the Naruto archive (one identity across universes). */
  canonical: z.object({ kind: z.enum(['character', 'jutsu', 'clan', 'village', 'organization', 'location', 'event', 'era']), id: slug }).optional(),
  era: borutoEra.optional(),
  sources: z.array(borutoSource).min(1),
  gate: borutoGate.optional(),
  importance: z.enum(['major', 'supporting', 'minor']).optional(),
  /** Abilities only. */
  ability: z.object({
    type: abilityType,
    /** Classification rows (rank, nature, range, form…); only what the story establishes. */
    profile: z.array(borutoFact).optional(),
    /** How it works, step by step (Karma, tools). */
    mechanism: z.array(gatedText).optional(),
    /** Known costs and limits. Never invented. */
    limits: z.array(gatedText).optional(),
  }).optional(),
  /** Events only: placement on the Boruto timeline. `order` follows story order. */
  chronology: z.object({
    order: z.number().int(),
    /** What kind of time information exists. */
    dating: z.enum(['story-order', 'approximate', 'flash-forward']),
    when: z.string().min(1),
  }).optional(),
  /**
   * Places only. The Atlas is the one shared world map (src/features/atlas):
   * a place is drawn where the map's own record of it sits, never at
   * coordinates of its own. `atlas` names that record; it defaults to the
   * canonical id, so Konoha in Boruto IS Konoha on the map. A Boruto-only
   * place the map does not know yet is listed but not drawn.
   */
  place: z.object({
    region: z.string().min(1),
    atlas: slug.optional(),
  }).optional(),
});

export type BorutoKind = z.infer<typeof borutoKind>;
export type AbilityType = z.infer<typeof abilityType>;
export type BorutoSource = z.infer<typeof borutoSource>;
export type BorutoEra = z.infer<typeof borutoEra>;
export type BorutoGate = z.infer<typeof borutoGate>;
export type GatedText = z.infer<typeof gatedText>;
export type BorutoLink = z.infer<typeof borutoLink>;
export type BorutoLinkType = z.infer<typeof linkType>;
export type BorutoFact = z.infer<typeof borutoFact>;
export type BorutoEntry = z.infer<typeof borutoEntrySchema>;
