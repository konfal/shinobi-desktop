/**
 * Character Appearances: how many manga chapters each character appears in.
 *
 * Source of truth: the Manga Archive's editorial layer
 * (`src/database/manga/content/chapters.json`, read through
 * `editorialChapters()`), where every chapter breakdown lists its characters
 * by involvement. Only `appears` counts — "physically on the page" in the
 * archive's guidelines (docs/MANGA_ARCHIVE.md). `mentioned`, `discussed` and
 * `historicallyReferenced` never count, and neither does anything from the
 * anime.
 *
 * A count is the number of DISTINCT chapters: a character listed once per
 * chapter at most, and a chapter is counted once however often they appear in
 * it. The character database's debut chapter (`debut.manga`, the chapter they
 * first physically appear in) is a recorded appearance too: breakdowns list
 * the characters each chapter centres on, so many minor characters appear in
 * no breakdown at all but do have a recorded debut. Without it, someone seen
 * in exactly one chapter read as "not recorded" instead of 1. Nothing is
 * estimated or filled in beyond that — a character with neither a listing nor
 * a debut has no recorded appearances, which the screen says in words rather
 * than as a confident zero.
 *
 * Spoiler rules (the archive's own, see database/manga/visibility.ts):
 *  - a chapter counts only once the reader may open it;
 *  - an appearance under a hidden identity ("Tobi", "the masked man") counts
 *    for the real character only once the reader has reached the reveal —
 *    before that, counting it would give the identity away;
 *  - an appearance that only happens inside events gated later is skipped.
 *
 * Pure and platform-free: runs under Node in tests and is shared with the
 * desktop app.
 */
import type { ReaderProgress } from '../../database/types.ts';
import { ARCS, TOTAL_CHAPTERS, type Arc } from '../../database/manga/catalog.ts';
import type { ChapterContent, ContentStatus } from '../../database/manga/schema.ts';
import { isChapterRevealed, isPointRevealed } from '../../database/manga/visibility.ts';
import { compareText } from '../../utils/compare.ts';

/** One recorded appearance of a character in one chapter. */
export interface AppearanceRecord {
  chapter: number;
  /** Hidden-identity reveal point, when the character appears under another name here. */
  maskRevealedAt?: number;
  /** Latest reveal point among the events that place them in the chapter (none = the chapter itself). */
  eventRevealAt?: number;
  /** Recorded by the character's debut chapter, not by a chapter breakdown. */
  fromDebut?: true;
}

/** A character's debut chapter, from the character database. */
export interface DebutRecord {
  id: string;
  chapter: number;
  /** The character's own spoiler gate, when it is later than the debut (identity revealed later). */
  revealAt?: number;
}

export interface AppearanceIndex {
  /** characterId → appearances, ascending by chapter, one per chapter. */
  byCharacter: Map<string, AppearanceRecord[]>;
  /** Chapters that have a breakdown (and therefore a character list). */
  covered: Set<number>;
  /** Breakdown status per covered chapter — how far the source can be trusted. */
  status: Map<number, ContentStatus>;
}

/** Every character's debut chapter: a recorded appearance even when no breakdown lists them. */
export function debutRecords(characters: readonly { id: string; debut: { manga: number }; gate?: { manga: number } }[]): DebutRecord[] {
  return characters.map((c) => ({ id: c.id, chapter: c.debut.manga, revealAt: c.gate?.manga }));
}

/** Builds the index once from the editorial chapters and the characters' debut chapters. */
export function buildAppearanceIndex(chapters: readonly ChapterContent[], debuts: readonly DebutRecord[] = []): AppearanceIndex {
  const byCharacter = new Map<string, AppearanceRecord[]>();
  const covered = new Set<number>();
  const status = new Map<number, ContentStatus>();
  for (const c of [...chapters].sort((a, b) => a.number - b.number)) {
    covered.add(c.number);
    status.set(c.number, c.contentStatus);
    // A Set, so a character listed twice by mistake still counts once for this chapter.
    const seen = new Set<string>();
    for (const ch of c.characters) {
      if (ch.involvement !== 'appears' || seen.has(ch.characterId)) continue;
      seen.add(ch.characterId);
      const events = c.events.filter((e) => e.characterIds.includes(ch.characterId));
      // Present in events: the appearance is visible once the EARLIEST of them is.
      const eventRevealAt = events.length ? Math.min(...events.map((e) => e.revealAt ?? c.number)) : undefined;
      const rec: AppearanceRecord = { chapter: c.number };
      if (ch.mask) rec.maskRevealedAt = ch.mask.revealedAt;
      if (eventRevealAt !== undefined && eventRevealAt > c.number) rec.eventRevealAt = eventRevealAt;
      const list = byCharacter.get(ch.characterId) ?? [];
      list.push(rec);
      byCharacter.set(ch.characterId, list);
    }
  }
  for (const d of debuts) {
    if (!Number.isInteger(d.chapter) || d.chapter < 1) continue;
    const list = byCharacter.get(d.id) ?? [];
    // Already listed in their debut chapter (possibly under a mask): the breakdown's record wins.
    if (list.some((a) => a.chapter === d.chapter)) continue;
    const rec: AppearanceRecord = { chapter: d.chapter, fromDebut: true };
    // A character whose identity is revealed after their debut is not counted before that point.
    if (d.revealAt !== undefined && d.revealAt > d.chapter) rec.maskRevealedAt = d.revealAt;
    list.push(rec);
    list.sort((a, b) => a.chapter - b.chapter);
    byCharacter.set(d.id, list);
  }
  return { byCharacter, covered, status };
}

