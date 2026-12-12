/**
 * The image presentation contract: how a picture is framed, fitted and
 * anchored. One pure module, read by the app (BorutoImage) and, verbatim, by
 * the image dashboard (served to the browser as /framing.js), so the
 * dashboard's preview and the phone draw the same composition from the same
 * rules. It has no imports on purpose: the dashboard loads it as a plain
 * script after stripping the types.
 *
 * The rules:
 * - A frame of its own ("region": detail headers, feature cards, bands) takes
 *   the picture's own aspect ratio, clamped to a range that suits what the
 *   picture shows. The frame adapts to the art, so a wide manga panel stays a
 *   wide panel instead of being squeezed into a strip. The size is known from
 *   the registry before the image loads, so the page never jumps.
 * - A fixed square ("thumb": list rows, crests, network nodes) is filled
 *   (cover) around the focal point. Only objects are kept whole there, when a
 *   cover would cut away more than a third of them.
 * - Objects and emblems keep the whole picture (contain) when the frame would
 *   cut more than a sliver; the space left is the frame's own plain surface
 *   (or transparency). Never a blurred copy of the picture.
 * - The dashboard's focal point always wins. Without one, people keep their
 *   upper part (faces), tall techniques their upper third, the rest the centre.
 */

export type EntryKind = 'character' | 'ability' | 'artifact' | 'clan' | 'organization' | 'team' | 'village' | 'location' | 'event' | 'era';

/** What kind of picture an entry has, which decides how it is framed. */
export type ArtKind = 'figure' | 'technique' | 'object' | 'emblem' | 'scene';

export const ART_KIND: Record<EntryKind, ArtKind> = {
  character: 'figure',
  ability: 'technique',
  artifact: 'object',
  clan: 'emblem', organization: 'emblem', team: 'emblem',
  village: 'scene', location: 'scene', event: 'scene', era: 'scene',
};

/**
 * Aspect ranges (width / height) a region frame may take, per kind of picture.
 * Wide enough at the top (3:1) that a manga panel is shown whole.
 */
export const FRAME_RANGE: Record<ArtKind, readonly [number, number]> = {
  figure: [4 / 5, 1],
  technique: [4 / 5, 3],
  object: [4 / 5, 2],
  emblem: [1, 3],
  scene: [4 / 3, 3],
};

/** The share of the picture a cover may cut away in a region frame before the whole picture is shown instead. */
const MAX_CROP: Record<ArtKind, number> = { figure: 1, technique: 1, object: 0.06, emblem: 0.2, scene: 1 };
/** The same in a fixed square. A thumbnail is a recognition cue: only objects are kept whole. */
const MAX_CROP_THUMB: Record<ArtKind, number> = { figure: 1, technique: 1, object: 0.34, emblem: 1, scene: 1 };

export type Fit = 'cover' | 'contain';

/**
 * What the contract needs to know of a picture: its size, the dashboard's
 * focal point, and the dashboard's composition override (`fit`: fill the
 * frame, or show the whole picture), which wins over every automatic rule.
 */
export interface ImageShape { width?: number; height?: number; focus?: { x: number; y: number }; fit?: Fit }

export const aspectOf = (img?: ImageShape) => (img?.width && img?.height ? img.width / img.height : undefined);

export const clampAspect = (a: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, a));

/** The frame aspect for a picture: its own ratio within the kind's range, or the fallback (placeholder) ratio. */
export function frameAspect(kind: ArtKind, img: ImageShape | undefined, fallback: number, range: readonly [number, number] = FRAME_RANGE[kind]): number {
  const a = aspectOf(img);
  return clampAspect(a ?? fallback, range);
}

/** The share of the image a cover fit cuts away in a frame (0 when the shapes match). */
export function coverCrop(imageAspect: number, frame: number): number {
  return imageAspect > frame ? 1 - frame / imageAspect : 1 - imageAspect / frame;
}

/** Cover unless that would cut too much of a picture that must stay whole (objects, emblems). */
export function fitFor(kind: ArtKind, img: ImageShape | undefined, frame: number | undefined, thumb = false): Fit {
  const a = aspectOf(img);
  if (!a || !frame) return kind === 'object' ? 'contain' : 'cover';
  return coverCrop(a, frame) <= (thumb ? MAX_CROP_THUMB : MAX_CROP)[kind] + 1e-9 ? 'cover' : 'contain';
}

