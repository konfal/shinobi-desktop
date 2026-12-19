import { normalize, scoreTerm } from '../search/search.ts';

import { FEATURES, type Feature } from './registry.ts';

/**
 * Search over SHINOBI's own features, alongside content search: "atlas" →
 * World Atlas, "write an essay" → Writing Studio, "how many chapters" →
 * Character Appearances. Uses the same normalisation and typo tolerance as content search.
 */

export interface FeatureHit {
  feature: Feature;
  score: number;
  /** The name, alias or intent that matched. */
  matched: string;
  /** True when the query reads as something to do ("write an essay"). */
  action: boolean;
}

/** A one-letter typo (score 40) is allowed from five characters up; shorter queries must prefix-match. */
const minScore = (query: string) => (query.length >= 5 ? 40 : 50);

// The vocabulary comes from the fixed feature registry.
const vocabulary = new Map<string,string>();
function normalized(term:string) {
  let n = vocabulary.get(term);
  if (n===undefined) { n=normalize(term); vocabulary.set(term,n); }
  return n;
}

export function searchFeatures(rawQuery: string, limit = 5, features: readonly Feature[] = FEATURES): FeatureHit[] {
  const query = normalize(rawQuery);
  if (query.length < 2) return [];
  const hits: FeatureHit[] = [];
  for (const f of features) {
    let best = 0;
    let matched = f.name;
    let action = false;
    const consider = (term: string, isAction: boolean, weight = 0) => {
      const s = scoreTerm(query, normalized(term));
      // A short query may only prefix-match ("at" → atlas), never typo-match.
      const ok = query.length >= 4 || s >= 75;
      if (ok && s + weight > best) { best = s + weight; matched = term; action = isAction; }
    };
    consider(f.name, false, 2);
    for (const a of f.aliases) consider(a, false);
    for (const i of f.intents ?? []) {
      consider(i, true);
      // "i want to write an essay" — the intent appears inside a longer query.
      const n = normalized(i);
      if (n.length >= 6 && query.includes(n) && 70 > best) { best = 70; matched = i; action = true; }
    }
    if (best >= minScore(query)) hits.push({ feature: f, score: best - (f.parent ? 1 : 0), matched, action });
  }
  return hits.sort((a, b) => b.score - a.score || a.feature.priority - b.feature.priority).slice(0, limit);
}
