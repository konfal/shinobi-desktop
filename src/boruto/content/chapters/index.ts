import type { BorutoGate } from '../schema.ts';
import { isBorutoRevealed, mangaReached, type BorutoProgress } from '../spoilers.ts';

import { CHAPTER_ROWS, VOLUME_ROWS } from './chapters.generated.ts';
import type { ChapterRow, ChapterSeries, ReferenceKind, VolumeRow } from './schema.ts';

export type { ChapterRow, ChapterSeries, ReferenceKind, VolumeRow } from './schema.ts';

/**
 * Read side of the Boruto chapter index. Every function that could expose
 * story content takes the reader's progress, so screens never decide what is
 * a spoiler themselves.
 *
 * The one spoiler rule for chapters: a chapter is its own reveal point, on
 * its own series' track. Its title, arc name and everything SHINOBI cites
 * from it appear once the reader has marked that chapter as read (Two Blue
 * Vortex progress implies the whole of Naruto Next Generations, as the
 * Boruto spoiler model already says). Anime progress never unlocks a manga
 * chapter page: the anime does not follow chapter boundaries, and we never
 * infer them.
 */

/* ------------------------------------------------------------------ */
/* Series                                                              */
/* ------------------------------------------------------------------ */

export interface SeriesMeta {
  key: ChapterSeries;
  /** Short code shown on badges. */
  code: 'NNG' | 'TBV';
  name: string;
  short: string;
  kanji: string;
  /** Used in the stable chapter id. */
  idPrefix: 'nng' | 'tbv';
  total: number;
  /** One line on what the series is (premise only). */
  blurb: string;
}

export const SERIES: Record<ChapterSeries, SeriesMeta> = {
  manga: {
    key: 'manga', code: 'NNG', name: 'Boruto: Naruto Next Generations', short: 'Naruto Next Generations', kanji: '次', idPrefix: 'nng',
    total: CHAPTER_ROWS.filter((r) => r.series === 'manga').length,
    blurb: 'The first series: Weekly Shōnen Jump from May 2016, then V Jump. Twenty volumes.',
  },
  tbv: {
    key: 'tbv', code: 'TBV', name: 'Boruto: Two Blue Vortex', short: 'Two Blue Vortex', kanji: '渦', idPrefix: 'tbv',
    total: CHAPTER_ROWS.filter((r) => r.series === 'tbv').length,
    blurb: 'The continuation, monthly in V Jump since August 2023, released the same day in English on MANGA Plus.',
  },
};
export const SERIES_ORDER: readonly ChapterSeries[] = ['manga', 'tbv'];

/* ------------------------------------------------------------------ */
/* Chapters                                                            */
/* ------------------------------------------------------------------ */

export interface BorutoChapter extends ChapterRow {
  /** Stable id: `nng-12`, `tbv-12`. */
  id: string;
  arcId?: string;
}

export const chapterId = (series: ChapterSeries, n: number) => `${SERIES[series].idPrefix}-${n}`;

export function parseChapterId(id: string): { series: ChapterSeries; number: number } | undefined {
  const m = /^(nng|tbv)-(\d+)$/.exec(id);
  if (!m) return undefined;
  return { series: m[1] === 'tbv' ? 'tbv' : 'manga', number: Number(m[2]) };
}

const slugify = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const ALL: readonly BorutoChapter[] = CHAPTER_ROWS.map((r) => ({ ...r, id: chapterId(r.series, r.number), arcId: r.arc ? `${r.series}-${slugify(r.arc)}` : undefined }));
const byId = new Map(ALL.map((c) => [c.id, c]));

export const chapterOf = (series: ChapterSeries, n: number): BorutoChapter | undefined => byId.get(chapterId(series, n));
export const chapterById = (id: string): BorutoChapter | undefined => byId.get(id);
export const chaptersOf = (series: ChapterSeries): readonly BorutoChapter[] => ALL.filter((c) => c.series === series);
export const ALL_CHAPTERS = ALL;

export function volumeOf(series: ChapterSeries, volume: number): (VolumeRow & { range: [number, number] }) | undefined {
  const row = VOLUME_ROWS.find((v) => v.series === series && v.volume === volume);
  const list = ALL.filter((c) => c.series === series && c.volume === volume);
  if (!row || !list.length) return undefined;
  return { ...row, range: [list[0]!.number, list[list.length - 1]!.number] };
}

