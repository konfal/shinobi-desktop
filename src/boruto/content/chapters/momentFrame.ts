import { aspectNumber, type AspectRatio } from './editorial.ts';
import type { MomentView } from './story.ts';

/**
 * How a chapter moment's picture is framed, on the phone, the desktop and in
 * the dashboard preview. Pure and tested (momentFrame.test.ts).
 *
 * Why this exists: the moment pictures are whole manga pages (1067 × 1600,
 * about 2:3), while their slots ask for landscape frames (3:2, 4:3). Drawn
 * `contain` in the slot's frame, a page filled less than half of it and the
 * frame's dark surface showed as empty bands on both sides. The files hold
 * no black bars; the bands were the frame.
 *
 * The rule:
 * - `contain` (show the whole picture): the frame takes the picture's own
 *   proportions, read from the registry record's width and height, so the
 *   whole page is shown with no empty band and nothing cut. The slot's
 *   aspect is only the fallback when a record has no dimensions.
 * - `cover` (an editor's deliberate crop): the slot's frame and the
 *   picture's focal point, unchanged. That is editorial crop metadata, so
 *   it is respected in the chapter; the focused viewer shows the whole page.
 *
 * The picture's own `fit` (set in the dashboard) wins over the slot's, as before.
 */
export interface PictureFrame { aspect: number; fit: 'cover' | 'contain'; focus: { x: number; y: number } }

export function momentFrame(
  slot: { aspect: AspectRatio; fit: 'cover' | 'contain' },
  record: { width?: number; height?: number; fit?: 'cover' | 'contain'; focus?: { x: number; y: number } } | undefined,
): PictureFrame {
  const fit = record?.fit ?? slot.fit;
  const own = record?.width && record?.height ? record.width / record.height : undefined;
  const aspect = fit === 'contain' && own ? own : aspectNumber(slot.aspect);
  return { aspect, fit, focus: fit === 'cover' ? record?.focus ?? { x: 0.5, y: 0.5 } : { x: 0.5, y: 0.5 } };
}

/**
 * The size of a moment's frame in a column `available` wide, never taller
 * than `maxHeight`. A tall page shrinks in width to keep its proportions
 * (centred by the caller) rather than being cropped or squeezed, so the
 * frame and the picture always have the same shape.
 */
export function momentSize(aspect: number, available: number, maxHeight: number): { width: number; height: number } {
  if (!(aspect > 0) || !(available > 0)) return { width: Math.max(0, available), height: 0 };
  let width = available;
  let height = width / aspect;
  if (maxHeight > 0 && height > maxHeight) { height = maxHeight; width = height * aspect; }
  return { width: Math.round(width), height: Math.round(height) };
}

/** One picture of a chapter's story, with the moment it belongs to. */
export interface StoryPicture { assetId: string; recordId: string; alt: string; momentIndex: number; momentTitle: string }

/**
 * The chapter's pictures in the order the story shows them (moment by
 * moment, then within a moment), for the focused viewer's previous / next.
 * Only pictures the story already shows: `shown` is the same check the
 * page uses (a usable registry record), and the story itself only lists
 * slots that passed review and the reader's spoiler gates, so the viewer
 * can never reach a picture the page would not draw.
 */
export function storyPictures(moments: readonly MomentView[], shown: (recordId: string) => boolean): StoryPicture[] {
  const out: StoryPicture[] = [];
  for (const m of moments) {
    for (const v of m.visuals) {
      if (v.kind !== 'image' || !shown(v.recordId)) continue;
      out.push({ assetId: v.assetId, recordId: v.recordId, alt: v.slot.alt ?? v.slot.subject, momentIndex: m.index, momentTitle: m.title });
    }
  }
  return out;
}
