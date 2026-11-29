import type { EntityKind, EntityRef, Gated, GateStatus, ReaderProgress, SpoilerGate } from '../../database/types.ts';
import { isFactRevealed } from '../spoilers/spoilers.ts';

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

/** Optimal string alignment distance (Damerau–Levenshtein with adjacent swaps). */
export function editDistance(a: string, b: string, max = 3): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
      d[i][j] = v;
      rowMin = Math.min(rowMin, v);
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

export function scoreTerm(query: string, term: string): number {
  if (!query || !term) return 0;
  if (term === query) return 100;
  if (term.startsWith(query)) return 90 - Math.min(20, term.length - query.length);
  const words = term.split(' ');
  if (words.some((w) => w.startsWith(query))) return 75;
  if (term.includes(query)) return 60;
  // Typo tolerance on whole term and individual words.
  const tolerance = query.length <= 4 ? 1 : query.length <= 8 ? 2 : 3;
  let best = Infinity;
  for (const candidate of [term, ...words]) {
    const sameLength = candidate.slice(0, query.length + 1);
    best = Math.min(best, editDistance(query, candidate, tolerance), editDistance(query, sameLength, tolerance));
  }
  return best <= tolerance ? 50 - best * 10 : 0;
}

export function search(docs: SearchDoc[], rawQuery: string, progress: ReaderProgress, limit = 30): SearchHit[] {
  const query = normalize(rawQuery);
  if (!query) return [];
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    if (!isFactRevealed(doc, progress)) continue;
    let best = 0;
    let matched = doc.title;
    for (const t of doc.terms) {
      if (!isFactRevealed(t, progress)) continue;
      // Non-Latin names (kanji/kana) are matched as-is.
      const s = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(t.value)
        ? (t.value.includes(rawQuery.trim()) ? 95 : 0)
        : scoreTerm(query, normalize(t.value));
      if (s > best) { best = s; matched = t.value; }
    }
    if (best > 0) hits.push({ doc, score: best, matched });
  }
  return hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title)).slice(0, limit);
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
