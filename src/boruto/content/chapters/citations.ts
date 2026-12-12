import { borutoEntry } from '../catalogue.ts';
import { CHRONICLE } from '../chronicle/index.ts';
import type { ChapterRef } from '../chronicle/schema.ts';
import { DOSSIERS } from '../dossiers/index.ts';
import { isVisible } from '../repository.ts';
import type { BorutoEntry } from '../schema.ts';
import type { BorutoProgress } from '../spoilers.ts';

import { chapterId, kindOf, refEnd, refVisible, type ChapterSeries, type ReferenceKind } from './index.ts';

/**
 * The reverse index: for every chapter, the places in SHINOBI that cite it.
 * Built once from the structured references of the dossiers (people,
 * powers, groups, places) and the Chronicle articles (events), never stored
 * twice. A chapter page shows what SHINOBI says happens there through these
 * notes, so there is no second, unchecked summary to drift from them.
 */
export interface Citation {
  /** The catalogue record that cites the chapter. */
  entryId: string;
  ref: ChapterRef;
  kind: ReferenceKind;
  /** Where the citation lives. */
  layer: 'dossier' | 'chronicle';
}

let index: Map<string, Citation[]> | undefined;

function build(): Map<string, Citation[]> {
  const m = new Map<string, Citation[]>();
  const add = (entryId: string, ref: ChapterRef, layer: Citation['layer']) => {
    for (let n = ref.from; n <= refEnd(ref); n++) {
      const key = chapterId(ref.series, n);
      const list = m.get(key) ?? [];
      // One record citing the same chapter twice (two notes) keeps both; the same note twice is kept once.
      if (!list.some((c) => c.entryId === entryId && c.ref.note === ref.note)) list.push({ entryId, ref, kind: kindOf(ref), layer });
      m.set(key, list);
    }
  };
  for (const d of DOSSIERS) for (const r of d.references.chapters ?? []) add(d.id, r, 'dossier');
  for (const a of CHRONICLE) for (const r of a.references.chapters ?? []) add(a.id, r, 'chronicle');
  return m;
}

export function allCitations(): Map<string, Citation[]> {
  index ??= build();
  return index;
}

export interface VisibleCitation extends Citation { entry: BorutoEntry }

/**
 * What a reader may see cited from one chapter: the citing record must be
 * open to them and the reference itself revealed (refGate). Everything else
 * is counted, never named.
 */
export function citationsOf(series: ChapterSeries, n: number, p: BorutoProgress): { shown: VisibleCitation[]; hidden: number } {
  const list = allCitations().get(chapterId(series, n)) ?? [];
  const shown: VisibleCitation[] = [];
  let hidden = 0;
  for (const c of list) {
    const entry = borutoEntry(c.entryId);
    if (entry && isVisible(entry, p) && refVisible(c.ref, p)) shown.push({ ...c, entry });
    else hidden++;
  }
  // Exact single-chapter citations first, then the narrowest ranges.
  shown.sort((a, b) => (refEnd(a.ref) - a.ref.from) - (refEnd(b.ref) - b.ref.from));
  return { shown, hidden };
}

