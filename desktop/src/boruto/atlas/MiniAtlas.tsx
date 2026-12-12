import { useEffect, useMemo, useRef, useState } from 'react';

import { PLACES } from '@/features/atlas/data/places';
import { bandFor } from '@/features/atlas/geo/style';
import { fitBounds, fitScale, focusOn, HOME_BOUNDS, toScreen, type View } from '@/features/atlas/viewport';

import reliefUrl from '../../../../assets/atlas/relief.webp?url';
import { Link } from '../../router/router';
import { Icon } from '../../ui/Icon';
import { AtlasRenderer } from '../../screens/atlas/render';

const SPEC = new Map(PLACES.map((p) => [p.id, p]));

/**
 * A still window onto the shared world map (phone: boruto/atlas/MiniAtlas):
 * the desktop Atlas's own renderer, geography and coordinates, framed on one
 * place (or the whole world) with the place pinned. It opens the Boruto
 * Atlas there. A place the map cannot position shows no pin.
 */
export function MiniAtlas({ placeId, pins = [], width, height, caption, zoom = 3.2, still = false }: {
  placeId?: string; pins?: string[]; width: number; height: number; caption?: string; zoom?: number; still?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(0);
  const size = useMemo(() => ({ width, height }), [width, height]);
  const at = placeId ? SPEC.get(placeId)?.at : undefined;
  const view: View = useMemo(() => (at ? focusOn(at, zoom, size, { top: 0, bottom: 0 }) : fitBounds(HOME_BOUNDS, size, { top: 12, bottom: 12 })), [at, zoom, size]);
  const renderer = useRef<AtlasRenderer | null>(null);

  useEffect(() => {
    renderer.current = new AtlasRenderer(reliefUrl, () => setReady((n) => n + 1));
    return () => { renderer.current = null; };
  }, []);

  useEffect(() => {
    const c = canvas.current;
    const r = renderer.current;
    if (!c || !r || width <= 0 || height <= 0) return;
    const id = requestAnimationFrame(() => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(width * dpr) || c.height !== Math.round(height * dpr)) { c.width = Math.round(width * dpr); c.height = Math.round(height * dpr); }
      const ctx = c.getContext('2d');
      const fit = fitScale(size);
      if (ctx) r.draw(ctx, view, bandFor(view.s / fit), fit, width, height, dpr, null, true);
    });
    return () => cancelAnimationFrame(id);
  }, [view, width, height, size, ready]);

  const dots = pins.map((id) => SPEC.get(id)?.at).filter((p): p is NonNullable<typeof p> => !!p).map((p) => toScreen(view, p));
  const main = at ? toScreen(view, at) : null;

  const inner = (
    <>
      <canvas ref={canvas} className="b-mini__canvas" style={{ width, height }} aria-hidden="true" />
      {dots.map((d, i) => <span key={i} className="b-mini__dot" style={{ left: d.x - 3.5, top: d.y - 3.5 }} />)}
      {main ? <><span className="b-mini__ring" style={{ left: main.x - 18, top: main.y - 18 }} /><span className="b-mini__pin" style={{ left: main.x - 6, top: main.y - 6 }} /></> : null}
      {!still ? (
        <span className="b-mini__foot">
          <span className="b-mono-sm b-ice b-clamp1" style={{ flex: 1 }}>{caption ?? ''}</span>
          <span className="b-mono-sm b-accent">Open in the Atlas</span><Icon name="arrow" size={12} />
        </span>
      ) : null}
    </>
  );
  if (still) return <div className="b-mini" style={{ width, height }} aria-hidden="true">{inner}</div>;
  return (
    <Link to={{ name: 'boruto', page: placeId ? { screen: 'atlas', focus: placeId } : { screen: 'atlas' } }} className="b-mini" style={{ width, height }}
      aria-label={placeId ? 'Open this place in the Atlas' : 'Open the Atlas'}>{inner}</Link>
  );
}
