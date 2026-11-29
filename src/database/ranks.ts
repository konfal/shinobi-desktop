/**
 * Ninja ranks over time — the one module every feature uses to read a rank.
 *
 * A character's rank is not a permanent property: Naruto is a genin in
 * Part I and Part II and the Seventh Hokage in the epilogue; Gaara is a genin
 * in Part I and the Fifth Kazekage in Part II. Each `RankRecord` covers one
 * story period, carries its own spoiler gate, citations and verification
 * status, and separates rank from office (`position`) and unit (`unit`).
 *
 * Rules enforced here:
 * - Never derived from strength, abilities or importance.
 * - A rank is shown for the period the reader has reached, never a later one.
 * - Records after the original manga (`post-series`) are never presented as
 *   the character's state in the original story.
 * - Researched records (src/database/content/ranks.ts) replace imported
 *   source listings for the same period; disagreements are kept as conflicts.
 *
 * Pure — unit-tested in ranks.test.ts.
 */
import { isFactRevealed } from '../features/spoilers/spoilers.ts';
import type { Character, Gated, NinjaRank, RankRecord, ReaderProgress, StoryPeriod, VerificationStatus } from './types.ts';

export const RANK_LABEL: Record<NinjaRank, string> = {
  'academy-student': 'Academy student',
  genin: 'Genin',
  chunin: 'Chūnin',
  'tokubetsu-jonin': 'Tokubetsu jōnin',
  jonin: 'Jōnin',
  kage: 'Kage',
  none: 'No ninja rank',
  unknown: 'Not established',
};

export const PERIOD_LABEL: Record<StoryPeriod, string> = {
  'before-series': 'Before the series',
  'part-1': 'Part I',
  'part-2': 'Part II',
  epilogue: 'Epilogue (ch. 700)',
  'post-series': 'After the manga',
};

export const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  unverified: 'Unverified',
  needs_review: 'Awaiting editorial check',
  verified: 'Verified',
  disputed: 'Disputed',
  unknown: 'Not established',
  rejected: 'Rejected',
};

/** Periods of the original manga, in story order. */
export const ORIGINAL_PERIODS: StoryPeriod[] = ['before-series', 'part-1', 'part-2', 'epilogue'];
const ORDER: StoryPeriod[] = [...ORIGINAL_PERIODS, 'post-series'];

/** Story period of a manga chapter. The Kakashi Gaiden (239–244) is a flashback. */
export function periodOfChapter(chapter: number): StoryPeriod {
  if (chapter >= 700) return 'epilogue';
  if (chapter >= 245) return 'part-2';
  if (chapter >= 239) return 'before-series';
  return 'part-1';
}

const periodIndex = (p: StoryPeriod) => ORDER.indexOf(p);
const gateOf = (r: Gated<RankRecord>) => r.gate?.manga ?? 0;

/** Story order: by period, then by the chapter that establishes the record. */
export function sortRanks(records: Gated<RankRecord>[]): Gated<RankRecord>[] {
  return [...records].sort((a, b) => periodIndex(a.value.period) - periodIndex(b.value.period) || gateOf(a) - gateOf(b));
}

/** Which period the reader is in (full mode = the whole original story). */
function readerPeriod(progress: ReaderProgress): StoryPeriod {
  if (progress.mode === 'manga') return periodOfChapter(progress.chapter);
  if (progress.mode === 'anime') return progress.series === 'naruto' ? 'part-1' : 'part-2';
  return 'epilogue';
}

/** Records the reader may see, in story order. Post-series records only when asked for, and only with protection off. */
export function rankTimeline(c: Pick<Character, 'ranks'>, progress: ReaderProgress, opts: { includePostSeries?: boolean } = {}): RankRecord[] {
  return sortRanks((c.ranks ?? []).filter((r) => r.value.verification !== 'rejected' && isFactRevealed(r, progress)))
    .filter((r) => opts.includePostSeries || r.value.period !== 'post-series')
    .map((r) => r.value);
}

/**
 * The rank to show "now": the latest original-series record the reader has
 * reached, from a period no later than the reader's own. Undefined when the
 * archive has no visible record — callers show nothing rather than guess.
 */
export function currentRank(c: Pick<Character, 'ranks'>, progress: ReaderProgress): RankRecord | undefined {
  const limit = periodIndex(readerPeriod(progress));
  const visible = rankTimeline(c, progress).filter((r) => periodIndex(r.period) <= limit);
  return visible[visible.length - 1];
}

