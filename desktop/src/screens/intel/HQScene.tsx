import { useEffect, useMemo, useRef, useState } from 'react';

import { BackArt, Beams, FrontArt, Lantern, SCENE_H, SCENE_W } from './hqArt';

/**
 * The Intelligence Division headquarters as a layered 2.5D room (desktop port of
 * features/intel/ui/HQScene). Drag with the mouse, scroll sideways or use the
 * arrow keys to look around; layers move at different depths. Click a station
 * (or Tab to it) to bring up its prompt.
 */
export type StationId = 'desk' | 'wall' | 'archives' | 'map' | 'chrono' | 'analysis' | 'comms' | 'door';

export interface Station { id: StationId; label: string; kanji: string; rect: [number, number, number, number]; layer: 'back' | 'front' }

export const STATIONS: Station[] = [
  { id: 'map', label: 'Intelligence Map', kanji: '地図', rect: [30, 60, 230, 255], layer: 'back' },
  { id: 'archives', label: 'Intelligence Archives', kanji: '資料', rect: [30, 335, 232, 560], layer: 'back' },
  { id: 'wall', label: 'Investigation Wall', kanji: '壁', rect: [300, 108, 600, 444], layer: 'back' },
  { id: 'chrono', label: 'Chronology Rail', kanji: '時', rect: [300, 560, 600, 70], layer: 'back' },
  { id: 'door', label: 'Interview Rooms', kanji: '問', rect: [950, 170, 220, 650], layer: 'back' },
  { id: 'comms', label: 'Communication Set', kanji: '信', rect: [40, 730, 290, 210], layer: 'front' },
  { id: 'desk', label: 'Assignment Desk', kanji: '令', rect: [380, 680, 450, 270], layer: 'front' },
  { id: 'analysis', label: 'Analysis Desk', kanji: '析', rect: [860, 700, 320, 260], layer: 'front' },
];

export interface SceneState {
  hasCase: boolean;
  newAssignment: boolean;
  cards: number;
  links: number;
  requestReady: boolean;
  traffic: boolean;
  chronoMarks: number;
  theftPlaced: boolean;
}

