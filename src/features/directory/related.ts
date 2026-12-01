import type { EntityKind, EntityRef } from '../../database/types.ts';
import { normalize } from '../search/search.ts';

/**
 * Contextual discovery: which SHINOBI experiences can say more about a given
 * record. Used by profiles and archive records ("Across SHINOBI"), by global
 * search (for "Kakashi's history", "chapters with Gaara", "where is Suna") and
 * by Home ("Pick up the thread").
 *
 * Pure: the caller states what exists for this record (is the character in
 * the Chronicle roster? is the place on the Atlas?) and only offers records
 * the reader may already see, so nothing here can leak a spoiler or point at
 * a screen with nothing to show.
 */

export type RelatedTopic = 'chronicle' | 'manga' | 'network' | 'atlas' | 'appearances' | 'timeline';

export interface RelatedLink {
  topic: RelatedTopic;
  /** Registry feature this opens. */
  featureId: string;
  label: string;
  caption: string;
  /** A real route, with query string where needed. */
  href: string;
  /** Opening Character Appearances also adds this character to the comparison. */
  appearancesPick?: string;
}

export interface RelatedContext {
  ref: EntityRef;
  name: string;
  /** The character has a Chronicle (roster). */
  inChronicle?: boolean;
  /** The place is drawn on the World Atlas. */
  onAtlas?: boolean;
}

const enc = encodeURIComponent;

export function relatedExperiences(ctx: RelatedContext): RelatedLink[] {
  const { ref, name } = ctx;
  const out: RelatedLink[] = [];
  if (ref.kind === 'character') {
    if (ctx.inChronicle) {
      out.push({ topic: 'chronicle', featureId: 'chronicle', label: `${name}’s Chronicle`, caption: 'Their journey as a story, in order', href: `/chronicle/${enc(ref.id)}` });
    }
    out.push({ topic: 'manga', featureId: 'manga-browse', label: 'Manga chapters', caption: `Chapters where ${name} appears`, href: `/manga/browse?character=${enc(ref.id)}` });
    out.push({ topic: 'network', featureId: 'network', label: 'Relationship network', caption: `Follow ${name}’s bonds`, href: `/network/${enc(ref.id)}` });
    out.push({ topic: 'timeline', featureId: 'timeline-explorer', label: 'On the timeline', caption: `Events ${name} takes part in`, href: `/timeline/explore?kind=character&id=${enc(ref.id)}` });
    out.push({ topic: 'appearances', featureId: 'appearances', label: 'Chapter appearances', caption: `How many chapters ${name} appears in, compared`, href: '/appearances', appearancesPick: ref.id });
  }
  if (ref.kind === 'village' || ref.kind === 'location') {
    if (ctx.onAtlas) {
      out.push({ topic: 'atlas', featureId: 'world-atlas', label: 'On the World Atlas', caption: `See ${name} on the map`, href: `/world?focus=${enc(ref.id)}` });
    }
    out.push({ topic: 'manga', featureId: 'manga-browse', label: 'Manga chapters', caption: `Chapters set in ${name}`, href: `/manga/browse?location=${enc(ref.id)}` });
    out.push({ topic: 'timeline', featureId: 'timeline-explorer', label: 'On the timeline', caption: `Events at ${name}`, href: `/timeline/explore?kind=${ref.kind}&id=${enc(ref.id)}` });
  }
  if (ref.kind === 'clan' || ref.kind === 'organization') {
    out.push({ topic: 'timeline', featureId: 'timeline-explorer', label: 'On the timeline', caption: `Events the ${name} take part in`, href: `/timeline/explore?kind=${ref.kind}&id=${enc(ref.id)}` });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Search intents: "kakashi's history" → Kakashi + Chronicle            */
/* ------------------------------------------------------------------ */

const TOPIC_WORDS: Record<RelatedTopic, string[]> = {
  chronicle: ['history', 'story', 'journey', 'chronicle', 'life', 'backstory', 'past', 'biography'],
  manga: ['chapter', 'chapters', 'manga', 'appearance', 'appearances', 'appears', 'appear'],
  network: ['bonds', 'bond', 'relationships', 'relationship', 'family', 'friends', 'network', 'relatives'],
  atlas: ['map', 'where', 'located', 'location'],
  appearances: ['vs', 'versus', 'compare', 'comparison', 'often', 'frequency', 'count', 'presence'],
  timeline: ['events', 'timeline'],
};

const STOP = new Set(['s', 'of', 'the', 'in', 'on', 'is', 'a', 'an', 'show', 'me', 'about', 'what', 'with', 'for', 'and', 'to', 'all', 'does', 'did', 'was', 'are']);

export interface ParsedIntent {
  topic: RelatedTopic;
  /** The record the reader means, as typed (normalised), e.g. "kakashi". */
  subject: string;
}

/**
 * Splits "kakashi's history" into a topic and a subject. Returns null when the
 * query has no topic word, or nothing else to look up.
 */
export function parseIntent(query: string): ParsedIntent | null {
  const words = normalize(query).split(' ').filter(Boolean);
  let topic: RelatedTopic | null = null;
  const rest: string[] = [];
  for (const w of words) {
    const t = (Object.keys(TOPIC_WORDS) as RelatedTopic[]).find((k) => TOPIC_WORDS[k].includes(w));
    if (t && !topic) topic = t;
    else if (!STOP.has(w) && !(t && topic)) rest.push(w);
  }
  if (!topic || !rest.length) return null;
  return { topic, subject: rest.join(' ') };
}

/** Kinds whose records can answer a topic. */
export const TOPIC_KINDS: Record<RelatedTopic, EntityKind[]> = {
  chronicle: ['character'],
  manga: ['character', 'village', 'location'],
  network: ['character'],
  atlas: ['village', 'location'],
  appearances: ['character'],
  timeline: ['character', 'village', 'location', 'clan', 'organization'],
};