/** Previous and next chapter in reading order. The two series read as one: NNG 80 → TBV 1. */
export function adjacent(c: BorutoChapter): { prev?: BorutoChapter; next?: BorutoChapter } {
  const i = ALL.indexOf(c);
  return { prev: ALL[i - 1], next: ALL[i + 1] };
}

/* ------------------------------------------------------------------ */
/* Arcs                                                                */
/* ------------------------------------------------------------------ */

export interface ChapterArc {
  id: string;
  series: ChapterSeries;
  name: string;
  range: [number, number];
  /**
   * When the arc's name may be shown. A name can be a spoiler ("Omnipotence",
   * "Mamushi"), so it opens at the first chapter whose own title already
   * says it, or otherwise at the arc's last chapter. Before that the arc is
   * shown by its number and chapter range only.
   */
  nameAt: number;
  /** Why `nameAt` is where it is. Audit only. */
  basis: string;
  provisional?: boolean;
}

const NAME_AT: Record<string, { at: number; basis: string; provisional?: boolean }> = {
  'manga-versus-momoshiki-arc': { at: 5, basis: 'Chapter 5 is titled "Momoshiki and Kinshiki!!".' },
  'manga-mujina-bandits-arc': { at: 15, basis: 'No chapter title names them; the arc’s last chapter.' },
  'manga-ao-arc': { at: 17, basis: 'Chapter 17 is titled "Ao".' },
  'manga-kawaki-arc': { at: 24, basis: 'Chapter 24 is titled "Kawaki".' },
  'manga-code-s-assault-arc': { at: 56, basis: 'Chapter 56 is titled "Code".' },
  'manga-omnipotence-arc': { at: 79, basis: 'Chapter 79 is titled "Omnipotence".' },
  'tbv-boruto-s-return-arc': { at: 1, basis: 'Boruto’s return is the premise of the series.' },
  'tbv-matsuri-and-ryu-arc': { at: 25, basis: 'No chapter title names them; the arc’s last chapter.' },
  'tbv-mamushi-arc': { at: 34, basis: 'No chapter title names Mamushi; the arc’s last chapter.' },
  'tbv-post-mamushi-arc': { at: 35, basis: 'Named after the Mamushi arc (open from 34); Narutopedia’s provisional name for an arc still running.', provisional: true },
};

export const ARCS: readonly ChapterArc[] = (() => {
  const out: ChapterArc[] = [];
  for (const c of ALL) {
    if (!c.arcId || !c.arc) continue;
    const last = out[out.length - 1];
    if (last && last.id === c.arcId) { last.range[1] = c.number; continue; }
    const meta = NAME_AT[c.arcId];
    out.push({
      id: c.arcId, series: c.series, name: c.arc.replace(/^Post Mamushi/, 'Post-Mamushi'), range: [c.number, c.number],
      nameAt: meta?.at ?? Number.POSITIVE_INFINITY, basis: meta?.basis ?? 'No naming rule recorded: the name stays hidden.', provisional: meta?.provisional,
    });
  }
  for (const a of out) if (!Number.isFinite(a.nameAt)) a.nameAt = a.range[1];
  return out;
})();

export const arcOf = (c: Pick<BorutoChapter, 'arcId'>): ChapterArc | undefined => ARCS.find((a) => a.id === c.arcId);
export const arcsOf = (series: ChapterSeries) => ARCS.filter((a) => a.series === series);

/** The arc's label for this reader: its name once safe, else its position. */
export function arcLabel(a: ChapterArc, p: BorutoProgress): string {
  if (isChapterReached(a.series, a.nameAt, p)) return a.provisional ? `${a.name} (provisional name)` : a.name;
  return `Arc ${arcsOf(a.series).indexOf(a) + 1}`;
}

/* ------------------------------------------------------------------ */
/* Spoilers                                                            */
/* ------------------------------------------------------------------ */

/** How far the reader has read in one series (0 = not started). Protection off = everything. */
export function readThrough(series: ChapterSeries, p: BorutoProgress): number {
  if (!p.protection) return SERIES[series].total;
  return series === 'tbv' ? p.tbv : mangaReached(p);
}

export function isChapterReached(series: ChapterSeries, n: number, p: BorutoProgress): boolean {
  return readThrough(series, p) >= n;
}

/** The chapter's title for this reader, or null while it is beyond their progress. */
export function titleFor(c: BorutoChapter, p: BorutoProgress): string | null {
  return isChapterReached(c.series, c.number, p) ? c.title : null;
}

