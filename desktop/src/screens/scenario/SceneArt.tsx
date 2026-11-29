/**
 * Desktop port of the scenario illustrations (src/features/scenario/ui/
 * SceneArt.tsx): the same presets and paths drawn with DOM SVG instead of
 * react-native-svg, so scenes look identical on both platforms. Keep the two
 * files in step when a preset changes.
 */
/**
 * Layered 2D illustrations for scenario scenes. Pure SVG — cheap to draw,
 * no image assets, crisp at any size — so a scene feels like a place without
 * a game engine. One preset per kind of location.
 */
import { memo, type ReactElement } from 'react';

import type { Scene } from '@/features/scenario/schema';

import { art } from '@/features/scenario/ui/theme';

export const ART_ASPECT = 0.62; // height / width

const W = 100;
const H = W * ART_ASPECT;

/** A row of conifers along a baseline. Deterministic: positions from a seed. */
function Trees({ y, count, height, fill, seed = 1, opacity = 1 }: { y: number; count: number; height: number; fill: string; seed?: number; opacity?: number }) {
  const out: string[] = [];
  let s = seed;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < count; i++) {
    const x = (i + rnd() * 0.6) * (W / count) - 2;
    const h = height * (0.7 + rnd() * 0.5);
    const w = h * 0.38;
    out.push(`M${x} ${y} L${x + w / 2} ${y - h} L${x + w} ${y} Z`);
  }
  return <path d={out.join(' ')} fill={fill} opacity={opacity} />;
}

function Sky({ id, top, bottom }: { id: string; top: string; bottom: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill={`url(#${id})`} />
    </>
  );
}

function Moon({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={9} fill={art.moonGlow} />
      <circle cx={x} cy={y} r={3.2} fill={art.moon} opacity={0.85} />
    </g>
  );
}

function Fog({ y, dense }: { y: number; dense?: boolean }) {
  return (
    <g>
      <ellipse cx={30} cy={y} rx={45} ry={4} fill={dense ? art.fogDense : art.fog} />
      <ellipse cx={78} cy={y + 3} rx={40} ry={3.5} fill={dense ? art.fogDense : art.fog} />
    </g>
  );
}

