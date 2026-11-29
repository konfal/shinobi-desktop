/**
 * Spoiler rules for investigations. Uses the app's single spoiler rule, so a
 * case, its canon notes and every link into the archive obey the reader's
 * setting exactly like the rest of SHINOBI.
 */
import type { EntityRef, ReaderProgress } from '../../../database/types.ts';
import { isRevealed } from '../../spoilers/spoilers.ts';

import type { CaseSpec, CanonNote, Evidence, Person } from './schema.ts';

/** A case opens only once every canon point it relies on is revealed. */
export function caseOpen(spec: CaseSpec, progress: ReaderProgress): boolean {
  return isRevealed(spec.gate, progress) && spec.canon.every((c) => isRevealed(c.gate, progress));
}

export interface CaseCard {
  id: string;
  open: boolean;
  /** Withheld for sealed cases: the title alone can spoil. */
  code: string;
  title?: string;
  tagline?: string;
  classification?: string;
  kanji?: string;
}

export function caseCard(spec: CaseSpec, progress: ReaderProgress): CaseCard {
  if (!caseOpen(spec, progress)) return { id: spec.id, open: false, code: spec.code };
  return { id: spec.id, open: true, code: spec.code, title: spec.title, tagline: spec.tagline, classification: spec.classification, kanji: spec.kanji };
}

export const visibleCanon = (spec: CaseSpec, progress: ReaderProgress): CanonNote[] => spec.canon.filter((c) => isRevealed(c.gate, progress));
export const evidenceVisible = (e: Evidence, progress: ReaderProgress) => isRevealed(e.gate, progress);
export const personVisible = (p: Person, progress: ReaderProgress) => isRevealed(p.gate, progress);

/** Links into the main archive, kept only when the reader may see the record. */
export function visibleRefs(refs: EntityRef[], canSee: (r: EntityRef) => boolean): EntityRef[] {
  return refs.filter(canSee);
}
