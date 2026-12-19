import type { EntityKind, EntityRef, Gated, GateStatus, ReaderProgress, SpoilerGate } from '../../database/types.ts';
import { isFactRevealed } from '../spoilers/spoilers.ts';
import { compareText } from '../../utils/compare.ts';

/**
 * Client-side search used offline and for the bundled sample content.
 * Mirrors the server strategy (full-text + trigram): normalised exact/prefix
 * matching first, then edit-distance typo tolerance.
 */

export interface SearchDoc {
  ref: EntityRef;
  title: string;
  subtitle: string;
  /** Searchable names. Gated so aliases cannot leak spoilers. */
  terms: Gated<string>[];
  gate?: SpoilerGate;
  gateStatus?: GateStatus;
}

export interface SearchHit {
  doc: SearchDoc;
  score: number;
  matched: string;
}

/** Lowercase, strip accents/macrons, unify common romanisations (ō/ou/oo → o). */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ou|oo/g, 'o')
    .replace(/uu/g, 'u')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Optimal string alignment distance (Damerau–Levenshtein with adjacent swaps).
 * Keeps only the three rows the recurrence reads, reused between calls: search
 * runs this for many terms per keystroke, and the Manga Finder for many words
 * per question, so allocating a full matrix each time showed up on phones.
 */
let rowA = new Int32Array(32);
let rowB = new Int32Array(32);
let rowC = new Int32Array(32);
export function editDistance(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const n = b.length;
  if (rowA.length <= n) { rowA = new Int32Array(n + 1); rowB = new Int32Array(n + 1); rowC = new Int32Array(n + 1); }
  let prev2 = rowA; // row i-2
  let prev = rowB; // row i-1
  let cur = rowC; // row i
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    let rowMin = i;
    const ai = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const bj = b.charCodeAt(j - 1);
      const cost = ai === bj ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && ai === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === bj) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    const t = prev2; prev2 = prev; prev = cur; cur = t;
  }
  return prev[n];
}

export function scoreTerm(query: string, term: string): number {
  if (!query || !term) return 0;
  const words = term.split(' ');
  return directScore(query,term,words) || typoScore(query,term,words);
}

/** `scoreTerm` with the term's words already split. */
function directScore(query: string, term: string, words: readonly string[]): number {
  if (!query || !term) return 0;
  if (term === query) return 100;
  if (term.startsWith(query)) return 90 - Math.min(20, term.length - query.length);
  if (words.some((w) => w.startsWith(query))) return 75;
  return term.includes(query) ? 60 : 0;
}

// Names and aliases repeat many of the same words. Share one bounded distance
// per distinct candidate within a query, then let the cache go.
function typoScore(query:string, term:string, words:readonly string[], cache?:Map<string,number>) {
  if (!term) return 0;
  const tolerance = query.length <= 4 ? 1 : query.length <= 8 ? 2 : 3;
  let best = tolerance + 1;
  function compare(word:string) {
    if (Math.abs(query.length-word.length) >= best) return;
    let distance = cache?.get(word);
    if (distance === undefined) {
      distance = editDistance(query,word,tolerance);
      cache?.set(word,distance);
    }
    if (distance < best) best = distance;
  }
  for (let i=-1; i < (words.length>1 ? words.length : 0); i++) {
    const candidate = i===-1 ? term : words[i]!;
    if (candidate.length>query.length+1) compare(candidate.slice(0,query.length+1));
    compare(candidate);
    // Exact and prefix matches were handled in directScore.
    if (best <= 1) break;
  }
  return best <= tolerance ? 50 - best * 10 : 0;
}

const NON_LATIN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/** A term as search compares it, worked out once per document set instead of on every keystroke. */
interface PreparedTerm { raw: string; nonLatin: boolean; norm: string; words: string[] }
const prepared = new WeakMap<readonly SearchDoc[], PreparedTerm[][]>();
function prepare(docs: readonly SearchDoc[]): PreparedTerm[][] {
  let out = prepared.get(docs);
  if (!out) {
    out = docs.map((d) => d.terms.map((t) => {
      const nonLatin = NON_LATIN.test(t.value);
      const norm = nonLatin ? '' : normalize(t.value);
      return { raw: t.value, nonLatin, norm, words: norm.split(' ') };
    }));
    prepared.set(docs, out);
  }
  return out;
}

/** Prepare normalised terms while the empty search page is idle. */
export function prepareSearch(docs: readonly SearchDoc[]) {
  prepare(docs);
}

export function search(docs: SearchDoc[], rawQuery: string, progress: ReaderProgress, limit = 30): SearchHit[] {
  const query = normalize(rawQuery);
  if (!query) return [];
  const raw = rawQuery.trim();
  const terms = prepare(docs);
  const hits: SearchHit[] = [];
  const unmatched: number[] = [];
  for (let d = 0; d < docs.length; d++) {
    const doc = docs[d]!;
    if (!isFactRevealed(doc, progress)) continue;
    let best = 0;
    let matched = doc.title;
    const prep = terms[d]!;
    for (let i = 0; i < doc.terms.length; i++) {
      const t = doc.terms[i]!;
      if (!isFactRevealed(t, progress)) continue;
      const p = prep[i]!;
      // Non-Latin names (kanji/kana) are matched as-is.
      const s = p.nonLatin ? (p.raw.includes(raw) ? 95 : 0) : directScore(query, p.norm, p.words);
      if (s > best) { best = s; matched = t.value; }
    }
    if (best > 0) hits.push({ doc, score: best, matched });
    else unmatched.push(d);
  }
  // Even the weakest direct match outranks a typo, so there is no need to
  // scan fuzzy candidates if they could never reach the displayed page.
  if (hits.length < limit) {
    const cache = new Map<string,number>();
    for (const d of unmatched) {
      const doc = docs[d]!;
      let best = 0;
      let matched = doc.title;
      for (let i = 0; i < doc.terms.length; i++) {
        const p = terms[d]![i]!;
        if (p.nonLatin || !isFactRevealed(doc.terms[i]!,progress)) continue;
        const score = typoScore(query,p.norm,p.words,cache);
        if (score > best) { best=score; matched=p.raw; }
        if (best === 40) break;
      }
      if (best > 0) hits.push({doc,score:best,matched});
    }
  }
  return hits.sort((a, b) => b.score - a.score || compareText(a.doc.title, b.doc.title)).slice(0, limit);
}

export const kindLabels: Record<EntityKind, string> = {
  character: 'Characters',
  jutsu: 'Jutsu',
  clan: 'Clans',
  village: 'Villages',
  organization: 'Organizations',
  location: 'Locations',
  event: 'Historical events',
  era: 'Historical eras',
};

/** Groups hits by entity kind, preserving the order of each group's best hit. */
export function groupHits(hits: SearchHit[]): { kind: EntityKind; hits: SearchHit[] }[] {
  const groups = new Map<EntityKind, SearchHit[]>();
  for (const h of hits) {
    const g = groups.get(h.doc.ref.kind) ?? [];
    g.push(h);
    groups.set(h.doc.ref.kind, g);
  }
  return [...groups].map(([kind, list]) => ({ kind, hits: list }));
}
