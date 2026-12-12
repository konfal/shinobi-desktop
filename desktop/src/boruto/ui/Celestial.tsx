import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';

import { c } from '@/boruto/design/tokens';

/**
 * The Boruto universe's drawn geometry for the desktop: the same shapes as
 * the phone (src/boruto/ui/Celestial.tsx, src/universe/DoorMotifs.tsx), in
 * DOM SVG. Static, restrained, never animated behind content.
 */

/** Small deterministic generator, so the sky is the same on every render. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** A static star field drawn in a fixed coordinate box, scaled to its region. */
export const StarField = memo(function StarField({ width = 1200, height = 700, seed = 7, density = 0.00012, orbits = false, className }: {
  width?: number; height?: number; seed?: number; density?: number; orbits?: boolean; className?: string;
}) {
  const stars = useMemo(() => {
    const r = rng(seed);
    const n = Math.round(width * height * density);
    return Array.from({ length: n }, () => ({ x: r() * width, y: r() * height, s: r() < 0.08 ? 1.3 : r() < 0.4 ? 0.8 : 0.5, o: 0.25 + r() * 0.6 }));
  }, [width, height, seed, density]);
  return (
    <svg className={['b-stars', className].filter(Boolean).join(' ')} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {orbits ? (
        <g opacity={0.5} fill="none" stroke={c.hairline}>
          <circle cx={width * 0.92} cy={height * 0.18} r={width * 0.62} />
          <circle cx={width * 0.92} cy={height * 0.18} r={width * 0.42} strokeDasharray="2 6" />
        </g>
      ) : null}
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} fill={c.textIce} opacity={s.o} />)}
    </svg>
  );
});

/**
 * The page atmosphere every Boruto screen sits on (phone: PageBackdrop in
 * src/boruto/ui/Celestial.tsx, drawn behind each BorutoScroll): the page
 * gradient (void → obsidian at 40% → void), a soft deep-blue glow at the top
 * (an ellipse 75% of the width across and 360 px down, 0.55 → 0), and a
 * static star field over the top 900 px at the phone's density. Here it is
 * one layer behind the whole window (sidebar, page bar and page), so the
 * sky is continuous and does not scroll, as on the phone where the backdrop
 * stays put behind the scrolling page.
 *
 * Stars are drawn in real pixels of the measured layer (never a stretched
 * box), so a widescreen window gets more stars at the same size and density
 * rather than larger ones. Redrawn only when the window size changes.
 */
export const BorutoSky = memo(function BorutoSky() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const ro = new ResizeObserver(([e]) => {
      cancelAnimationFrame(frame);
      // Rounded to 40 px so a drag-resize does not redraw the sky on every pixel.
      frame = requestAnimationFrame(() => setSize({ w: Math.ceil(e!.contentRect.width / 40) * 40, h: Math.ceil(e!.contentRect.height / 40) * 40 }));
    });
    ro.observe(el);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); };
  }, []);
  const h = Math.min(size.h, SKY_STARS_HEIGHT);
  return (
    <div className="b-sky" ref={ref} aria-hidden="true">
      <i className="b-sky__glow" />
      {size.w && h ? <StarField className="b-sky__stars" width={size.w} height={h} seed={7} density={SKY_DENSITY} /> : null}
    </div>
  );
});

/** The phone's PageBackdrop star field: density per square point, over at most the top 900 points. */
export const SKY_DENSITY = 0.00012;
export const SKY_STARS_HEIGHT = 900;

export type EmblemShape = 'rings' | 'diamond' | 'hex' | 'orbit';