/** Whether this appearance may be attributed to the character for this reader. */
export function isAppearanceVisible(a: AppearanceRecord, progress: ReaderProgress): boolean {
  if (!isChapterRevealed(a.chapter, progress)) return false;
  if (a.maskRevealedAt !== undefined && !isPointRevealed(a.maskRevealedAt, progress)) return false;
  if (a.eventRevealAt !== undefined && !isPointRevealed(a.eventRevealAt, progress)) return false;
  return true;
}

/** The chapters (ascending, distinct) in which the character visibly appears. */
export function appearanceChapters(index: AppearanceIndex, characterId: string, progress: ReaderProgress): number[] {
  return (index.byCharacter.get(characterId) ?? []).filter((a) => isAppearanceVisible(a, progress)).map((a) => a.chapter);
}

/** Every chapter the reader may open, ascending. */
export function revealedChapterList(progress: ReaderProgress): number[] {
  const out: number[] = [];
  for (let n = 1; n <= TOTAL_CHAPTERS; n++) if (isChapterRevealed(n, progress)) out.push(n);
  return out;
}

/* ------------------------------------------------------------------ */
/* Scope                                                                */
/* ------------------------------------------------------------------ */

export interface Scope {
  /** Chapters the reader may open. */
  revealed: number[];
  /** Of those, how many have a breakdown with a character list. */
  covered: number;
  /** Of the covered ones, how many a person has checked against the printed chapter. */
  verified: number;
  /** The highest revealed chapter (0 when none). */
  last: number;
  /** Arcs with at least one revealed chapter, with the revealed part of their range. */
  arcs: { arc: Arc; revealed: number[] }[];
}

export function scopeFor(index: AppearanceIndex, progress: ReaderProgress): Scope {
  const revealed = revealedChapterList(progress);
  const covered = revealed.filter((n) => index.covered.has(n));
  const verified = covered.filter((n) => {
    const s = index.status.get(n);
    return s === 'verified' || s === 'published';
  }).length;
  const set = new Set(revealed);
  const arcs = ARCS.map((arc) => {
    const r: number[] = [];
    for (let n = arc.range[0]; n <= arc.range[1]; n++) if (set.has(n)) r.push(n);
    return { arc, revealed: r };
  }).filter((a) => a.revealed.length > 0);
  return { revealed, covered: covered.length, verified, last: revealed.length ? revealed[revealed.length - 1] : 0, arcs };
}

/* ------------------------------------------------------------------ */
/* One character                                                        */
/* ------------------------------------------------------------------ */

export interface CharacterAppearances {
  id: string;
  chapters: number[];
  count: number;
  first: number | null;
  last: number | null;
  /** Share of the reader's covered chapters in which they appear (0–1). */
  share: number;
  /** Appearances per revealed arc, in story order. */
  byArc: { arcId: string; count: number; of: number }[];
  /** Revealed arcs in which they appear at least once. */
  arcsPresent: number;
  /** Longest run of covered chapters without them, after their first appearance (chapters). */
  longestAbsence: number;
}

export function characterAppearances(index: AppearanceIndex, id: string, scope: Scope, progress: ReaderProgress): CharacterAppearances {
  const chapters = appearanceChapters(index, id, progress);
  const set = new Set(chapters);
  const byArc = scope.arcs.map(({ arc, revealed }) => ({
    arcId: arc.id,
    count: revealed.reduce((n, c) => (set.has(c) ? n + 1 : n), 0),
    of: revealed.length,
  }));
  // Absences are measured between appearances and up to the reader's last chapter, never before the debut.
  let longestAbsence = 0;
  if (chapters.length) {
    const marks = [...chapters, scope.last + 1];
    for (let i = 1; i < marks.length; i++) longestAbsence = Math.max(longestAbsence, marks[i] - marks[i - 1] - 1);
  }
  return {
    id,
    chapters,
    count: chapters.length,
    first: chapters[0] ?? null,
    last: chapters[chapters.length - 1] ?? null,
    share: scope.covered ? chapters.length / scope.covered : 0,
    byArc,
    arcsPresent: byArc.filter((a) => a.count > 0).length,
    longestAbsence,
  };
}

