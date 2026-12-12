import { CATEGORY_LABEL, type ChronicleCategory } from '../content/chronicle/schema.ts';
import {
  chronicleSections, chronology, filterCount, MEDIA, mediaOf, MEDIUM_LABEL, searchChronicle, TIER_LABEL, TIERS,
  type ChronicleEvent, type ChronicleFilters, type ChronicleHit, type EraSection, type Medium, type Tier,
} from '../content/chronicle/index.ts';
import type { BorutoEra } from '../content/schema.ts';
import type { BorutoProgress } from '../content/spoilers.ts';

/**
 * The Chronicle as one flat list, so the screen can virtualise it: an intro,
 * the sticky era bar, then each era's header followed by its events. Kept
 * free of React so the order, the collapsing and the spoiler handling are
 * tested on their own (rows.test.ts).
 */

export interface ChronicleView extends ChronicleFilters {
  /** Eras to show; empty or absent means every era. Only open eras can be chosen. */
  eras?: readonly BorutoEra[];
}

export type ChronicleRow =
  | { type: 'intro'; key: 'intro' }
  | { type: 'bar'; key: 'bar' }
  | { type: 'era'; key: string; section: EraSection; collapsed: boolean; shown: number }
  | { type: 'event'; key: string; ev: ChronicleEvent; era: BorutoEra; first: boolean; last: boolean }
  /** An era with nothing to show: everything filtered out, or nothing recorded for it yet. */
  | { type: 'note'; key: string; era: BorutoEra; text: string }
  | { type: 'hit'; key: string; hit: ChronicleHit; ev: ChronicleEvent }
  | { type: 'empty'; key: 'empty'; title: string; body: string }
  | { type: 'end'; key: 'end' };

export const viewCount = (v: ChronicleView) => filterCount(v) + (v.eras?.length ?? 0);

export interface ChronicleRows {
  rows: ChronicleRow[];
  /** Row index of each era's header, for the era bar to jump to. */
  eraIndex: Partial<Record<BorutoEra, number>>;
  sections: EraSection[];
}

export function chronicleRows(p: BorutoProgress, view: ChronicleView, collapsed: ReadonlySet<BorutoEra>, query = ''): ChronicleRows {
  const sections = chronicleSections(p, view);
  const rows: ChronicleRow[] = [{ type: 'intro', key: 'intro' }, { type: 'bar', key: 'bar' }];
  const eraIndex: Partial<Record<BorutoEra, number>> = {};

  if (query.trim()) {
    const all = new Map(chronology(p).map((ev) => [ev.entry.id, ev]));
    const hits = searchChronicle(query, p);
    for (const hit of hits) rows.push({ type: 'hit', key: `hit-${hit.entry.id}`, hit, ev: all.get(hit.entry.id)! });
    if (!hits.length) {
      rows.push({
        type: 'empty', key: 'empty', title: 'Nothing found',
        body: 'Search looks through the events you have reached, and the people, groups, places and ideas they involve. Events beyond your progress are never searched.',
      });
    }
    rows.push({ type: 'end', key: 'end' });
    return { rows, eraIndex, sections };
  }

  const filtering = viewCount(view) > 0;
  for (const s of sections) {
    if (view.eras?.length && !view.eras.includes(s.key)) continue;
    // A closed era is a single locked header: its events, even their number, wait with it.
    if (!s.open) {
      eraIndex[s.key] = rows.length;
      rows.push({ type: 'era', key: `era-${s.key}`, section: s, collapsed: true, shown: 0 });
      continue;
    }
    const isCollapsed = collapsed.has(s.key);
    eraIndex[s.key] = rows.length;
    rows.push({ type: 'era', key: `era-${s.key}`, section: s, collapsed: isCollapsed, shown: s.events.length });
    if (isCollapsed) continue;
    if (!s.events.length) {
      rows.push({
        type: 'note', key: `note-${s.key}`, era: s.key,
        text: filtering ? 'No events in this era match the filters.' : 'Nothing from this era is in the Chronicle yet.',
      });
      continue;
    }
    s.events.forEach((ev, i) => rows.push({ type: 'event', key: ev.entry.id, ev, era: s.key, first: i === 0, last: i === s.events.length - 1 }));
  }
  if (rows.length === 2) {
    rows.push({ type: 'empty', key: 'empty', title: 'No events match', body: 'Clear a filter to see more of the Chronicle.' });
  }
  rows.push({ type: 'end', key: 'end' });
  return { rows, eraIndex, sections };
}

/* ------------------------------------------------------------------ */
/* Filter options: only what the reader can already see                */
/* ------------------------------------------------------------------ */

export interface FilterOption<K extends string> { key: K; label: string; count: number }

/**
 * Filter choices and their counts, from unlocked events only. A medium or
 * category that exists only beyond the reader's progress is not offered, so
 * the filter sheet cannot hint at it.
 */
export function filterOptions(p: BorutoProgress) {
  const open = chronology(p).filter((ev) => !ev.locked);
  const count = <K extends string>(keys: readonly K[], label: Record<K, string>, has: (ev: ChronicleEvent, k: K) => boolean): FilterOption<K>[] =>
    keys.map((k) => ({ key: k, label: label[k], count: open.filter((ev) => has(ev, k)).length })).filter((o) => o.count > 0);
  const eras = chronicleSections(p).filter((s) => s.open && s.visibleCount > 0).map((s) => ({ key: s.key, label: s.era.name, count: s.visibleCount }));
  return {
    eras,
    tiers: count<Tier>(TIERS, TIER_LABEL, (ev, k) => ev.tier === k),
    media: count<Medium>(MEDIA, MEDIUM_LABEL, (ev, k) => mediaOf(ev.entry).includes(k)),
    categories: count<ChronicleCategory>(Object.keys(CATEGORY_LABEL) as ChronicleCategory[], CATEGORY_LABEL, (ev, k) => ev.article?.category === k),
  };
}

/** Drops choices that are no longer offered (the reader lowered their progress). */
export function pruneView(view: ChronicleView, p: BorutoProgress): ChronicleView {
  const o = filterOptions(p);
  const keep = <K extends string>(list: readonly K[] | undefined, opts: FilterOption<K>[]) => {
    const out = (list ?? []).filter((k) => opts.some((x) => x.key === k));
    return out.length ? out : undefined;
  };
  return { eras: keep(view.eras, o.eras), tiers: keep(view.tiers, o.tiers), media: keep(view.media, o.media), categories: keep(view.categories, o.categories) };
}