/** Concentric rings, a diamond (the Karma, abstracted), a hexagon or an orbit, behind placeholders and group marks. */
export const Emblem = memo(function Emblem({ shape = 'rings', tint = c.lightBlue, opacity = 1, className }: { shape?: EmblemShape; tint?: string; opacity?: number; className?: string }) {
  const id = useId();
  const size = 100, h = 50;
  return (
    <svg className={className} viewBox={`0 0 ${size} ${size}`} opacity={opacity} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}core`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={tint} stopOpacity={0.22} />
          <stop offset="1" stopColor={tint} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={h} cy={h} r={h} fill={`url(#${id}core)`} />
      <g stroke={tint} fill="none" vectorEffect="non-scaling-stroke">
        {shape === 'rings' ? (
          <>
            <circle cx={h} cy={h} r={h * 0.92} strokeOpacity={0.22} strokeWidth={0.6} />
            <circle cx={h} cy={h} r={h * 0.7} strokeOpacity={0.32} strokeWidth={0.6} strokeDasharray="1 3.4" />
            <circle cx={h} cy={h} r={h * 0.48} strokeOpacity={0.28} strokeWidth={0.6} />
          </>
        ) : null}
        {shape === 'diamond' ? (
          <>
            <polygon points={`${h},${h * 0.08} ${size * 0.96},${h} ${h},${size * 0.92} ${h * 0.08},${h}`} strokeOpacity={0.4} strokeWidth={0.6} />
            <polygon points={`${h},${h * 0.42} ${size * 0.79},${h} ${h},${size * 0.79} ${h * 0.42},${h}`} strokeOpacity={0.55} strokeWidth={0.6} />
            <line x1={h} y1={0} x2={h} y2={size} strokeOpacity={0.14} strokeWidth={0.6} />
            <line x1={0} y1={h} x2={size} y2={h} strokeOpacity={0.14} strokeWidth={0.6} />
          </>
        ) : null}
        {shape === 'hex' ? [0.92, 0.62].map((k, i) => (
          <polygon key={k} strokeOpacity={i ? 0.5 : 0.28} strokeWidth={0.6} points={Array.from({ length: 6 }, (_, j) => {
            const a = (Math.PI / 3) * j - Math.PI / 2;
            return `${h + Math.cos(a) * h * k},${h + Math.sin(a) * h * k}`;
          }).join(' ')} />
        )) : null}
        {shape === 'orbit' ? (
          <>
            <circle cx={h} cy={h} r={h * 0.5} strokeOpacity={0.45} strokeWidth={0.6} />
            <ellipse cx={h} cy={h} rx={h * 0.95} ry={h * 0.34} strokeOpacity={0.3} strokeWidth={0.6} transform={`rotate(-18 ${h} ${h})`} />
          </>
        ) : null}
      </g>
      {shape === 'orbit' ? <circle cx={h + h * 0.86} cy={h - h * 0.3} r={1.6} fill={tint} /> : null}
    </svg>
  );
});

/** Naruto's selector motif: a leaf in two arcs with its vein. */
export const LeafMotif = memo(function LeafMotif({ tint, opacity, className }: { tint: string; opacity: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" opacity={opacity} aria-hidden="true">
      <g stroke={tint} fill="none" strokeLinecap="round">
        <path d="M8,92 C6,44 44,8 92,8 C94,56 56,94 8,92 Z" strokeWidth={1.2} />
        <path d="M4,96 L92,8" strokeWidth={1} />
        {[0.28, 0.46, 0.64].map((t) => {
          const x = 8 + 84 * t, y = 92 - 84 * t, l = 16 - t * 8;
          return (
            <g key={t}>
              <line x1={x} y1={y} x2={x - l * 0.25} y2={y - l} strokeWidth={0.8} />
              <line x1={x} y1={y} x2={x + l} y2={y + l * 0.25} strokeWidth={0.8} />
            </g>
          );
        })}
      </g>
    </svg>
  );
});

/** Boruto's motif: two tilted orbits, a body on one, a few stars. */
export const OrbitMotif = memo(function OrbitMotif({ tint, opacity, core = true, className }: { tint: string; opacity: number; core?: boolean; className?: string }) {
  const h = 50;
  return (
    <svg className={className} viewBox="0 0 100 100" opacity={opacity} aria-hidden="true">
      <g stroke={tint} fill="none">
        <ellipse cx={h} cy={h} rx={h * 0.96} ry={h * 0.42} strokeWidth={0.5} transform={`rotate(-22 ${h} ${h})`} />
        <ellipse cx={h} cy={h} rx={h * 0.66} ry={h * 0.26} strokeWidth={0.4} strokeDasharray="1 3" transform={`rotate(-22 ${h} ${h})`} />
        {core ? <circle cx={h} cy={h} r={h * 0.16} strokeWidth={0.5} /> : null}
      </g>
      <circle cx={h + h * 0.88} cy={h - h * 0.38} r={1.3} fill={tint} />
      {[[0.18, 0.22], [0.36, 0.86], [0.78, 0.8], [0.6, 0.12]].map(([x, y]) => <circle key={`${x}${y}`} cx={x! * 100} cy={y! * 100} r={0.5} fill={tint} />)}
    </svg>
  );
});

/** A door's way in: a round seal for Naruto, the same circle held by an orbit for Boruto. */
export const DoorAffordance = memo(function DoorAffordance({ universe, tint, size = 40 }: { universe: 'naruto' | 'boruto'; tint: string; size?: number }) {
  const h = size / 2, a = size * 0.18;
  return (
    <svg width={size} height={size} aria-hidden="true">
      <g stroke={tint} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx={h} cy={h} r={h * 0.72} strokeOpacity={universe === 'naruto' ? 0.55 : 0.45} strokeWidth={1} />
        {universe === 'boruto' ? (
          <>
            <ellipse cx={h} cy={h} rx={h * 0.97} ry={h * 0.36} strokeOpacity={0.5} strokeWidth={0.9} transform={`rotate(-24 ${h} ${h})`} />
            <circle cx={h + h * 0.86} cy={h - h * 0.42} r={1.6} fill={tint} stroke="none" />
          </>
        ) : null}
        <path d={`M${h - a},${h} L${h + a},${h} M${h + a * 0.35},${h - a * 0.62} L${h + a},${h} L${h + a * 0.35},${h + a * 0.62}`} strokeWidth={1.5} />
      </g>
    </svg>
  );
});
