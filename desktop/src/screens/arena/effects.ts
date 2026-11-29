import { looks, reactionColor } from '@/simulations/elements/looks';
import type { Nature, Reaction } from '@/simulations/elements/matchups';
import type { ChargePreset } from '@/simulations/techniques/presets';

/**
 * Canvas 2D ports of the mobile Skia effects (simulations/effects/
 * ClashEffect and ChargeEffect): the same geometry, seeds and timing, drawn
 * each animation frame. Blur masks become canvas filters, so no WebAssembly
 * renderer or network download is needed on desktop.
 */

const frac = (x: number) => x - Math.floor(x);

function withBlur(ctx: CanvasRenderingContext2D, px: number, draw: () => void) {
  ctx.save();
  if (px > 0) ctx.filter = `blur(${px}px)`;
  draw();
  ctx.restore();
}

export interface ClashParams { left: Nature; right: Nature; advantage: 'left' | 'right' | 'none'; reaction: Reaction }

/** Two elemental streams meeting mid-stage; `progress` 0 → 1 over the clash, `t` in seconds. */
export function drawClash(ctx: CanvasRenderingContext2D, W: number, H: number, p: ClashParams, t: number, progress: number) {
  ctx.clearRect(0, 0, W, H);
  const L = looks[p.left];
  const R = looks[p.right];
  const rc = reactionColor[p.reaction];
  const cy = H / 2;
  const push = p.advantage === 'left' ? W * 0.2 : p.advantage === 'right' ? -W * 0.2 : 0;
  const k = Math.min(1, Math.max(0, (progress - 0.35) / 0.65));
  const meet = W / 2 + push * (1 - (1 - k) * (1 - k)) + Math.sin(t * 9) * 3 * k;
  const extend = Math.min(1, progress / 0.3);
  const contact = Math.min(1, Math.max(0, (progress - 0.28) / 0.12));
  const frontOf = (side: 'L' | 'R') => { const edge = side === 'L' ? -10 : W + 10; return { edge, front: edge + (meet - edge) * extend }; };

  // Beams
  for (const side of ['L', 'R'] as const) {
    const { edge, front } = frontOf(side);
    withBlur(ctx, 14, () => {
      ctx.strokeStyle = (side === 'L' ? L : R).beam;
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(edge, cy); ctx.lineTo(front, cy); ctx.stroke();
    });
  }

  // Particle streams
  for (const side of ['L', 'R'] as const) {
    if (extend <= 0) break;
    const look = side === 'L' ? L : R;
    const { edge, front } = frontOf(side);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = look.particle;
    ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const r1 = frac(Math.sin(i * 12.9898 + (side === 'L' ? 0 : 7.7)) * 43758.5453);
      const r2 = frac(Math.sin(i * 78.233 + (side === 'L' ? 1.3 : 5.1)) * 12543.123);
      const s = frac(t * look.speed * (0.6 + r1 * 0.8) + r2);
      const x = edge + (front - edge) * s;
      const fan = H * look.spread * (0.25 + s);
      let y = cy + (r2 - 0.5) * 2 * fan + Math.sin(t * 6 + i) * 3;
      if (look.shape === 'ember') y -= s * H * 0.06;
      const sz = look.size * (0.6 + r1 * 0.8);
      if (look.shape === 'streak') ctx.rect(x - 9, y, 18, sz);
      else if (look.shape === 'block') ctx.rect(x - sz / 2, y - sz / 2, sz, sz);
      else { ctx.moveTo(x + sz, y); ctx.arc(x, y, sz, 0, Math.PI * 2); }
    }
    ctx.fill();
    ctx.restore();
  }

  // Lightning bolts along a lightning side
  const tick = Math.floor(t * 22);
  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  for (const side of ['L', 'R'] as const) {
    if ((side === 'L' ? L : R).shape !== 'bolt') continue;
    const { edge, front } = frontOf(side);
    for (let j = 0; j < 3; j++) {
      ctx.moveTo(edge, cy);
      for (let s = 1; s <= 9; s++) {
        const jitter = (frac(Math.sin((tick * 3.1 + j * 11.7 + s * 5.3) * 12.9898) * 43758.5453) - 0.5) * H * 0.14;
        ctx.lineTo(edge + ((front - edge) * s) / 9, cy + (s === 9 ? 0 : jitter));
      }
    }
  }
  ctx.stroke();
  ctx.restore();

  // Reaction at the contact point
  if (contact > 0) {
    ctx.save();
    ctx.globalAlpha = contact;
    const gr = 16 + 46 * contact;
    const g = ctx.createRadialGradient(meet, cy, 0, meet, cy, gr);
    g.addColorStop(0, rc); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(meet, cy, gr, 0, Math.PI * 2); ctx.fill();
    const rising = p.reaction === 'steam' || p.reaction === 'firestorm';
    const n = Math.floor(48 * contact);
    withBlur(ctx, p.reaction === 'steam' ? 6 : 1.5, () => {
      ctx.globalAlpha = contact * (p.reaction === 'steam' ? 0.35 : 0.8);
      ctx.fillStyle = rc;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const r1 = frac(Math.sin(i * 39.3467) * 43758.5453);
        const r2 = frac(Math.sin(i * 11.135) * 24634.634);
        const s = frac(t * (0.35 + r1 * 0.5) + r2);
        const ang = r1 * Math.PI * 2;
        const dist = s * H * 0.32;
        const x = meet + Math.cos(ang) * dist * (rising ? 0.6 : 1);
        const y = cy + Math.sin(ang) * dist * (rising ? 0.4 : 1) - (rising ? s * H * 0.3 : 0);
        const r = (rising ? 3 + s * 9 : 1.5 + r2 * 2) * contact;
        ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
    });
    ctx.restore();
  }
}