/**
 * Where a cover crop is anchored, as fractions (CSS object-position and
 * expo-image contentPosition read them the same way). The dashboard's focal
 * point wins; otherwise people and tall techniques keep their upper part
 * (faces sit there), everything else stays centred.
 */
export function focusFor(kind: ArtKind, img: ImageShape | undefined, frame: number | undefined): { x: number; y: number } {
  if (img?.focus) return img.focus;
  const a = aspectOf(img);
  const taller = a && frame ? a < frame : false;
  if (kind === 'figure') return { x: 0.5, y: 0.2 };
  return { x: 0.5, y: taller && kind === 'technique' ? 0.28 : 0.5 };
}

export type FrameContext = 'region' | 'thumb';

export interface Presentation {
  /** Width / height of the frame. */
  aspect: number;
  fit: Fit;
  /** Anchor of the picture inside the frame, as fractions (centre when contained). */
  focus: { x: number; y: number };
}

/**
 * The whole contract in one call: the frame, the fit and the anchor for a
 * picture of a kind in a context. `frame` fixes the frame (a card that is
 * already sized); otherwise a region takes the picture's own shape within
 * `range`, and a thumb is square.
 */
export function present(kind: ArtKind, img: ImageShape | undefined, context: FrameContext, opts: { fallback?: number; range?: readonly [number, number]; frame?: number } = {}): Presentation {
  const thumb = context === 'thumb';
  const aspect = opts.frame ?? (thumb ? 1 : frameAspect(kind, img, opts.fallback ?? 16 / 9, opts.range));
  const fit = img?.fit ?? fitFor(kind, img, aspect, thumb);
  return { aspect, fit, focus: fit === 'cover' ? focusFor(kind, img, aspect) : { x: 0.5, y: 0.5 } };
}

/**
 * The Naruto universe's frames are fixed by the placement (ArtFrame,
 * EntityThumb, the thumbnail sheets) and always cover. Without a focal point,
 * list thumbnails keep the top edge (as scripts/thumbs.ts cuts them) and every
 * other placement the centre.
 */
export function narutoFocus(role: string, img: ImageShape | undefined): { x: number; y: number } {
  if (img?.focus) return img.focus;
  return role === 'thumbnail' ? { x: 0.5, y: 0 } : { x: 0.5, y: 0.5 };
}

/* ------------------------------------------------------------------ */
/* Archive rows: the picture communicates what the entry is            */
/* ------------------------------------------------------------------ */

/**
 * Every archive list (both universes) gives an entry's picture the
 * composition of what the entry IS, not one universal circle:
 *
 * - individual: one person, a compact circle. The face is the cue.
 * - group: a clan, organisation or team, a landscape frame wide enough to
 *   show several people. Group artwork is wide (most banners are 3:1); a
 *   circle kept one face of it at best.
 * - technique: a technique or power, a 4:3 plate that keeps a panel or an
 *   effect readable.
 * - object: an artefact or tool, a 4:3 plate that keeps the object whole
 *   (a light trim at most; beyond it the whole picture is shown).
 * - environment: a village or place, a 16:9 landscape.
 * - event: an event or era, a 16:9 cinematic still.
 *
 * Every layout shares one image height (`rowArt`), so rows keep one rhythm
 * whatever their layout; only the width follows the composition. One archive
 * lists one kind, so its rows align exactly.
 */
export type RowLayout = 'individual' | 'group' | 'technique' | 'object' | 'environment' | 'event';

/** The layout for each kind of entry. Naruto's `jutsu` reads as a technique. */
export const ROW_LAYOUT: Record<EntryKind | 'jutsu', RowLayout> = {
  character: 'individual',
  clan: 'group', organization: 'group', team: 'group',
  ability: 'technique', jutsu: 'technique',
  artifact: 'object',
  village: 'environment', location: 'environment',
  event: 'event', era: 'event',
};

export interface RowFrame {
  /** Width / height of the picture frame. */
  aspect: number;
  /** Circle for a person; a softly rounded plate for everything else. */
  shape: 'circle' | 'rounded';
  /** Image slots that can stand for the entry in this frame, best first: a group row takes the group banner before any single portrait. */
  roles: readonly string[];
  /** The share of the picture a cover may cut away before the whole picture is shown instead. */
  maxCrop: number;
  /**
   * The same for a picture taller than the frame, when that differs: a tall
   * technique keeps its upper part (the face, the effect) and can lose more
   * of its foot than a wide manga panel can lose of its sides.
   */
  maxCropTall?: number;
  /** What the layout is called in the dashboard. */
  label: string;
}