/* ------------------------------------------------------------------ */
/* References                                                          */
/* ------------------------------------------------------------------ */

/** The part of a chapter reference this module needs (ChapterRef in chronicle/schema.ts is one). */
export interface RefLike {
  series: ChapterSeries;
  from: number;
  to?: number;
  note?: string;
  status?: 'listed' | 'partial' | 'unverified';
  precision?: 'chapter' | 'volume';
  gate?: BorutoGate;
  kind?: ReferenceKind;
}

export const refEnd = (r: Pick<RefLike, 'from' | 'to'>) => (r.to !== undefined && r.to > r.from ? r.to : r.from);
export const isRange = (r: Pick<RefLike, 'from' | 'to'>) => refEnd(r) !== r.from;

/**
 * The gate a reference actually opens at. Whatever its editor wrote, a
 * reference never opens before the reader has read the chapters it points
 * to: its manga (or Two Blue Vortex) component is raised to the reference's
 * last chapter. An anime component the editor set is kept, so a reader who
 * met the same story in the anime still sees the note, and is told the
 * chapter itself is ahead of them.
 */
export function refGate(r: RefLike): BorutoGate {
  const g = r.gate ?? {};
  const end = refEnd(r);
  if (r.series === 'tbv') return { tbv: Math.max(g.tbv ?? 0, end) };
  return { manga: Math.max(g.manga ?? 0, end), ...(g.anime !== undefined ? { anime: g.anime } : {}), ...(g.tbv !== undefined ? { tbv: g.tbv } : {}) };
}

export const refVisible = (r: RefLike, p: BorutoProgress) => isBorutoRevealed(refGate(r), p);

/** Keeps the references a reader may see; counts the rest (they are never named). */
export function visibleRefs<T extends RefLike>(refs: readonly T[] | undefined, p: BorutoProgress): { shown: T[]; hidden: number } {
  const shown: T[] = [];
  let hidden = 0;
  for (const r of refs ?? []) if (refVisible(r, p)) shown.push(r); else hidden++;
  return { shown, hidden };
}

/**
 * What a reference is cited for. An explicit `kind` wins; otherwise the note
 * is read only for words that state it outright. Anything else is a plain
 * moment, with no claim attached ("first" is never guessed).
 */
export function kindOf(r: Pick<RefLike, 'kind' | 'note'>): ReferenceKind {
  if (r.kind) return r.kind;
  // Chapter titles quoted in a note ("Exceeding the Limits!!", "The Awakening") are names, not claims.
  const n = (r.note ?? '').replace(/“[^”]*”/g, '').replace(/^[\s,—–-]+/, '').toLowerCase();
  // Only a note that opens by saying so: "Tento introduced" on Konohamaru's page introduces Tento, not him.
  if (/^(first|debut|introduced)\b/.test(n)) return 'introduction';
  if (/\bexplain|\bhow it works|\bits nature\b|\bits rules\b|\bmechanics?\b/.test(n)) return 'explanation';
  if (/\bcosts?\b|\blimits?\b|\blimitation|\bweakness|\bprice\b|\bdrawbacks?\b/.test(n)) return 'limitation';
  if (/\breveal|\btrue identity\b|\bthe truth\b|\bidentity\b/.test(n)) return 'revelation';
  if (/\bawaken|\bevolv|\bnew form\b|\bupgrade|\bmastered\b|\bat full power\b|\bnew power/.test(n)) return 'development';
  return 'moment';
}

export const KIND_LABEL: Record<ReferenceKind, string> = {
  introduction: 'Introduced',
  explanation: 'Explained',
  limitation: 'Limits shown',
  development: 'Develops',
  revelation: 'Revealed',
  moment: 'Key moment',
};

/** Group headings for long reference lists, in reading order of importance. */
export const KIND_GROUP: Record<ReferenceKind, string> = {
  introduction: 'Introduction',
  explanation: 'How it works',
  limitation: 'How it works',
  revelation: 'Revelations',
  development: 'Developments',
  moment: 'Key moments',
};
export const GROUP_ORDER = ['Introduction', 'How it works', 'Revelations', 'Developments', 'Key moments'] as const;

/** "Ch. 12", "Ch. 16–23", with the series code when asked. */
export function refLabel(r: Pick<RefLike, 'series' | 'from' | 'to'>, opts: { series?: boolean } = {}): string {
  const range = isRange(r) ? `${r.from}–${refEnd(r)}` : `${r.from}`;
  const word = isRange(r) ? 'Ch.' : 'Ch.';
  return opts.series ? `${SERIES[r.series].code} ${word} ${range}` : `${word} ${range}`;
}

