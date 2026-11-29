import type { Citation, RelationshipType, SpoilerGate } from '../types';

import { CHAPTER_TITLES } from './chapters.generated.ts';

/**
 * Citation helpers shared by the enrichment batches (see enrichment.ts).
 * - `title(…)`  the official English chapter title shows the event (chapter index).
 * - `wiki(…)`   a wiki footnote cites that chapter for the fact (cross-checked).
 * - `editor(…)` editorial placement not yet checked on the page (`needs-review`);
 *               chosen to lean late, never early.
 */
export const title = (chapter: number, note?: string, confidence: Citation['confidence'] = 'high'): Citation => ({
  canon: 'manga', chapter, chapterTitle: CHAPTER_TITLES[chapter], verification: 'cross-checked', confidence,
  sourceTitle: 'Chapter index (official English titles)', ...(note ? { note } : {}),
});
export const wiki = (chapter: number, page: string, note: string): Citation => ({
  canon: 'manga', chapter, verification: 'cross-checked', confidence: 'medium',
  sourceTitle: 'Naruto Fandom wiki — footnote', url: `https://naruto.fandom.com/wiki/${page}`, note,
});
export const editor = (chapter: number, note: string): Citation => ({
  canon: 'manga', chapter, chapterTitle: CHAPTER_TITLES[chapter], verification: 'needs-review', confidence: 'medium', note,
});

/**
 * SHINOBI's own chapter-by-chapter breakdown (src/database/manga): the fact is
 * described in that chapter's events. Used from batch 7 on, so each gate sits
 * on the chapter where the moment actually happens.
 */
export const read = (chapter: number, note: string): Citation => ({
  canon: 'manga', chapter, chapterTitle: CHAPTER_TITLES[chapter], verification: 'cross-checked', confidence: 'medium',
  sourceTitle: 'SHINOBI Manga Archive — chapter breakdown', note,
});

/**
 * An arc-level summary, gated at the arc's last chapter (arc ranges per the
 * official databooks): it can appear a little late, never early.
 */
export const arc = (last: number, name: string): Citation => ({
  canon: 'manga', chapter: last, chapterTitle: CHAPTER_TITLES[last], verification: 'cross-checked', confidence: 'high',
  sourceTitle: 'Story arc range (official databook)', note: `Summarises the ${name} arc; shown from its last chapter.`,
});

export const ch = (manga: number): SpoilerGate => ({ manga });
/** A fact revealed at `chapter`, backed by `cites` (the earliest cite never exceeds the gate). */
export const at = <T>(chapter: number, value: T, ...cites: Citation[]) => ({ value, gate: ch(chapter), gateStatus: 'cited' as const, cites });
/** Visible from the entity's own reveal point. */
export const now = <T>(value: T) => ({ value });
export const reveal = (chapter: number, ...cites: Citation[]) => ({ gate: ch(chapter), gateStatus: 'cited' as const, cites });
export const bond = (id: string, type: RelationshipType, note: string, inverseNote: string) =>
  ({ target: { kind: 'character' as const, id }, type, note, inverseNote });