export const ROW_FRAME: Record<RowLayout, RowFrame> = {
  individual: { aspect: 1, shape: 'circle', roles: ['thumbnail', 'portrait', 'hero'], maxCrop: 1, label: 'Individual · circle portrait' },
  group: { aspect: 2, shape: 'rounded', roles: ['banner', 'hero', 'environment', 'thumbnail', 'portrait'], maxCrop: 0.45, label: 'Group · 2:1 landscape' },
  technique: { aspect: 4 / 3, shape: 'rounded', roles: ['hero', 'thumbnail', 'environment'], maxCrop: 0.4, maxCropTall: 0.5, label: 'Technique · 4:3 plate' },
  object: { aspect: 4 / 3, shape: 'rounded', roles: ['hero', 'thumbnail'], maxCrop: 0.26, label: 'Object · 4:3 plate, whole beyond a light crop' },
  environment: { aspect: 16 / 9, shape: 'rounded', roles: ['environment', 'hero', 'banner', 'thumbnail'], maxCrop: 0.45, label: 'Environment · 16:9 landscape' },
  event: { aspect: 16 / 9, shape: 'rounded', roles: ['hero', 'environment', 'banner', 'thumbnail'], maxCrop: 0.45, label: 'Event · 16:9 cinematic' },
};

/**
 * The size of a row's picture on a screen `screenWidth` points wide: one
 * height for every layout (52–64 pt by screen), the width from the frame,
 * never more than a third of the screen so the text keeps its room.
 */
export function rowArt(layout: RowLayout, screenWidth: number): { width: number; height: number } {
  const f = ROW_FRAME[layout];
  let height = Math.round(Math.min(64, Math.max(52, screenWidth * 0.155)));
  let width = Math.round(height * f.aspect);
  const max = Math.round(screenWidth * 0.33);
  if (width > max) { width = max; height = Math.round(max / f.aspect); }
  return { width, height };
}

/**
 * How a picture sits in a row frame: cover around the focal point unless that
 * cuts more than the layout allows (then the whole picture, on the frame's
 * plain surface). The dashboard's own `fit` and focal point win.
 */
export function rowPresentation(layout: RowLayout, img: ImageShape | undefined): Presentation {
  const f = ROW_FRAME[layout];
  const a = aspectOf(img);
  const tall = !!a && a < f.aspect;
  const limit = tall ? f.maxCropTall ?? f.maxCrop : f.maxCrop;
  const auto: Fit = !a ? (layout === 'object' ? 'contain' : 'cover') : coverCrop(a, f.aspect) <= limit + 1e-9 ? 'cover' : 'contain';
  const fit = img?.fit ?? auto;
  const upper = layout === 'individual' ? 0.2 : layout === 'technique' && tall ? 0.28 : 0.5;
  const focus = fit === 'contain' ? { x: 0.5, y: 0.5 } : img?.focus ?? { x: 0.5, y: upper };
  return { aspect: f.aspect, fit, focus };
}

/* ------------------------------------------------------------------ */
/* The universe selector: hero artwork for each world                  */
/* ------------------------------------------------------------------ */

/** Fixed parts of the selector (points): header, footnote, gap between doors, each door's text band, side padding. */
export const UNIVERSE_DOOR = { header: 92, footnote: 44, gap: 14, text: 116, pad: 20, minAspect: 1.3 } as const;

/**
 * The artwork frame of one door of the universe selector on a screen. Each
 * door is its artwork over its own text band (text never sits on the art),
 * and the artwork always covers around the focal point. On very tall phones
 * it stops at UNIVERSE_DOOR.minAspect (never a tall poster) and the screen
 * centres the doors instead. The dashboard draws
 * its previews with this same function at real phone sizes.
 */
export function universeDoor(screenWidth: number, screenHeight: number, insets: { top: number; bottom: number } = { top: 24, bottom: 16 }): { width: number; height: number; aspect: number } {
  const d = UNIVERSE_DOOR;
  const width = screenWidth - d.pad * 2;
  const doors = screenHeight - (insets.top + 18) - (insets.bottom + 16) - d.header - d.footnote - d.gap;
  const height = Math.max(96, Math.min(Math.round(width / d.minAspect), Math.round(doors / 2 - d.text)));
  return { width, height, aspect: width / height };
}
