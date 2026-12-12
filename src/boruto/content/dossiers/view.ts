import { visibleRefs } from '../chapters/index.ts';
import type { ChapterRef } from '../chronicle/schema.ts';
import type { BorutoGate } from '../schema.ts';
import { isBorutoRevealed, type BorutoProgress } from '../spoilers.ts';
import { dossierOf } from './index.ts';
import type { DossierParagraph, DossierSection } from './schema.ts';

/**
 * What a reader at `progress` may see of an entry's dossier: sections, parts
 * and paragraphs whose gates are revealed. A section or part left with
 * nothing to show is dropped, so no empty heading ever appears. Callers
 * only ask once the entry itself is unlocked.
 */
export interface VisibleDossier {
  sections: { section: DossierSection; text: DossierParagraph[]; parts: { heading: string; gate?: BorutoGate; text: DossierParagraph[] }[]; hidden: number }[];
  /** Chapter references the reader may see: never before the chapter itself (chapters/refGate). */
  chapters: ChapterRef[];
  /** Chapter references held back, counted but never named. */
  chaptersHidden: number;
  /** Paragraphs held back by the reader's progress, across the whole dossier. */
  hidden: number;
}

const ok = (g: BorutoGate | undefined, p: BorutoProgress) => isBorutoRevealed(g, p);

export function visibleDossier(id: string, progress: BorutoProgress): VisibleDossier | undefined {
  const d = dossierOf(id);
  if (!d) return undefined;
  let hidden = 0;
  const sections: VisibleDossier['sections'] = [];
  for (const s of d.sections) {
    const all = [...(s.text ?? []), ...(s.parts ?? []).flatMap((x) => x.text)];
    if (!ok(s.gate, progress)) { hidden += all.length; continue; }
    let sHidden = 0;
    const text = (s.text ?? []).filter((t) => ok(t.gate, progress) || (sHidden++, false));
    const parts: VisibleDossier['sections'][number]['parts'] = [];
    for (const part of s.parts ?? []) {
      if (!ok(part.gate, progress)) { sHidden += part.text.length; continue; }
      const shown = part.text.filter((t) => ok(t.gate, progress) || (sHidden++, false));
      if (shown.length) parts.push({ heading: part.heading, gate: part.gate, text: shown });
    }
    hidden += sHidden;
    if (text.length || parts.length) sections.push({ section: s, text, parts, hidden: sHidden });
  }
  const refs = visibleRefs(d.references.chapters, progress);
  return { sections, chapters: refs.shown, chaptersHidden: refs.hidden, hidden };
}

/** Every paragraph of a dossier with the gates that govern it (section, part, paragraph). Tests and audits. */
export function dossierParagraphs(id: string): { text: string; gates: (BorutoGate | undefined)[] }[] {
  const d = dossierOf(id);
  if (!d) return [];
  const out: { text: string; gates: (BorutoGate | undefined)[] }[] = [];
  for (const s of d.sections) {
    out.push({ text: s.title, gates: [s.gate] });
    for (const t of s.text ?? []) out.push({ text: t.text, gates: [s.gate, t.gate] });
    for (const part of s.parts ?? []) {
      out.push({ text: part.heading, gates: [s.gate, part.gate] });
      for (const t of part.text) out.push({ text: t.text, gates: [s.gate, part.gate, t.gate] });
    }
  }
  for (const r of d.references.chapters ?? []) out.push({ text: r.note, gates: [r.gate] });
  return out;
}
