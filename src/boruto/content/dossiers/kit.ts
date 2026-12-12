import type { ChapterRef } from '../chronicle/schema.ts';
import type { BorutoGate } from '../schema.ts';
import type { Continuity, DossierParagraph } from './schema.ts';

export { G, at, p, tbv } from '../kit.ts';

/** Attach presentation to its source passage, never to its position after filtering. */
export const topic = (title: string, paragraph: DossierParagraph, ...related: string[]): DossierParagraph =>
  ({ ...paragraph, topic: title, ...(related.length ? { related } : {}) });

/** The dossier's reading of the story, not something it states. Shown with a marker. */
export const reading = (text: string, gate?: BorutoGate): DossierParagraph => (gate ? { text, gate, interpretation: true } : { text, interpretation: true });

/** A paragraph from outside the main manga (anime-only, a film, a novel…). */
export const from = (continuity: Continuity, text: string, gate?: BorutoGate): DossierParagraph => (gate ? { text, gate, continuity } : { text, continuity });

/**
 * A chapter reference. Statuses follow the Chronicle's: `listed` when the
 * published chapter listing pins it, `partial` when it rests on reviews,
 * recaps or one source only.
 */
export function ch(
  series: 'manga' | 'tbv', range: number | [number, number], note: string,
  opts: { precision?: 'chapter' | 'volume'; status?: 'listed' | 'partial'; gate?: BorutoGate } = {},
): ChapterRef {
  const [fromCh, to] = typeof range === 'number' ? [range, undefined] : range;
  return {
    series, from: fromCh, ...(to !== undefined ? { to } : {}), note,
    precision: opts.precision ?? 'chapter',
    status: opts.status ?? 'listed',
    ...(opts.gate ? { gate: opts.gate } : {}),
  };
}
