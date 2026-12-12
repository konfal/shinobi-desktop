import { useState } from 'react';

import { ROW_FRAME, rowPresentation, type RowLayout } from '@/boruto/ui/artPresentation';
import { imagesFor, type CoverRole, type ImageRecord, type ImageRole } from '@/database/media';
import { coverImage, getVisibleEntity, imageRecords } from '@/database/repository';
import type { EntityRef } from '@/database/types';
import type { ElementKey } from '@/design-system/tokens';
import { useUser } from '@/store/user';

import { elementStyle } from '../design/theme';
import { focusPosition, imageSrc } from '../platform/images';

interface ArtProps {
  entity: EntityRef;
  placement: CoverRole;
  element: ElementKey;
  /** Typographic mark for the designed fallback, usually the name's kanji. */
  mark?: string;
  className?: string;
  /** Load immediately (heroes); everything else loads when scrolled near. */
  eager?: boolean;
  /** Show the image's attribution (heroes and banners). */
  credit?: boolean;
  alt?: string;
  /**
   * Frame the picture by what the entry is (shared artPresentation.ts → ROW_FRAME, as the
   * phone's Archives rows do): the picture is chosen from that layout's roles and fitted by
   * its crop limits. The caller gives the frame its shape (data-layout in CSS).
   */
  layout?: RowLayout;
}

/**
 * The single way the desktop shows an entity's picture. The record comes
 * from the shared `coverImage`, which enforces provenance and visual spoiler
 * gates, so a hidden image is never requested. Designed fallback art (the
 * element's atmosphere and a kanji mark) sits underneath: it is the loading
 * state, and what remains if there is no image or it fails to load.
 */
export function Art({ entity, placement, element, mark, className, eager, credit, alt, layout }: ArtProps) {
  const progress = useUser((s) => s.progress);
  const image: ImageRecord | undefined = layout
    ? imagesFor(imageRecords(), entity, ROW_FRAME[layout].roles as readonly ImageRole[], progress, !!getVisibleEntity(entity, progress))[0]
    : coverImage(entity, placement, progress);
  const src = image ? imageSrc(image) : undefined;
  const p = layout && image ? rowPresentation(layout, image) : undefined;
  const position = p
    ? (p.fit === 'contain' ? 'center' : `${p.focus.x * 100}% ${p.focus.y * 100}%`)
    : image ? focusPosition(image, image.role === 'portrait' || image.role === 'thumbnail' ? 'top' : 'center') : 'center';
  return (
    <div className={['art', className].filter(Boolean).join(' ')} style={elementStyle(element)} data-layout={layout}>
      <div className="art__fallback" aria-hidden="true">
        {mark ? <span className="art__mark">{mark}</span> : null}
      </div>
      {image && src ? (
        <LoadedImage key={src} src={src} position={position} fit={p?.fit}
          eager={eager} alt={alt ?? image.caption ?? ''} credit={credit ? image.attribution : undefined} />
      ) : <span className="art__edge" aria-hidden="true" />}
    </div>
  );
}

function LoadedImage({ src, position, fit, eager, alt, credit }: { src: string; position: string; fit?: 'cover' | 'contain'; eager?: boolean; alt: string; credit?: string }) {
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  if (state === 'failed') return <span className="art__edge" aria-hidden="true" />;
  return (
    <>
    <img
      className="art__img"
      data-state={state}
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      style={{ objectPosition: position, objectFit: fit }}
      onLoad={() => setState('loaded')}
      onError={() => setState('failed')}
    />
    {/* Attribution only once the picture is actually on screen. */}
    {credit && state === 'loaded' ? <span className="art__credit">{credit}</span> : null}
    </>
  );
}