/** Spoken form for screen readers: "Two Blue Vortex, chapters 16 to 23". */
export function refSpoken(r: Pick<RefLike, 'series' | 'from' | 'to'>): string {
  const s = SERIES[r.series].short;
  return isRange(r) ? `${s}, chapters ${r.from} to ${refEnd(r)}` : `${s}, chapter ${r.from}`;
}

/** The chapters a reference covers, each one on its own. */
export function chaptersIn(r: Pick<RefLike, 'series' | 'from' | 'to'>): BorutoChapter[] {
  const out: BorutoChapter[] = [];
  for (let n = r.from; n <= refEnd(r); n++) { const c = chapterOf(r.series, n); if (c) out.push(c); }
  return out;
}

/* ------------------------------------------------------------------ */
/* Inline citations in prose                                           */
/* ------------------------------------------------------------------ */

export type CitedSegment = { text: string } | { text: string; refs: RefLike[] };

const NUMS = String.raw`\d+(?:\s*[–-]\s*\d+)?(?:\s*(?:,|and|&)\s*\d+(?:\s*[–-]\s*\d+)?)*`;
/**
 * A parenthetical citation: "(chapter 12)", "(chapters 16–23)", "(chapters 6
 * and 13)", "(volume 2)", "(chapters 5–10; TBV 3, 9)", "(chapter 26, “A
 * Present”)". Episodes, films and novels inside the same parentheses stay
 * plain text.
 */
const PAREN = /\(([^()]*?\b(?:chapters?|volumes?|ch\.|TBV|Two Blue Vortex)\s*\d[^()]*)\)/gi;

/**
 * Splits a paragraph into text and citations. `series` is the series the
 * paragraph is written about (from its gates: see seriesOfGates); a "TBV" or
 * "Two Blue Vortex" inside the citation switches to it. A citation that
 * points at a chapter that does not exist is left as plain text (and
 * reported by the audit), never linked somewhere wrong.
 */
export function parseCitations(text: string, series: ChapterSeries): CitedSegment[] {
  const out: CitedSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(PAREN)) {
    const refs = refsInCitation(m[1]!, series);
    if (!refs.length) continue;
    if (m.index! > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[0], refs });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out.length ? out : [{ text }];
}

/** The chapter references in one citation's inner text. */
export function refsInCitation(inner: string, series: ChapterSeries): RefLike[] {
  const refs: RefLike[] = [];
  for (const clause of inner.split(';')) {
    let s: ChapterSeries = series;
    if (/\b(TBV|Two Blue Vortex)\b/.test(clause)) s = 'tbv';
    else if (/\b(Next Generations|NNG|original manga)\b/.test(clause)) s = 'manga';
    if (/\bepisodes?\b|\bnovel\b|\bfilm\b|\bpages?\b/i.test(clause) && !/\b(chapters?|volumes?|ch\.|TBV|Two Blue Vortex)\s*\d/i.test(clause)) continue;
    const vol = new RegExp(String.raw`\bvolumes?\s+(${NUMS})`, 'i').exec(clause);
    const chap = new RegExp(String.raw`(?:\bchapters?|\bch\.|\bTBV|\bTwo Blue Vortex)\s+(${NUMS})`, 'i').exec(clause);
    if (vol) {
      for (const [a, b] of numberList(vol[1]!)) {
        for (let v = a; v <= b; v++) {
          const range = volumeOf(s, v)?.range;
          if (range) refs.push({ series: s, from: range[0], to: range[1], precision: 'volume' });
        }
      }
    }
    if (chap) for (const [a, b] of numberList(chap[1]!)) if (chapterOf(s, a) && chapterOf(s, b) && b >= a) refs.push({ series: s, from: a, ...(b > a ? { to: b } : {}) });
  }
  return refs;
}

function numberList(s: string): [number, number][] {
  return s.split(/\s*(?:,|and|&)\s*/).filter(Boolean).map((part) => {
    const [a, b] = part.split(/\s*[–-]\s*/).map(Number) as [number, number | undefined];
    return [a, b ?? a];
  });
}