const DEPTH = { back: 0.9, front: 1, lantern: 1.1 } as const;

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function HQScene({ width, height, state, selected, onSelect }: {
  width: number; height: number; state: SceneState; selected: StationId | null; onSelect: (id: StationId) => void;
}) {
  const reduced = useMemo(reducedMotion, []);
  // Desktop windows are wide: the room covers the window and you look around in both directions.
  const s = Math.max(height / SCENE_H, width / SCENE_W);
  const sceneW = SCENE_W * s;
  const sceneH = SCENE_H * s;
  const range = { x: Math.max(0, sceneW - width), y: Math.max(0, sceneH - height) };
  const [offset, setOffset] = useState({ x: range.x * 0.42, y: range.y * 0.62 });
  const clamp = (v: { x: number; y: number }) => ({ x: Math.min(range.x, Math.max(0, v.x)), y: Math.min(range.y, Math.max(0, v.y)) });
  const drag = useRef<{ x: number; y: number; start: { x: number; y: number }; moved: boolean; v: { x: number; y: number }; t: number } | null>(null);
  const coast = useRef(0);

  // Keep the view inside the room when the window resizes.
  useEffect(() => { setOffset((o) => ({ x: Math.min(range.x, Math.max(0, o.x)), y: Math.min(range.y, Math.max(0, o.y)) })); }, [range.x, range.y]);
  useEffect(() => () => cancelAnimationFrame(coast.current), []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(coast.current);
    drag.current = { x: e.clientX, y: e.clientY, start: offset, moved: false, v: { x: 0, y: 0 }, t: performance.now() };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 6) { d.moved = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
    if (!d.moved) return;
    const now = performance.now();
    const next = clamp({ x: d.start.x - dx, y: d.start.y - dy });
    setOffset((prev) => { const dt = Math.max(1, now - d.t); d.v = { x: (next.x - prev.x) / dt, y: (next.y - prev.y) / dt }; return next; });
    d.t = now;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    // Swallow the click that follows a drag so it doesn't open a station.
    const swallow = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener('click', swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
    if (reduced) return;
    let v = { x: d.v.x * 16, y: d.v.y * 16 };
    const step = () => {
      v = { x: v.x * 0.94, y: v.y * 0.94 };
      if (Math.hypot(v.x, v.y) < 0.3) return;
      setOffset((o) => clamp({ x: o.x + v.x, y: o.y + v.y }));
      coast.current = requestAnimationFrame(step);
    };
    coast.current = requestAnimationFrame(step);
  };
  const onWheel = (e: React.WheelEvent) => {
    const dx = e.shiftKey ? e.deltaY : e.deltaX;
    const dy = e.shiftKey ? 0 : e.deltaY;
    setOffset((o) => clamp({ x: o.x + dx, y: o.y + dy }));
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key];
    if (!step) return;
    e.preventDefault();
    setOffset((o) => clamp({ x: o.x + step[0]!, y: o.y + step[1]! }));
  };

  // Each layer travels a share of the look offset; all line up at the centre.
  const tf = (depth: number) => `translate(${-offset.x * depth - (1 - depth) * range.x * 0.5}px, ${-offset.y * depth - (1 - depth) * range.y * 0.5}px)`;

  return (
    <div className="hq" style={{ width, height }} data-reduced={reduced || undefined}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => { drag.current = null; }}
      onWheel={onWheel} onKeyDown={onKeyDown} tabIndex={0}
      aria-label="The Intelligence Division headquarters. Drag or use the arrow keys to look around; click a station.">
      <div className="hq__layer" style={{ width: sceneW, height: sceneH, transform: tf(DEPTH.back) }}>
        <BackArt state={state} />
        <div className="hq__beams"><Beams /></div>
        {!reduced ? <Dust s={s} /> : null}
        {STATIONS.filter((x) => x.layer === 'back').map((st) => <Hit key={st.id} st={st} s={s} selected={selected === st.id} onSelect={onSelect} />)}
      </div>
      <div className="hq__layer" style={{ width: sceneW, height: sceneH, transform: tf(DEPTH.front) }}>
        <FrontArt state={state} />
        <span className="hq__led" data-on={state.traffic || undefined} style={{ left: 268 * s, top: 805 * s, width: 12 * s, height: 12 * s }} />
        {STATIONS.filter((x) => x.layer === 'front').map((st) => <Hit key={st.id} st={st} s={s} selected={selected === st.id} onSelect={onSelect} />)}
      </div>
      <div className="hq__layer hq__layer--passive" style={{ width: sceneW, height: sceneH, transform: tf(DEPTH.lantern) }}>
        <div className="hq__lantern" style={{ transformOrigin: `${SCENE_W * 0.535 * s}px 0` }}><Lantern /></div>
      </div>
    </div>
  );
}

function Hit({ st, s, selected, onSelect }: { st: Station; s: number; selected: boolean; onSelect: (id: StationId) => void }) {
  const [x, y, w, h] = st.rect;
  return (
    <button type="button" className="hq__hit" aria-label={st.label} aria-pressed={selected} data-on={selected || undefined} title={st.label}
      style={{ left: x * s, top: y * s, width: w * s, height: h * s }}
      onClick={() => onSelect(st.id)} />
  );
}

function Dust({ s }: { s: number }) {
  const motes = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const r = (n: number) => { const x = Math.sin(i * 91.7 + n * 13.1) * 43758.5453; return x - Math.floor(x); };
    return { x: (340 + r(1) * 520) * s, y: (150 + r(2) * 700) * s, size: 1.5 + r(3) * 2.2, dur: 7000 + r(4) * 6000, delay: r(5) * 5000 };
  }), [s]);
  return (
    <>
      {motes.map((m, i) => (
        <span key={i} className="hq__mote" style={{ left: m.x, top: m.y, width: m.size, height: m.size, animationDuration: `${m.dur}ms`, animationDelay: `${m.delay}ms` }} />
      ))}
    </>
  );
}
