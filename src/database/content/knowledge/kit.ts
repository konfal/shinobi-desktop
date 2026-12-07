import type { Citation, ProfileSection } from '../../types';

import { now } from '../enrichmentKit.ts';

/**
 * Helpers for the knowledge-base pass (jutsu, clans, villages, organisations,
 * places). Paragraphs and facts use the enrichment kit's `now(…)` / `at(…)`
 * so every sentence keeps its own spoiler gate and evidence.
 * Standards: docs/KNOWLEDGE_BASE.md. Progress: docs/KNOWLEDGE_BASE_PROGRESS.md.
 */

/** A headed section of an in-depth write-up. */
export const sec = (key: string, title: string, kanji: string, ...paragraphs: ProfileSection['paragraphs']): ProfileSection =>
  ({ key, title, kanji, paragraphs });

/** A key fact visible from the record's own reveal point. Later facts use `at(chapter, { label, value }, …cites)`. */
export const fact = (label: string, value: string, ...cites: Citation[]) => now({ label, value }, ...cites);

/** An official databook statement (no chapter shows it on the page). */
export const databook = (work: string, note: string): Citation => ({
  canon: 'databook', work, verification: 'needs-review', confidence: 'medium', note,
});

/** Standard headings, so the same kind of section reads the same everywhere. */
export const H = {
  // Jutsu
  how: ['how', 'How it works', '仕組'],
  use: ['use', 'In combat', '用法'],
  limits: ['limits', 'Strengths and limits', '長短'],
  history: ['history', 'History', '歴史'],
  variants: ['variants', 'Variations and related techniques', '派生'],
  // Clans
  origins: ['origins', 'Origins and history', '起源'],
  abilities: ['abilities', 'Inherited abilities', '血継'],
  culture: ['culture', 'Traditions and culture', '文化'],
  members: ['members', 'Notable members', '一族'],
  status: ['status', 'Place in the story', '現在'],
  // Villages and places
  land: ['land', 'Land and environment', '風土'],
  leaders: ['leaders', 'Leadership', '統治'],
  military: ['military', 'Military traditions', '軍事'],
  conflicts: ['conflicts', 'Wars and conflicts', '戦乱'],
  places: ['places', 'Notable places', '名所'],
  events: ['events', 'What happened here', '事件'],
  // Organisations
  purpose: ['purpose', 'Purpose and ideology', '目的'],
  structure: ['structure', 'Structure and members', '組織'],
  operations: ['operations', 'Methods and operations', '作戦'],
  fate: ['fate', 'Fate', '結末'],
} as const satisfies Record<string, readonly [string, string, string]>;

/** `S('limits', …paragraphs)`: a section under one of the standard headings. */
export const S = (h: keyof typeof H, ...paragraphs: ProfileSection['paragraphs']): ProfileSection => {
  const [key, title, kanji] = H[h];
  return sec(key, title, kanji, ...paragraphs);
};
