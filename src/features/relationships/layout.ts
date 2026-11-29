/**
 * Collision-free positions for the ego network.
 *
 * Why this exists: the network used to place every node on one ring
 * (alternating two radii when crowded) and spaced them by angle alone. Node
 * size never entered the maths, so once the ring held more than about eight
 * nodes, the 96-pt label boxes overlapped their neighbours, and the larger
 * ones covered each other's discs and touch targets.
 *
 * This layout treats every node as the rectangle it really occupies on
 * screen (disc + label), seeds concentric rings whose capacity comes from
 * that footprint, then relaxes the positions with rectangle collision and a
 * gentle pull towards the centre (shaped to the stage's aspect ratio). It is
 * deterministic — no randomness, no live simulation — so the same graph
 * always lands in the same place and nothing moves while the user aims.
 *
 * Coordinates: (0, 0) is the centre node's disc centre; each returned point
 * is a node's disc centre. Pure and dependency-free for unit testing.
 */

export interface Footprint {
  /** Width of the node's touch box (disc and label). */
  w: number;
  /** Height of the touch box, from the top of the disc to the bottom of the label. */
  h: number;
  /** Disc diameter. The disc sits at the top of the box, centred horizontally. */
  disc: number;
}

export interface LayoutOptions {
  node: Footprint;
  center: Footprint;
  /** Clear space kept between any two boxes. */
  gap: number;
  /** Stage width ÷ height; the layout spreads into the same shape. */
  aspect: number;
}

export interface Point { x: number; y: number }

export interface Rect { cx: number; cy: number; w: number; h: number }

/** The rectangle a node occupies, given its disc centre. */
export function rectOf(p: Point, f: Footprint): Rect {
  return { cx: p.x, cy: p.y - f.disc / 2 + f.h / 2, w: f.w, h: f.h };
}

/** How far two rectangles (plus the gap) intrude into each other on each axis; both positive means overlap. */
function penetration(a: Rect, b: Rect, gap: number): { px: number; py: number; dx: number; dy: number } {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  return { px: (a.w + b.w) / 2 + gap - Math.abs(dx), py: (a.h + b.h) / 2 + gap - Math.abs(dy), dx, dy };
}

const ITERATIONS = 260;
/** Iterations at the end with collisions only, so the result is settled and clean. */
const SETTLE = 120;
/** Collision sweeps per iteration: keeps the pull from squeezing nodes into each other. */
const SWEEPS = 2;
const GRAVITY = 0.06;

export function layoutEgo(count: number, o: LayoutOptions): Point[] {
  if (count <= 0) return [];
  const aspect = Math.min(2.5, Math.max(0.4, o.aspect || 1));
  // Seed and pull in the stage's shape: a portrait phone gets a tall ellipse, a tablet a wide one.
  const sx = Math.sqrt(aspect);
  const sy = 1 / sx;
  /** >1 on portrait stages: prefer separating overlapping nodes vertically, where there is room. */
  const bias = 1 / aspect;
  const { node, center, gap } = o;

  // 1. Seed concentric rings. Pitch ≈ the space one node needs along a ring.
  const pitch = (node.w + node.h) / 2 + gap;
  const clear = Math.hypot((center.w + node.w) / 2 + gap, (center.h + node.h) / 2 + gap) * 0.8;
  const pts: Point[] = [];
  let ring = 0;
  let r = clear;
  while (pts.length < count) {
    const capacity = Math.max(1, Math.floor((2 * Math.PI * r) / pitch));
    const n = Math.min(capacity, count - pts.length);
    // Odd rings are rotated half a step so their nodes sit between the inner ring's.
    const offset = ring % 2 ? Math.PI / Math.max(1, n) : 0;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + offset + (i / n) * Math.PI * 2;
      pts.push({ x: Math.cos(a) * r * sx, y: Math.sin(a) * r * sy });
    }
    ring++;
    r += pitch * 0.85;
  }

  // 2. Relax: rectangle collision (centre fixed) plus a pull towards the centre, then settle.
  const centreRect = rectOf({ x: 0, y: 0 }, center);
  const gx = GRAVITY / aspect;
  const gy = GRAVITY * aspect;
  for (let it = 0; it < ITERATIONS + SETTLE; it++) {
    const pull = it < ITERATIONS ? 1 - it / ITERATIONS : 0;
    if (pull > 0) {
      for (const p of pts) { p.x -= p.x * gx * pull; p.y -= p.y * gy * pull; }
    }
    let moved = false;
    for (let sweep = 0; sweep < SWEEPS; sweep++) for (let i = 0; i < pts.length; i++) {
      const pi = pts[i]!;
      // Against the fixed centre node: the node takes the whole correction.
      const c = penetration(centreRect, rectOf(pi, node), gap);
      if (c.px > 0 && c.py > 0) { push(pi, c, 1, i, bias); moved = true; }
      for (let j = i + 1; j < pts.length; j++) {
        const pj = pts[j]!;
        const k = penetration(rectOf(pi, node), rectOf(pj, node), gap);
        if (k.px > 0 && k.py > 0) {
          push(pj, k, 0.5, j, bias);
          push(pi, { ...k, dx: -k.dx, dy: -k.dy }, 0.5, i, bias);
          moved = true;
        }
      }
    }
    if (!moved && pull === 0) break;
  }
  return pts.map((p) => ({ x: Math.round(p.x * 2) / 2, y: Math.round(p.y * 2) / 2 }));
}

