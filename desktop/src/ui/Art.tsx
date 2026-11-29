import { useState } from 'react';

import type { CoverRole } from '@/database/media';
import { coverImage } from '@/database/repository';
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
}

/**
 * The single way the desktop shows an entity's picture. The record comes
 * from the shared `coverImage`, which enforces provenance and visual spoiler
 * gates, so a hidden image is never requested. Designed fallback art (the
 * element's atmosphere and a kanji mark) sits underneath: it is the loading
 * state, and what remains if there is no image or it fails to load.
 */
export function Art({ entity, placement, element, mark, className, eager, credit, alt }: ArtProps) {
  const progress = useUser((s) => s.progress);
  const image = coverImage(entity, placement, progress);
  const src = image ? imageSrc(image) : undefined;
  return (
    <div className={['art', className].filter(Boolean).join(' ')} style={elementStyle(element)}>
      <div className="art__fallback" aria-hidden="true">
        {mark ? <span className="art__mark">{mark}</span> : null}
      </div>
      {image && src ? (
        <LoadedImage key={src} src={src} position={focusPosition(image, image.role === 'portrait' || image.role === 'thumbnail' ? 'top' : 'center')}
          eager={eager} alt={alt ?? image.caption ?? ''} credit={credit ? image.attribution : undefined} />
      ) : <span className="art__edge" aria-hidden="true" />}
    </div>
  );
}

function LoadedImage({ src, position, eager, alt, credit }: { src: string; position: string; eager?: boolean; alt: string; credit?: string }) {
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
      style={{ objectPosition: position }}
      onLoad={() => setState('loaded')}
      onError={() => setState('failed')}
    />
    {/* Attribution only once the picture is actually on screen. */}
    {credit && state === 'loaded' ? <span className="art__credit">{credit}</span> : null}
    </>
  );
}
