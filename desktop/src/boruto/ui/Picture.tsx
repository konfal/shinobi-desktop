import { memo, useState, type CSSProperties } from 'react';

import { imageKeyOf } from '@/boruto/content/catalogue';
import type { BorutoEntry } from '@/boruto/content/schema';
import { aspect } from '@/boruto/design/tokens';
import { ART_KIND, frameAspect, present, ROW_FRAME, ROW_LAYOUT, rowPresentation, type ArtKind } from '@/boruto/ui/artPresentation';
import { COVER_FALLBACK, imagesFor, type ImageRecord, type ImageRole } from '@/database/media';
import { imageRecords } from '@/database/repository';

import { imageSrc } from '../../platform/images';

import { Emblem, type EmblemShape } from './Celestial';

/**
 * Boruto pictures on the desktop. Same registry, same slots, same
 * presentation contract as the phone (src/boruto/ui/BorutoImage.tsx and
 * artPresentation.ts): an entry's picture comes from its own `bor-<id>`
 * slot in the shared image registry, fills or is shown whole by the same
 * rules the dashboard previews with, around the dashboard's focal point.
 * Never a blurred copy behind it, never a substitute picture: without art
 * (or while it loads, or if it fails) the kanji placeholder holds the frame.
 */

export type Placement = 'portrait' | 'hero' | 'thumbnail' | 'environment' | 'banner';

const PLACEMENT_LABEL: Record<Placement, string> = {
  portrait: 'Portrait', hero: 'Key art', thumbnail: 'Thumb', environment: 'Panorama', banner: 'Banner',
};

/** Image families get a matching placeholder geometry (as on the phone). */
export const SHAPE: Record<BorutoEntry['kind'], EmblemShape> = {
  character: 'rings', ability: 'diamond', artifact: 'diamond', clan: 'hex', organization: 'hex', team: 'hex',
  village: 'orbit', location: 'orbit', event: 'rings', era: 'orbit',
};

/** No Naruto spoiler gates apply to Boruto slots: covers follow the Boruto entry's own gate, checked by the caller. */
const NO_GATE = { mode: 'full' } as const;

export function borutoCover(entry: BorutoEntry, placement: Placement): ImageRecord | undefined {
  return imagesFor(imageRecords(), imageKeyOf(entry), COVER_FALLBACK[placement], NO_GATE, true)[0];
}

export function borutoRowImage(entry: BorutoEntry): ImageRecord | undefined {
  return imagesFor(imageRecords(), imageKeyOf(entry), ROW_FRAME[ROW_LAYOUT[entry.kind]].roles as readonly ImageRole[], NO_GATE, true)[0];
}

/** The picture an entry shows in a placement and its frame (width / height), known before the picture loads. */
export function borutoArt(entry: BorutoEntry, placement: Placement, opts?: { fallback?: number; range?: readonly [number, number] }) {
  const image = borutoCover(entry, placement);
  const kind: ArtKind = ART_KIND[entry.kind];
  return { image, kind, frame: frameAspect(kind, image, opts?.fallback ?? aspect[placement], opts?.range) };
}

/** The placeholder: a kanji chosen for its meaning, in a lit frame, at the exact proportions of the art to come. */
export const KanjiPlaceholder = memo(function KanjiPlaceholder({ kanji, meaning, placement, shape = 'rings', framed = true, decorative }: {
  kanji: string; meaning?: string; placement: Placement; shape?: EmblemShape; framed?: boolean; decorative?: boolean;
}) {
  return (
    <div className="b-ph" data-long={kanji.length > 1 || undefined} data-framed={framed || undefined}
      role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : meaning ? `${kanji}: ${meaning}. Artwork not yet added.` : 'Artwork not yet added.'}>
      <Emblem shape={shape} className="b-ph__emblem" />
      <span className="b-ph__kanji" aria-hidden="true">{kanji}</span>
      {framed ? (
        <>
          <i className="b-ph__corner" data-pos="tl" /><i className="b-ph__corner" data-pos="tr" />
          <i className="b-ph__corner" data-pos="bl" /><i className="b-ph__corner" data-pos="br" />
          <span className="b-ph__tag" aria-hidden="true">{PLACEMENT_LABEL[placement]} · 画</span>
        </>
      ) : null}
    </div>
  );
});