/** "Genin", "Kage · Fifth Kazekage", "Not established · ANBU". */
export function rankLabel(r: RankRecord): string {
  const head = r.rank === 'unknown' && r.position ? r.position : RANK_LABEL[r.rank];
  const extra = [r.rank === 'unknown' && r.position ? undefined : r.position, r.unit].filter(Boolean);
  return extra.length ? `${head} · ${extra.join(' · ')}` : head;
}

/** Whether a record may be stated as fact (vs. shown with a qualifier). */
export const isEstablished = (r: RankRecord) => r.verification === 'verified' || r.verification === 'needs_review';

/** Short qualifier shown next to any rank that is not editor-verified. */
export function rankQualifier(r: RankRecord): string | undefined {
  // Continuity labels always apply, even to verified records.
  if (r.continuity === 'boruto' || r.period === 'post-series') return 'after the manga';
  if (r.continuity === 'anime-only') return 'anime only';
  // Researched ranks awaiting an editor's check are shown plainly (no "awaiting editorial check" tag).
  if (r.verification === 'verified' || r.verification === 'needs_review') return undefined;
  return VERIFICATION_LABEL[r.verification].toLowerCase();
}

/** One sentence per visible record, for the assistant and exports. */
export function rankSentence(name: string, r: RankRecord): string {
  const when = PERIOD_LABEL[r.period];
  const what = r.rank === 'unknown'
    ? `${name}'s rank is not established${r.position ? ` (${r.position})` : ''}${r.unit ? ` (${r.unit})` : ''}`
    : `${name}: ${rankLabel(r)}`;
  const q = rankQualifier(r);
  return `${when} — ${what}${q ? ` [${q}]` : ''}.`;
}

/* ------------------------------------------------------------------ */
/* Assembly: researched > imported, conflicts kept                     */
/* ------------------------------------------------------------------ */

/** Same rank (a unit listed instead of a rank is not a different rank: both say nothing about rank). */
const sameValue = (a: RankRecord, b: RankRecord) => a.rank === b.rank;

/**
 * Attaches rank timelines to characters.
 *
 * - No researched records: the imported source listings are used as they are
 *   (all `unverified`, labelled as such everywhere).
 * - Researched records replace the listing for every period they cover. A
 *   listing whose value a researched record already states in another period
 *   is dropped too: a wiki's "Part I" can mean "as of Part I" (Minato's Kage
 *   listing), and would otherwise duplicate the researched record. Listings
 *   for periods research does not cover stay, still `unverified`.
 * - Where a covered period disagrees, the disagreement is recorded on the
 *   entity's provenance, so the audit and the admin dashboard surface it.
 *   SHINOBI shows the researched record.
 */
export function applyRanks<C extends Character>(
  characters: C[],
  researched: Record<string, Gated<RankRecord>[]>,
  imported: Record<string, Gated<RankRecord>[]>,
): C[] {
  return characters.map((c) => {
    const mine = researched[c.id] ?? [];
    const theirs = imported[c.id] ?? [];
    const base = c.ranks ?? [];
    if (!mine.length && !theirs.length) return c;
    const covered = new Set(mine.map((r) => r.value.period));
    const conflicts: string[] = [];
    const kept: Gated<RankRecord>[] = [];
    for (const t of theirs) {
      const statedElsewhere = mine.some((m) => sameValue(m.value, t.value) && (m.value.period === 'post-series') === (t.value.period === 'post-series'));
      if (!covered.has(t.value.period)) {
        if (!statedElsewhere) kept.push(t);
        continue;
      }
      const same = mine.filter((m) => m.value.period === t.value.period);
      if (!same.some((m) => sameValue(m.value, t.value)) && !statedElsewhere) {
        conflicts.push(`rank (${PERIOD_LABEL[t.value.period]}): researched ${same.map((m) => rankLabel(m.value)).join(' → ')}; source listing ${rankLabel(t.value)}`);
      }
    }
    return {
      ...c,
      ranks: sortRanks([...base, ...mine, ...kept]),
      ...(conflicts.length ? { provenance: { ...c.provenance, conflicts: [...(c.provenance.conflicts ?? []), ...conflicts] } } : {}),
    };
  });
}

/** Whether a record says enough to fill a "Rank" slot (else the UI falls back to the recorded role). */
export const isInformative = (r: RankRecord) => r.rank !== 'unknown' || !!r.position || r.verification !== 'unverified';

/* ------------------------------------------------------------------ */
/* Rank words outside `ranks`                                          */
/* ------------------------------------------------------------------ */

const RANK_WORD = /^(?:academy student|genin|ch[uū]nin|j[oō]nin|tokubetsu j[oō]nin|kage)$/i;

/** True when a free-text occupation or affiliation role is just a rank (it belongs in `ranks`). */
export const isBareRank = (s: string) => RANK_WORD.test(s.trim());
