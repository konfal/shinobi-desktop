import { useEffect, useRef, useState } from 'react';

import { elements, type ElementKey } from '@/design-system/tokens';
import { reactionLabel } from '@/simulations/elements/looks';
import { clash, type Nature } from '@/simulations/elements/matchups';
import { presets, type ChargePreset } from '@/simulations/techniques/presets';

import { Button } from '../../ui/Button';
import { Chip } from '../../ui/Editorial';
import { drawCharge, drawClash, fitCanvas } from './effects';

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/** Runs `frame(seconds)` every animation frame while mounted and the canvas is on screen. */
function useFrames(canvas: React.RefObject<HTMLCanvasElement | null>, frame: (t: number) => void) {
  const cb = useRef(frame);
  useEffect(() => { cb.current = frame; });
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let raf = 0;
    let visible = true;
    const t0 = performance.now();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    const loop = (now: number) => {
      if (visible && !document.hidden) cb.current((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [canvas]);
}

interface Side { name: string; nature: Nature; onRecord: boolean }

/** Plays an elemental clash between two natures and explains the result (desktop port of battle/ClashStage). */
export function ClashStage({ left, right }: { left: Side; right: Side }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const result = clash(left.nature, right.nature);
  const startedAt = useRef<number | null>(null);
  const [done, setDone] = useState(false);
  const [playing, setPlaying] = useState(false);

  useFrames(canvas, (t) => {
    const c = canvas.current;
    if (!c) return;
    const { w, h, ctx } = fitCanvas(c);
    if (!ctx) return;
    let progress = 0;
    if (startedAt.current !== null) {
      const x = Math.min(1, (performance.now() - startedAt.current) / 2600);
      progress = reducedMotion() ? 1 : easeInOutCubic(x);
    }
    drawClash(ctx, w, h, { left: left.nature, right: right.nature, advantage: result.advantage, reaction: result.reaction }, t, progress);
  });

  const play = () => {
    startedAt.current = performance.now();
    setDone(false);
    setPlaying(true);
    window.setTimeout(() => { setDone(true); setPlaying(false); }, reducedMotion() ? 0 : 2600);
  };
  const winnerName = result.advantage === 'left' ? left.name : result.advantage === 'right' ? right.name : null;
  const hypothetical = [left, right].filter((s) => !s.onRecord);

  return (
    <div className="clash">
      <div className="sim-stage clash__stage" role="img" aria-label={`${left.nature} versus ${right.nature} simulation`}>
        <canvas ref={canvas} />
        <span className="sim-stage__note label">Simulation · original effect</span>
        <span className="clash__name clash__name--l caption">{left.name}</span>
        <span className="clash__name clash__name--r caption">{right.name}</span>
      </div>
      <div className="row-actions">
        <Button icon="spark" onClick={play} disabled={playing}>{done ? 'Replay clash' : 'Clash'}</Button>
      </div>
      <div className="clash__result" aria-live="polite">
        <span className="subheading">{result.headline}</span>
        {done ? <span className="small accent-2">{reactionLabel[result.reaction]}</span> : null}
        <p className="small secondary">{result.explanation}</p>
        {winnerName ? <p className="caption muted">{`The elemental edge goes to ${winnerName}'s chosen nature — this says nothing about who would win a fight.`}</p> : null}
        <div className="chips">
          <Chip tone="canon">Canon</Chip>
          <Chip>Five-nature cycle</Chip>
          {hypothetical.map((s) => <span key={s.name} className="chip chip--speculation">{`Hypothetical: ${s.nature} not on record for ${s.name}`}</span>)}
        </div>
      </div>
    </div>
  );
}

type Phase = 'idle' | 'charging' | 'full' | 'release' | 'fizzle';

/**
 * Interactive technique simulation: hold the mouse button (or Space / Enter
 * while focused) to charge, release to strike. An original visual effect,
 * not a depiction from the source (desktop port of jutsu/JutsuLab).
 */
export function JutsuLab({ simulation, element, name }: { simulation: ChargePreset['key']; element: ElementKey; name: string }) {
  const preset = presets[simulation];
  const canvas = useRef<HTMLCanvasElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [lastPower, setLastPower] = useState<number | null>(null);
  const s = useRef({ pressedAt: 0, holding: false, charge: 0, chargeFrom: 0, releaseAt: 0, releaseDur: 1, power: 0, decayFrom: 0, decayAt: 0 });
  const fullTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(fullTimer.current), []);

  useFrames(canvas, (t) => {
    const c = canvas.current;
    if (!c) return;
    const { w, h, ctx } = fitCanvas(c);
    if (!ctx) return;
    const st = s.current;
    const now = performance.now();
    let charge: number;
    if (st.holding) {
      const x = Math.min(1, (now - st.pressedAt) / preset.chargeMs);
      charge = 1 - (1 - x) * (1 - x);
    } else {
      // After release (or a fizzle) the charge drains away.
      const d = Math.min(1, (now - st.decayAt) / (phase === 'fizzle' ? 420 : 260));
      charge = st.decayFrom * (1 - d);
    }
    st.charge = charge;
    const r = st.releaseAt ? Math.min(1, (now - st.releaseAt) / st.releaseDur) : 0;
    const release = st.releaseAt ? 1 - (1 - r) ** 3 : 0;
    drawCharge(ctx, w, h, preset, t, charge, release >= 1 ? 0 : release, st.power);
    if (meter.current) meter.current.style.transform = `scaleX(${charge})`;
  });

  const start = () => {
    const st = s.current;
    if (st.holding) return;
    st.holding = true; st.pressedAt = performance.now(); st.releaseAt = 0;
    setPhase('charging');
    window.clearTimeout(fullTimer.current);
    fullTimer.current = window.setTimeout(() => setPhase('full'), preset.chargeMs);
  };
  const finish = () => {
    const st = s.current;
    if (!st.holding) return;
    st.holding = false;
    window.clearTimeout(fullTimer.current);
    const held = Math.min(1, (performance.now() - st.pressedAt) / preset.chargeMs);
    const level = Math.min(1, 1 - (1 - held) * (1 - held));
    st.decayFrom = st.charge; st.decayAt = performance.now();
    if (level < preset.minRelease) { setPhase('fizzle'); setLastPower(null); return; }
    st.power = level; st.releaseAt = performance.now(); st.releaseDur = 650 + 400 * level;
    setPhase('release');
    setLastPower(Math.round(level * 100));
  };

  const status = phase === 'idle' ? preset.verb.idle : phase === 'charging' ? preset.verb.charging : phase === 'full' ? preset.verb.full
    : phase === 'fizzle' ? preset.verb.fizzle : `${preset.verb.release} at ${lastPower}% power`;

  return (
    <div className="jutsu-lab" style={{ ['--el' as string]: elements[element].primary }}>
      <button type="button" className="sim-stage jutsu-lab__stage" aria-label={`${name} simulation`} aria-describedby={`lab-${simulation}-status`}
        onPointerDown={(e) => { if (e.button === 0) { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); start(); } }}
        onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
        onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); } }}
        onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); finish(); } }}
        onBlur={finish}>
        <canvas ref={canvas} />
        <span className="sim-stage__note label">Simulation · original effect</span>
      </button>
      <div className="jutsu-lab__meter"><div ref={meter} /></div>
      <p className="small secondary" id={`lab-${simulation}-status`} aria-live="polite">{status}</p>
      <p className="caption muted">Hold the mouse button on the stage — or focus it and hold Space — to charge; let go to strike.</p>
    </div>
  );
}