/** Charge (0 → 1 while held) and release burst (0 → 1 after letting go) for a technique preset. */
export function drawCharge(ctx: CanvasRenderingContext2D, W: number, H: number, preset: ChargePreset, t: number, charge: number, release: number, power: number) {
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2;
  const cy = H / 2;
  const R = Math.min(W, H) * 0.2;
  const coreR = R * (0.22 + 0.78 * charge) * (1 + 0.05 * Math.sin(t * 28) * charge) * (1 - 0.85 * release);
  const haloR = coreR * 2.6 + 6;

  // Halo
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.75 * charge;
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
  halo.addColorStop(0, preset.glow); halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(cx, cy, haloR, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Particles spiralling inward
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = preset.particle;
  ctx.beginPath();
  const visible = Math.floor(preset.particles * (0.12 + 0.88 * charge));
  for (let i = 0; i < visible; i++) {
    const r1 = frac(Math.sin(i * 12.9898) * 43758.5453);
    const r2 = frac(Math.sin(i * 78.233) * 12543.123);
    const phase = frac(t * (0.35 + r2 * 0.5 + charge * 0.6) + r1);
    const far = R * (1.5 + r2 * 1.6);
    const r = far + (coreR * 0.9 - far) * phase;
    const ang = r1 * Math.PI * 2 + phase * (2.5 + charge * 4);
    const size = 0.8 + r1 * 1.6 + charge * 0.6;
    const x = cx + Math.cos(ang) * r; const y = cy + Math.sin(ang) * r;
    ctx.moveTo(x + size, y); ctx.arc(x, y, size, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  // Lightning
  if (preset.bolts) {
    const tick = Math.floor(t * 24);
    const count = Math.max(2, Math.floor(preset.bolts * (0.25 + 0.75 * charge)));
    const path = new Path2D();
    for (let j = 0; j < count; j++) {
      const rnd = frac(Math.sin((tick + j * 7.13) * 91.7) * 43758.5453);
      const ang = rnd * Math.PI * 2;
      const len = R * (0.6 + 1.9 * charge) * (0.6 + rnd * 0.6);
      path.moveTo(cx + Math.cos(ang) * coreR * 0.8, cy + Math.sin(ang) * coreR * 0.8);
      for (let k = 1; k <= 6; k++) {
        const jitter = (frac(Math.sin((tick * 3.1 + j * 11.7 + k * 5.3) * 12.9898) * 43758.5453) - 0.5) * R * 0.45;
        const d = (len / 6) * k;
        path.lineTo(cx + Math.cos(ang) * d - Math.sin(ang) * jitter, cy + Math.sin(ang) * d + Math.cos(ang) * jitter);
      }
    }
    withBlur(ctx, 6, () => { ctx.globalAlpha = 0.5; ctx.strokeStyle = preset.body; ctx.lineWidth = 4; ctx.stroke(path); });
    ctx.save(); ctx.strokeStyle = preset.core; ctx.lineWidth = 1.4; ctx.lineJoin = 'miter'; ctx.stroke(path); ctx.restore();
  }

  // Core sphere
  if (coreR > 0.5) {
    ctx.save();
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
    core.addColorStop(0, preset.core); core.addColorStop(0.55, preset.body); core.addColorStop(1, 'rgba(40,90,160,0.1)');
    ctx.fillStyle = core;
    ctx.shadowColor = preset.body; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Rotation arcs
  if (preset.swirl && coreR > 0.5) {
    const spin = t * (240 + 900 * charge);
    ctx.save();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = preset.core; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.shadowColor = preset.core; ctx.shadowBlur = 3;
    for (let j = 0; j < preset.swirl; j++) {
      const rr = coreR * (0.55 + 0.4 * ((j % 3) / 2));
      const start = ((spin * (j % 2 ? -1 : 1) * (1 + j * 0.15) + j * 60) * Math.PI) / 180;
      const sweep = ((70 + 40 * charge) * Math.PI) / 180;
      ctx.beginPath(); ctx.arc(cx, cy, rr, start, start + sweep); ctx.stroke();
    }
    ctx.restore();
  }

  // Release burst and flash
  if (release > 0 && release < 1) {
    const ringR = R + release * Math.max(W, H) * (0.35 + 0.5 * power);
    const ringW = Math.max(0.01, 14 * (1 - release) * power);
    withBlur(ctx, 4, () => {
      ctx.globalAlpha = 1 - release; ctx.strokeStyle = preset.particle; ctx.lineWidth = ringW;
      ctx.beginPath(); ctx.arc(cx, cy, ringR, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.save();
    ctx.globalAlpha = (1 - release) ** 3 * 0.45 * power;
    ctx.fillStyle = preset.core; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

/** Sizes a canvas to its CSS box at the device pixel ratio; returns the CSS size. */
export function fitCanvas(canvas: HTMLCanvasElement): { w: number; h: number; ctx: CanvasRenderingContext2D | null } {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width)); const h = Math.max(1, Math.round(r.height));
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const ctx = canvas.getContext('2d');
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h, ctx };
}
