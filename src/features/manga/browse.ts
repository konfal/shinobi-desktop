/**
 * Browsing filters for the archive. Pure: given the reader's visible
 * chapters, their trail and a filter, return the matching chapters.
 * Filters combine with AND; within a multi-value filter, values combine
 * with OR (any of the chosen arcs, any of the chosen event types).
 *
 * Character, location and event-type filters can only match chapters that
 * carry that information: an authored breakdown, or evidence derived from
 * other SHINOBI records. A chapter with neither never matches them, and the
 * UI says so rather than implying the chapter lacks that character.
 */
import { getChapter, type ChapterSummary } from '../../database/manga/archive.ts';
import type { EventType } from '../../database/manga/schema.ts';
import type { ReaderProgress } from '../../database/types.ts';

import type { MangaTrail } from './progress.ts';

export type StatusFilter = 'any' | 'bookmarked' | 'explored' | 'unexplored';
export type DepthFilter = 'any' | 'breakdown' | 'linked';

export interface BrowseFilter {
  part?: 'part-1' | 'part-2';
  arcIds?: string[];
  characterId?: string;
  locationId?: string;
  eventTypes?: EventType[];
  status?: StatusFilter;
  depth?: DepthFilter;
  /** Title / number text. */
  text?: string;
}

export const isEmptyFilter = (f: BrowseFilter) =>
  !f.part && !f.arcIds?.length && !f.characterId && !f.locationId && !f.eventTypes?.length && (!f.status || f.status === 'any') && (!f.depth || f.depth === 'any') && !f.text?.trim();

export interface ChapterFacets {
  characters: Set<string>;
  locations: Set<string>;
  eventTypes: Set<EventType>;
}

/** What a chapter is known to contain, as this reader may see it. Cached per (chapter, progress). */
export function facetsOf(n: number, progress: ReaderProgress): ChapterFacets {
  const r = getChapter(n, progress);
  const f: ChapterFacets = { characters: new Set(), locations: new Set(), eventTypes: new Set() };
  if (r.status !== 'ok') return f;
  const { content, evidence } = r.chapter;
  for (const c of content?.characters ?? []) if (c.involvement === 'appears' && !(c.mask && c.mask.revealedAt > reach(progress))) f.characters.add(c.characterId);
  for (const e of content?.events ?? []) {
    f.eventTypes.add(e.eventType);
    e.locationIds.forEach((id) => f.locations.add(id));
  }
  content?.locationIds.forEach((id) => f.locations.add(id));
  for (const e of evidence) {
    f.eventTypes.add(e.eventType);
    e.characterIds.forEach((id) => f.characters.add(id));
    e.locationIds.forEach((id) => f.locations.add(id));
  }
  return f;
}

const reach = (p: ReaderProgress) => (p.mode === 'full' ? 700 : p.mode === 'manga' ? p.chapter : 700);

function matchesText(c: ChapterSummary, text: string): boolean {
  const q = text.trim().toLowerCase().replace(/^#/, '');
  if (!q) return true;
  if (/^\d{1,3}$/.test(q)) return String(c.number).startsWith(q);
  return (c.title ?? '').toLowerCase().includes(q) || c.arcTitle.toLowerCase().includes(q);
}

export function filterChapters(visible: ChapterSummary[], f: BrowseFilter, trail: MangaTrail, progress: ReaderProgress): ChapterSummary[] {
  const bookmarked = new Set(trail.bookmarks.filter((b) => b.kind === 'chapter').map((b) => b.chapter));
  const needsFacets = !!(f.characterId || f.locationId || f.eventTypes?.length);
  return visible.filter((c) => {
    if (f.part && c.part !== f.part) return false;
    if (f.arcIds?.length && !f.arcIds.includes(c.arcId)) return false;
    if (f.status === 'bookmarked' && !bookmarked.has(c.number)) return false;
    if (f.status === 'explored' && !trail.explored[c.number]) return false;
    if (f.status === 'unexplored' && trail.explored[c.number]) return false;
    if (f.depth === 'breakdown' && c.completeness !== 'breakdown') return false;
    if (f.depth === 'linked' && c.completeness === 'metadata-only') return false;
    if (f.text && !matchesText(c, f.text)) return false;
    if (needsFacets) {
      if (c.completeness === 'metadata-only') return false;
      const x = facetsOf(c.number, progress);
      if (f.characterId && !x.characters.has(f.characterId)) return false;
      if (f.locationId && !x.locations.has(f.locationId)) return false;
      if (f.eventTypes?.length && !f.eventTypes.some((t) => x.eventTypes.has(t))) return false;
    }
    return true;
  });
}

/** "#437", "437", "ch 437", "chapter 437" → 437 (only within 1–700). */
export function parseJump(text: string): number | null {
  const m = text.trim().match(/^(?:#|ch(?:apter)?\.?\s*)?(\d{1,3})$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= 700 ? n : null;
}

/** 437 → 四百三十七 (for the chapter mark 第四百三十七話). */
export function kanjiNumber(n: number): string {
  const d = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (n <= 0) return '〇';
  const h = Math.floor(n / 100); const t = Math.floor((n % 100) / 10); const o = n % 10;
  return `${h ? `${h === 1 ? '' : d[h]}百` : ''}${t ? `${t === 1 ? '' : d[t]}十` : ''}${d[o]}`;
}
