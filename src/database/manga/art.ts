import type { ImageRecord } from '../media.ts';
import { imagesFor } from '../media.ts';
import type { ReaderProgress } from '../types.ts';
import type { ChapterContent } from './schema.ts';
import { isChapterRevealed, isPointRevealed } from './visibility.ts';

/** Reserved event keys keep this artwork separate from archive covers and from Boruto. */
export const chapterArt = (n: number) => ({ kind: 'event' as const, id: 'naruto-chapter-' + n });
export function artChapter(kind: string, id: string) {
  const match = kind === 'event' && /^naruto-chapter-([1-9]\d{0,2})$/.exec(id);
  return match && Number(match[1]) <= 700 ? Number(match[1]) : undefined;
}

export type Slot = { key: string; label: string; ratio: number; revealAt: number; index: number };
type SlotEvent = Pick<ChapterContent['events'][number], 'id' | 'title' | 'masks' | 'revealAt'>;
export function artSlots(c: { number: number; events: SlotEvent[] }): Slot[] {
  return [
    { key: 'intro', label: 'Chapter introduction', ratio: 2.4, revealAt: c.number, index: 0 },
    ...c.events.map((e, i) => ({
      key: 'moment-' + e.id,
      label: e.title,
      ratio: 16 / 9,
      revealAt: Math.max(c.number, e.revealAt ?? 0, ...(e.masks ?? []).map((m) => m.revealedAt)),
      index: i + 1,
    })),
    { key: 'context', label: 'Story context', ratio: 2, revealAt: c.number, index: 0 },
  ];
}
export const artId = (n: number, key: string) => 'event-' + chapterArt(n).id + '-gallery-' + key;
export function frameRatio(slot: Slot, img: Pick<ImageRecord, 'fit' | 'width' | 'height'>) {
  return img.fit === 'contain' && img.width && img.height ? img.width / img.height : slot.ratio;
}
export interface Illustration {
  slot: Slot;
  file: ImageRecord;
  picture: { assetId: string; recordId: string; alt: string; momentIndex: number; momentTitle: string };
}

/** The caller passes only visible moments. A chapter assignment must also pass its own
 * provenance and reveal point. Unknown identities never get substitute scene artwork. */
export function illustrations(
  c: ChapterContent,
  progress: ReaderProgress,
  files: readonly ImageRecord[],
): Illustration[] {
  if (
    !isChapterRevealed(c.number, progress) ||
    c.characters.some((x) => x.mask && !isPointRevealed(x.mask.revealedAt, progress)) ||
    c.events.some((e) => e.masks?.some((m) => !isPointRevealed(m.revealedAt, progress)))
  )
    return [];
  const records = imagesFor(files, chapterArt(c.number), ['gallery'], progress, true);
  if (!records.length) return [];
  return artSlots(c).flatMap((slot) => {
    const file = records.find((r) => r.id === artId(c.number, slot.key));
    if (!file || !isPointRevealed(slot.revealAt, progress)) return [];
    return [
      {
        slot,
        file,
        picture: {
          assetId: slot.key,
          recordId: file.id,
          alt: file.caption || slot.label,
          momentIndex: slot.index,
          momentTitle: slot.label,
        },
      },
    ];
  });
}