/** One registry picture, drawn once it has actually loaded; a failure leaves the placeholder. */
function Loaded({ image, fit, focus, alt, eager, onState }: {
  image: ImageRecord; fit: 'cover' | 'contain'; focus: { x: number; y: number }; alt: string; eager?: boolean;
  onState: (s: 'loaded' | 'failed') => void;
}) {
  const src = imageSrc(image);
  if (!src) return null;
  return (
    <img className="b-img" src={src} alt={alt} draggable={false} loading={eager ? 'eager' : 'lazy'} decoding="async"
      style={{ objectFit: fit, objectPosition: fit === 'cover' ? `${focus.x * 100}% ${focus.y * 100}%` : 'center' }}
      onLoad={() => onState('loaded')} onError={() => onState('failed')} />
  );
}

function useLoad(id: string | undefined) {
  const [state, setState] = useState<{ id?: string; s: 'loading' | 'loaded' | 'failed' }>({ s: 'loading' });
  const s = state.id === id ? state.s : 'loading';
  return { state: s, set: (next: 'loaded' | 'failed') => setState({ id, s: next }) };
}

interface ImageProps {
  entry: BorutoEntry;
  placement: Placement;
  /** Width / height of the frame, when it differs from the placement's usual shape. */
  frame?: number;
  fit?: 'cover' | 'contain';
  framed?: boolean;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
  /** The picture is described by text next to it: hide it from screen readers. */
  decorative?: boolean;
}

/** The single way a Boruto screen shows an entry's picture (phone: BorutoImage). The caller sizes the frame. */
export const BorutoImage = memo(function BorutoImage({ entry, placement, frame, fit, framed = true, eager, className, style, decorative }: ImageProps) {
  const image = borutoCover(entry, placement);
  const load = useLoad(image?.id);
  const show = image && load.state !== 'failed' ? image : undefined;
  const thumb = placement === 'thumbnail' && (frame === undefined || frame === 1);
  const p = present(ART_KIND[entry.kind], show, thumb ? 'thumb' : 'region', { frame: frame ?? aspect[placement] });
  return (
    <div className={['b-frame', className].filter(Boolean).join(' ')} style={style} data-loaded={load.state === 'loaded' || undefined}>
      {!show || load.state !== 'loaded' ? (
        <KanjiPlaceholder kanji={entry.kanji} meaning={entry.kanjiMeaning} placement={placement} shape={SHAPE[entry.kind]} framed={framed} decorative={decorative || !!show} />
      ) : null}
      {show ? <Loaded image={show} fit={fit ?? p.fit} focus={p.focus} alt={decorative ? '' : show.caption ?? entry.name} eager={eager} onState={load.set} /> : null}
    </div>
  );
});

/**
 * An entry's picture in a list row, composed for what the entry is (phone:
 * BorutoRowArt): a circle for a person, 2:1 for a group, a 4:3 plate for a
 * technique or object, 16:9 for places and events. `height` sets the row's
 * rhythm; the width follows the composition. `fill` draws the same picture,
 * with the same fit and focal rules, filling a frame its parent sizes at the
 * row's proportions (the desktop's archive tiles): larger, never another
 * picture or another crop rule.
 */
export const RowArt = memo(function RowArt({ entry, height = 72, width, fill }: { entry: BorutoEntry; height?: number; width?: number; fill?: boolean }) {
  const layout = ROW_LAYOUT[entry.kind];
  const f = ROW_FRAME[layout];
  const w = width ?? Math.round(height * f.aspect);
  const h = width ? Math.round(width / f.aspect) : height;
  const image = borutoRowImage(entry);
  const load = useLoad(image?.id);
  const show = image && load.state !== 'failed' ? image : undefined;
  const p = rowPresentation(layout, show);
  return (
    <div className="b-rowart" data-shape={f.shape} data-fill={fill || undefined} style={fill ? { aspectRatio: f.aspect } : { width: w, height: h }} aria-hidden="true">
      {!show || load.state !== 'loaded' ? <KanjiPlaceholder kanji={entry.kanji} placement="thumbnail" shape={SHAPE[entry.kind]} framed={false} decorative /> : null}
      {show ? <Loaded image={show} fit={p.fit} focus={p.focus} alt="" onState={load.set} /> : null}
    </div>
  );
});