function Cart({ x, y, tilted }: { x: number; y: number; tilted?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilted ? -7 : 0})`}>
      <rect x={-11} y={-7} width={22} height={7} fill={art.wood} />
      <rect x={-10} y={-11} width={6} height={4} fill={art.woodLight} />
      <rect x={-3} y={-11} width={6} height={4} fill={art.woodLight} />
      <rect x={4} y={-10.5} width={5.5} height={3.5} fill={art.woodLight} opacity={0.4} />
      <circle cx={-6} cy={1} r={3.4} fill="none" stroke={art.woodLight} strokeWidth={0.9} />
      <circle cx={7} cy={2.5} r={3.4} fill="none" stroke={art.woodLight} strokeWidth={0.9} />
      <line x1={11} y1={-3} x2={20} y2={-1} stroke={art.woodLight} strokeWidth={0.9} />
    </g>
  );
}

function Fire({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g>
      <circle cx={x} cy={y - 1} r={7 * s} fill={art.fireGlow} />
      <polygon points={`${x - 1.6 * s},${y} ${x},${y - 4 * s} ${x + 1.6 * s},${y}`} fill={art.fire} />
    </g>
  );
}

function ForestRoad() {
  return (
    <g>
      <Sky id="sky-road" top={art.night} bottom={art.dusk} />
      <Moon x={78} y={12} />
      <Trees y={34} count={14} height={18} fill={art.treeFar} seed={3} />
      <Trees y={40} count={10} height={22} fill={art.treeMid} seed={7} />
      <path d={`M0 40 L${W} 38 L${W} ${H} L0 ${H} Z`} fill={art.ground} />
      <path d={`M38 ${H} L46 40 L56 40 L70 ${H} Z`} fill={art.mud} opacity={0.8} />
      <Cart x={50} y={45} tilted />
      <Trees y={H + 2} count={4} height={26} fill={art.treeNear} seed={11} />
      <Fog y={42} />
    </g>
  );
}

function River() {
  return (
    <g>
      <Sky id="sky-river" top={art.night} bottom={art.dusk} />
      <Moon x={22} y={11} />
      <Trees y={30} count={12} height={16} fill={art.treeFar} seed={5} />
      <path d={`M0 32 L${W} 30 L${W} 46 L0 48 Z`} fill={art.water} />
      <line x1={10} y1={38} x2={40} y2={37} stroke={art.waterLight} strokeWidth={0.5} opacity={0.7} />
      <line x1={50} y1={41} x2={86} y2={40} stroke={art.waterLight} strokeWidth={0.5} opacity={0.6} />
      <path d={`M0 48 L${W} 46 L${W} ${H} L0 ${H} Z`} fill={art.ground} />
      <ellipse cx={56} cy={41} rx={7} ry={3.2} fill={art.groundLight} />
      <circle cx={62} cy={38.5} r={2} fill={art.groundLight} />
      <Fog y={33} />
    </g>
  );
}

function ForestDeep() {
  return (
    <g>
      <Sky id="sky-deep" top="#05080D" bottom={art.night} />
      <Trees y={28} count={16} height={22} fill={art.treeFar} seed={13} />
      <circle cx={66} cy={30} r={12} fill={art.fireGlow} opacity={0.6} />
      <Trees y={42} count={9} height={34} fill={art.treeMid} seed={17} />
      <path d={`M0 44 L${W} 42 L${W} ${H} L0 ${H} Z`} fill={art.ground} />
      <path d={`M30 ${H} Q44 50 62 40`} stroke={art.mud} strokeWidth={4} fill="none" opacity={0.7} />
      <circle cx={28} cy={26} r={1.6} fill={art.lamp} />
      <circle cx={28} cy={26} r={4.5} fill={art.fireGlow} />
      <Trees y={H + 3} count={3} height={40} fill={art.treeNear} seed={19} />
      <Fog y={36} />
    </g>
  );
}

function Camp() {
  return (
    <g>
      <Sky id="sky-camp" top="#05080D" bottom={art.dusk} />
      <Trees y={30} count={15} height={20} fill={art.treeFar} seed={23} />
      <path d={`M0 34 L${W} 33 L${W} ${H} L0 ${H} Z`} fill={art.groundLight} />
      {[18, 48, 80].map((x) => (
        <path key={x} d={`M${x - 9} 40 L${x} 30 L${x + 9} 40 Z`} fill={art.cloth} opacity={0.9} />
      ))}
      <Fire x={34} y={46} />
      <Fire x={64} y={48} s={1.2} />
      {[24, 42, 54, 72].map((x, i) => <rect key={x} x={x} y={52 + (i % 2) * 2} width={8} height={2.4} rx={1} fill={art.cloth} />)}
      <Trees y={H + 4} count={4} height={30} fill={art.treeNear} seed={29} />
    </g>
  );
}

function Trailhead() {
  return (
    <g>
      <Sky id="sky-trail" top="#1A2533" bottom="#2B3A4C" />
      <path d={`M0 26 L30 18 L60 24 L${W} 16 L${W} 30 L0 32 Z`} fill="#16202B" />
      <rect x={0} y={30} width={W} height={10} fill={art.fogDense} />
      <path d={`M0 38 L52 36 L58 ${H} L0 ${H} Z`} fill={art.ground} />
      <path d={`M66 36 L${W} 37 L${W} ${H} L74 ${H} Z`} fill={art.ground} />
      <rect x={8} y={28} width={10} height={9} fill={art.wood} />
      <polygon points="6,28 13,23 20,28" fill={art.woodLight} />
      <line x1={54} y1={36} x2={100} y2={33} stroke={art.rope} strokeWidth={0.6} />
      <line x1={54} y1={38} x2={100} y2={35} stroke={art.rope} strokeWidth={0.4} />
      <Cart x={30} y={48} />
      <Fog y={40} dense />
    </g>
  );
}

function Bridge() {
  return (
    <g>
      <Sky id="sky-bridge" top="#202C3A" bottom="#334356" />
      <rect x={0} y={0} width={W} height={H} fill={art.fogDense} />
      <path d={`M0 30 Q50 44 ${W} 30`} stroke={art.rope} strokeWidth={0.8} fill="none" />
      <path d={`M0 40 Q50 54 ${W} 40`} stroke={art.wood} strokeWidth={4} fill="none" />
      {Array.from({ length: 20 }, (_, i) => {
        const x = i * 5 + 2;
        const y = 40 + Math.sin((x / W) * Math.PI) * 14;
        return <line key={x} x1={x} y1={y - 2} x2={x} y2={y + 2} stroke={x > 48 && x < 66 ? '#2A1D12' : art.woodLight} strokeWidth={0.7} />;
      })}
      <path d={`M0 22 Q50 36 ${W} 22`} stroke={art.rope} strokeWidth={0.6} fill="none" />
      <Cart x={30} y={45} />
      <Fog y={58} dense />
    </g>
  );
}

function FarBank() {
  return (
    <g>
      <Sky id="sky-far" top="#1E2935" bottom="#2E3D4F" />
      <rect x={0} y={20} width={W} height={14} fill={art.fogDense} />
      <path d={`M0 36 L${W} 34 L${W} ${H} L0 ${H} Z`} fill={art.ground} />
      <Trees y={36} count={8} height={18} fill={art.treeMid} seed={31} opacity={0.8} />
      <path d={`M52 ${H} L56 36 L64 36 L80 ${H} Z`} fill={art.mud} opacity={0.7} />
      {[58, 68].map((x) => (
        <g key={x}>
          <circle cx={x} cy={38} r={1.8} fill={art.treeNear} />
          <rect x={x - 1.8} y={39.5} width={3.6} height={7} fill={art.treeNear} />
        </g>
      ))}
      <Cart x={20} y={50} />
      <Fog y={44} />
    </g>
  );
}

function Ford() {
  return (
    <g>
      <Sky id="sky-ford" top="#24324A" bottom="#3A4E66" />
      <Trees y={30} count={12} height={16} fill={art.treeFar} seed={37} />
      <path d={`M0 32 L${W} 31 L${W} 48 L0 50 Z`} fill={art.waterLight} opacity={0.9} />
      {[12, 30, 47, 63, 80].map((x, i) => <ellipse key={x} cx={x} cy={40 + (i % 2) * 3} rx={2.6} ry={1.2} fill={art.stone} />)}
      <path d={`M0 50 L${W} 48 L${W} ${H} L0 ${H} Z`} fill={art.ground} />
      <Cart x={28} y={56} />
      <Fog y={30} />
    </g>
  );
}

const PRESETS: Record<Scene['art'], () => ReactElement> = {
  'forest-road': ForestRoad,
  river: River,
  'forest-deep': ForestDeep,
  camp: Camp,
  trailhead: Trailhead,
  bridge: Bridge,
  'far-bank': FarBank,
  ford: Ford,
};

/** The illustration for a scene, scaled to `width`. */
export const SceneArt = memo(function SceneArt({ preset, className }: { preset: Scene['art']; className?: string }) {
  const Paint = PRESETS[preset];
  // Fills its container's width; the container sets the aspect (ART_ASPECT).
  return (
    <svg className={className} width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="vignette" cx="50%" cy="50%" r="75%">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <Paint />
      <rect x={0} y={0} width={W} height={H} fill="url(#vignette)" />
    </svg>
  );
});
