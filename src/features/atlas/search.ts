import type { ArchiveEntry, ReaderProgress } from '../../database/types.ts';
import { search, type SearchDoc } from '../search/search.ts';

import { PLACES } from './data/places.ts';
import { CATEGORY_LABEL } from './model.ts';
import type { AtlasPlaceSpec } from './types.ts';

/**
 * Atlas search runs on SHINOBI's own search engine (features/search) over
 * documents built from the canonical place records plus the atlas aliases
 * ("Leaf" → Konohagakure). Spoiler gates travel with every name, so the
 * engine filters before anything is returned. Pure — tested.
 */

export interface AtlasSearchResult {
  hits: { id: string; name: string; matched: string; category: string; precision: AtlasPlaceSpec['precision'] }[];
  /**
   * How many places match only beyond the reader's spoiler setting. Their
   * names are never returned — this lets the UI say "a place matching this
   * exists further in the story" instead of "no such place".
   */
  hiddenMatches: number;
}

const docsCache = new WeakMap<ArchiveEntry[], SearchDoc[]>();

export function atlasDocs(archive: ArchiveEntry[], specs: AtlasPlaceSpec[] = PLACES): SearchDoc[] {
  const cached = specs === PLACES ? docsCache.get(archive) : undefined;
  if (cached) return cached;
  const byId = new Map(archive.map((a) => [a.id, a]));
  const docs: SearchDoc[] = [];
  for (const s of specs) {
    const a = byId.get(s.id);
    if (!a || a.kind !== s.kind) continue;
    docs.push({
      ref: { kind: s.kind, id: s.id },
      title: a.name,
      subtitle: CATEGORY_LABEL[s.category],
      gate: a.gate,
      gateStatus: a.gateStatus,
      terms: [{ value: a.name }, ...(a.nameJp ? [{ value: a.nameJp }] : []), ...(s.aliases ?? [])],
    });
  }
  if (specs === PLACES) docsCache.set(archive, docs);
  return docs;
}

export function searchPlaces(archive: ArchiveEntry[], query: string, progress: ReaderProgress, specs: AtlasPlaceSpec[] = PLACES): AtlasSearchResult {
  const docs = atlasDocs(archive, specs);
  const visible = search(docs, query, progress, 20);
  const all = progress.mode === 'full' ? visible : search(docs, query, { mode: 'full' }, 20);
  const seen = new Set(visible.map((h) => h.doc.ref.id));
  const spec = new Map(specs.map((s) => [s.id, s]));
  return {
    hits: visible.map((h) => ({
      id: h.doc.ref.id, name: h.doc.title, matched: h.matched, category: h.doc.subtitle,
      precision: spec.get(h.doc.ref.id)!.precision,
    })),
    hiddenMatches: all.filter((h) => !seen.has(h.doc.ref.id)).length,
  };
}