/* ------------------------------------------------------------------ */
/* Comparison                                                           */
/* ------------------------------------------------------------------ */

export interface ComparisonRow extends CharacterAppearances {
  /** Competition rank among the selected characters with recorded appearances (1, 2, 2, 4…); null without any. */
  rank: number | null;
  /** Whether another selected character has exactly the same count. */
  tied: boolean;
  /** Chapters behind the leader (0 for the leader). */
  behindLeader: number;
  /** How much fewer than the leader, as a percentage of the leader's count. Null when not meaningful. */
  pctOfLeaderBehind: number | null;
  /** The next character above in the ranking and the gap to them. */
  above: { id: string; gap: number; pct: number | null } | null;
}

export interface Comparison {
  rows: ComparisonRow[];
  leader: ComparisonRow | null;
  /** Selected characters the breakdowns record no visible appearance for. */
  unrecorded: string[];
}

/**
 * Ranks the selection by chapters appeared in (most first). Ties share a rank
 * and keep the order they were selected in. Percentages are only given when
 * the base is positive — "x% fewer than 0" means nothing.
 */
export function compareAppearances(index: AppearanceIndex, ids: readonly string[], progress: ReaderProgress, scope = scopeFor(index, progress)): Comparison {
  const unique = [...new Set(ids)];
  const all = unique.map((id, order) => ({ order, a: characterAppearances(index, id, scope, progress) }));
  const recorded = all.filter((x) => x.a.count > 0).sort((x, y) => y.a.count - x.a.count || x.order - y.order);
  const leaderCount = recorded[0]?.a.count ?? 0;
  const rows: ComparisonRow[] = [];
  recorded.forEach((x, i) => {
    const prev = recorded[i - 1];
    const rank = prev && prev.a.count === x.a.count ? rows[i - 1].rank! : i + 1;
    const aboveRow = recorded.slice(0, i).reverse().find((y) => y.a.count > x.a.count);
    rows.push({
      ...x.a,
      rank,
      tied: recorded.some((y) => y !== x && y.a.count === x.a.count),
      behindLeader: leaderCount - x.a.count,
      pctOfLeaderBehind: leaderCount > 0 ? ((leaderCount - x.a.count) / leaderCount) * 100 : null,
      above: aboveRow ? { id: aboveRow.a.id, gap: aboveRow.a.count - x.a.count, pct: aboveRow.a.count > 0 ? ((aboveRow.a.count - x.a.count) / aboveRow.a.count) * 100 : null } : null,
    });
  });
  const unrecorded = all.filter((x) => x.a.count === 0).map((x) => x.a.id);
  for (const id of unrecorded) {
    const a = all.find((x) => x.a.id === id)!.a;
    rows.push({ ...a, rank: null, tied: false, behindLeader: leaderCount, pctOfLeaderBehind: null, above: null });
  }
  return { rows, leader: rows[0]?.rank === 1 ? rows[0] : null, unrecorded };
}

/** Difference between two counts, with a percentage only when the base is positive. */
export function difference(a: number, b: number): { gap: number; pct: number | null } {
  return { gap: a - b, pct: b > 0 ? ((a - b) / b) * 100 : null };
}

/** Rounds a percentage for display: one decimal under 10%, whole numbers above. */
export function formatPct(p: number): string {
  const v = Math.abs(p);
  return `${v < 10 ? (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '') : Math.round(v)}%`;
}

/* ------------------------------------------------------------------ */
/* Leaderboard                                                          */
/* ------------------------------------------------------------------ */

/** Counts for every character with a visible appearance, most first — feeds the picker and "most present" suggestions. */
export function leaderboard(index: AppearanceIndex, progress: ReaderProgress, isVisible: (id: string) => boolean): { id: string; count: number }[] {
  const out: { id: string; count: number }[] = [];
  for (const id of index.byCharacter.keys()) {
    if (!isVisible(id)) continue;
    const count = appearanceChapters(index, id, progress).length;
    if (count > 0) out.push({ id, count });
  }
  return out.sort((a, b) => b.count - a.count || compareText(a.id, b.id));
}

/**
 * Bins a character's chapters across the reader's revealed range for the
 * distribution strip: `bins` equal slices of the revealed chapters, each
 * with the fraction of its chapters the character appears in.
 */
export function distribution(chapters: readonly number[], scope: Scope, bins: number): { from: number; to: number; share: number }[] {
  const all = scope.revealed;
  if (!all.length || bins < 1) return [];
  const n = Math.min(bins, all.length);
  const set = new Set(chapters);
  const out: { from: number; to: number; share: number }[] = [];
  for (let b = 0; b < n; b++) {
    const lo = Math.floor((b * all.length) / n);
    const hi = Math.floor(((b + 1) * all.length) / n);
    const slice = all.slice(lo, hi);
    out.push({ from: slice[0], to: slice[slice.length - 1], share: slice.filter((c) => set.has(c)).length / slice.length });
  }
  return out;
}