/**
 * The series a paragraph is about, from the gates that govern it (entry,
 * section, part, paragraph): Two Blue Vortex when one of them opens in Two
 * Blue Vortex and none in the original manga; otherwise the original manga.
 * Prose about Two Blue Vortex is always gated there (the dossier sentinels
 * enforce it), which is what makes this safe.
 */
export function seriesOfGates(gates: readonly (BorutoGate | undefined)[]): ChapterSeries {
  let tbv = false;
  for (const g of gates) {
    if (!g) continue;
    if (g.manga !== undefined) return 'manga';
    if (g.tbv !== undefined) tbv = true;
  }
  return tbv ? 'tbv' : 'manga';
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

const foldTitle = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const terms = new Map<string, { title: string; romaji: string }>();

export interface ChapterHit { chapter: BorutoChapter; locked: boolean; matched: 'number' | 'title' | 'japanese' }

/**
 * Chapters by number or title. A number finds that chapter in BOTH series
 * (each labelled), unless the query names one ("tbv 12", "nng 12",
 * "two blue vortex 3"). Titles are searched only among chapters the reader
 * has reached, so a title can never be found before it is safe to read.
 */
export function searchChapters(query: string, p: BorutoProgress, limit = 20): ChapterHit[] {
  const raw = query.trim().toLowerCase();
  if (!raw) return [];
  let series: ChapterSeries | undefined;
  let q = raw;
  const tagged = /^(tbv|two blue vortex|blue vortex|nng|next generations|naruto next generations|boruto)\b\s*/.exec(q);
  if (tagged && (tagged[1] !== 'boruto' || /^(?:(?:chapter|ch\.?|#)\s*)?\d+$/.test(q.slice(tagged[0].length)))) { series = /tbv|vortex/.test(tagged[1]!) ? 'tbv' : 'manga'; q = q.slice(tagged[0].length); }
  q = q.replace(/^(chapter|ch\.?|#)\s*(?=\d)/, '').trim();
  const hits: ChapterHit[] = [];
  const num = /^\d{1,3}$/.test(q) ? Number(q) : undefined;
  if (num !== undefined) {
    for (const s of SERIES_ORDER) {
      if (series && s !== series) continue;
      const c = chapterOf(s, num);
      if (c) hits.push({ chapter: c, locked: !isChapterReached(s, num, p), matched: 'number' });
    }
    return hits;
  }
  if (q.length < 2) return series ? chaptersOf(series).slice(0, limit).map((c) => ({ chapter: c, locked: !isChapterReached(c.series, c.number, p), matched: 'number' as const })) : [];
  const fq = foldTitle(q);
  if (!fq) return [];
  for (const c of ALL) {
    if (series && c.series !== series) continue;
    if (!isChapterReached(c.series, c.number, p)) continue;
    let index = terms.get(c.id);
    if (!index) {
      index = { title: foldTitle(c.title), romaji: foldTitle(c.romaji ?? '') };
      terms.set(c.id, index);
    }
    if (index.title.includes(fq)) hits.push({ chapter: c, locked: false, matched: 'title' });
    else if (c.kanji.includes(q) || index.romaji.includes(fq)) hits.push({ chapter: c, locked: false, matched: 'japanese' });
    if (hits.length >= limit) break;
  }
  return hits;
}

/** Publication line for a chapter, from what is known and how. */
export function publication(c: BorutoChapter): { line: string; status: 'official' | 'listed' | 'partial' }[] {
  const out: { line: string; status: 'official' | 'listed' | 'partial' }[] = [];
  if (c.released) out.push({ line: `Released ${fmtDate(c.released)} (English simulrelease, MANGA Plus)`, status: 'official' });
  if (c.issue) out.push({ line: `V Jump, ${fmtMonth(c.issue)} issue (Japan)`, status: 'partial' });
  if (c.volume !== undefined) {
    const v = VOLUME_ROWS.find((x) => x.series === c.series && x.volume === c.volume);
    if (v?.released) out.push({ line: `Collected in volume ${c.volume}, ${fmtDate(v.released)} (Japan)`, status: 'listed' });
    else out.push({ line: `Collected in volume ${c.volume}`, status: 'listed' });
  } else out.push({ line: 'Not yet collected in a volume', status: 'listed' });
  return out;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-').map(Number) as [number, number, number]; return `${d} ${MONTHS[m - 1]} ${y}`; };
export const fmtMonth = (ym: string) => { const [y, m] = ym.split('-').map(Number) as [number, number]; return `${MONTHS[m - 1]} ${y}`; };