/**
 * Moves `p` out along the axis of least penetration (exact for rectangles),
 * weighted by `bias` so ties break towards the stage's long axis.
 */
function push(p: Point, k: { px: number; py: number; dx: number; dy: number }, share: number, salt: number, bias: number) {
  // A tiny overshoot so floating-point rounding cannot leave a hairline overlap.
  if (k.px * bias <= k.py) {
    const dir = k.dx !== 0 ? Math.sign(k.dx) : salt % 2 ? 1 : -1;
    p.x += dir * (k.px * share + 0.01);
  } else {
    const dir = k.dy !== 0 ? Math.sign(k.dy) : salt % 2 ? 1 : -1;
    p.y += dir * (k.py * share + 0.01);
  }
}

/** Pairs of nodes (or a node and the centre) whose boxes overlap. Index -1 is the centre. */
export function overlaps(pts: Point[], o: Pick<LayoutOptions, 'node' | 'center'>): [number, number][] {
  const out: [number, number][] = [];
  const centreRect = rectOf({ x: 0, y: 0 }, o.center);
  pts.forEach((p, i) => {
    const a = rectOf(p, o.node);
    const c = penetration(centreRect, a, 0);
    if (c.px > 0.5 && c.py > 0.5) out.push([-1, i]);
    for (let j = i + 1; j < pts.length; j++) {
      const k = penetration(a, rectOf(pts[j]!, o.node), 0);
      if (k.px > 0.5 && k.py > 0.5) out.push([i, j]);
    }
  });
  return out;
}

/** Bounding box of the drawing (every box, centre included) plus a margin. */
export interface Bounds { minX: number; maxX: number; minY: number; maxY: number }

export function boundsOf(pts: Point[], o: Pick<LayoutOptions, 'node' | 'center'>, margin: number): Bounds {
  const rects = [rectOf({ x: 0, y: 0 }, o.center), ...pts.map((p) => rectOf(p, o.node))];
  const b = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  for (const r of rects) {
    b.minX = Math.min(b.minX, r.cx - r.w / 2);
    b.maxX = Math.max(b.maxX, r.cx + r.w / 2);
    b.minY = Math.min(b.minY, r.cy - r.h / 2);
    b.maxY = Math.max(b.maxY, r.cy + r.h / 2);
  }
  return { minX: b.minX - margin, maxX: b.maxX + margin, minY: b.minY - margin, maxY: b.maxY + margin };
}

/**
 * Half-extents of a layer centred on the centre node that contains every
 * box. Centred on purpose: pinch-zoom scales about a view's middle, so it
 * zooms around the centre node; and every node lies inside the layer's frame,
 * because Android only delivers touches to children inside their parent.
 */
export function halfExtents(b: Bounds): { hw: number; hh: number } {
  return { hw: Math.ceil(Math.max(-b.minX, b.maxX)), hh: Math.ceil(Math.max(-b.minY, b.maxY)) };
}

/**
 * Initial camera: the zoom that shows the whole drawing (never above 1, never
 * below `min` — past that labels stop being readable, so a very dense graph
 * opens at a legible size and the user pans or pinches for the rest), and the
 * offset that centres the drawing in the stage at that zoom.
 */
export function fitCamera(b: Bounds, stageW: number, stageH: number, min: number): { scale: number; tx: number; ty: number } {
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  if (!(w > 0) || !(h > 0) || !(stageW > 0) || !(stageH > 0)) return { scale: 1, tx: 0, ty: 0 };
  const raw = Math.min(1, stageW / w, stageH / h);
  const scale = Math.max(min, Math.floor(raw * 100) / 100);
  // Centre the drawing; when it is larger than the stage, keep the centre node in view instead.
  const fits = raw >= min;
  const tx = fits ? -((b.minX + b.maxX) / 2) * scale : 0;
  const ty = fits ? -((b.minY + b.maxY) / 2) * scale : 0;
  return { scale, tx: Math.round(tx) || 0, ty: Math.round(ty) || 0 };
}
