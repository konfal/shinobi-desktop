/**
 * Iso-lines on a regular grid (marching squares), chained into polylines,
 * then smoothed and simplified. Used for coastlines, elevation contours,
 * water-lines and national boundaries. Pure.
 */

export interface Grid {
  w: number;
  h: number;
  x0: number;
  y0: number;
  step: number;
}

/** A polyline as flat [x0, y0, x1, y1, …] in map units. */
export interface Line {
  pts: number[];
  closed: boolean;
}

/**
 * Traces the level set `value = level` of a field sampled on the grid.
 * `accept` may veto individual segments (by midpoint) — used to keep only one
 * side of a shared border.
 */
export function isolines(field: Float32Array, g: Grid, level: number, accept?: (mx: number, my: number) => boolean): Line[] {
  const { w, h, x0, y0, step } = g;
  // Each crossing lies on a grid edge; edges get stable ids so segments chain exactly.
  const hEdge = (i: number, j: number) => (j * w + i) * 2; // edge (i,j)→(i+1,j)
  const vEdge = (i: number, j: number) => (j * w + i) * 2 + 1; // edge (i,j)→(i,j+1)
  const pos = new Map<number, [number, number]>();
  const point = (id: number): [number, number] => {
    const known = pos.get(id);
    if (known) return known;
    const cell = id >> 1;
    const i = cell % w;
    const j = (cell - i) / w;
    const a = field[cell];
    const b = id & 1 ? field[cell + w] : field[cell + 1];
    const t = a === b ? 0.5 : Math.min(1, Math.max(0, (level - a) / (b - a)));
    const p: [number, number] = id & 1 ? [x0 + i * step, y0 + (j + t) * step] : [x0 + (i + t) * step, y0 + j * step];
    pos.set(id, p);
    return p;
  };

  const next = new Map<number, number[]>();
  const link = (a: number, b: number) => {
    if (accept) {
      const pa = point(a);
      const pb = point(b);
      if (!accept((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2)) return;
    }
    (next.get(a) ?? next.set(a, []).get(a)!).push(b);
    (next.get(b) ?? next.set(b, []).get(b)!).push(a);
  };

  for (let j = 0; j < h - 1; j++) {
    for (let i = 0; i < w - 1; i++) {
      const k = j * w + i;
      const tl = field[k] > level ? 1 : 0;
      const tr = field[k + 1] > level ? 1 : 0;
      const br = field[k + w + 1] > level ? 1 : 0;
      const bl = field[k + w] > level ? 1 : 0;
      const c = tl * 8 + tr * 4 + br * 2 + bl;
      if (c === 0 || c === 15) continue;
      const top = hEdge(i, j);
      const bottom = hEdge(i, j + 1);
      const left = vEdge(i, j);
      const right = vEdge(i + 1, j);
      switch (c) {
        case 1: case 14: link(left, bottom); break;
        case 2: case 13: link(bottom, right); break;
        case 3: case 12: link(left, right); break;
        case 4: case 11: link(top, right); break;
        case 6: case 9: link(top, bottom); break;
        case 7: case 8: link(left, top); break;
        case 5: case 10: {
          const centre = (field[k] + field[k + 1] + field[k + w] + field[k + w + 1]) / 4 > level ? 1 : 0;
          if ((c === 5) === (centre === 1)) { link(left, top); link(bottom, right); } else { link(left, bottom); link(top, right); }
          break;
        }
      }
    }
  }

  // Chain: start from open ends first, then whatever loops remain.
  const used = new Set<string>();
  const key = (a: number, b: number) => (a < b ? `${a}:${b}` : `${b}:${a}`);
  const lines: Line[] = [];
  const walk = (start: number) => {
    const ids = [start];
    let prev = -1;
    let cur = start;
    for (;;) {
      const nbrs = next.get(cur) ?? [];
      const nxt = nbrs.find((n) => n !== prev && !used.has(key(cur, n))) ?? nbrs.find((n) => !used.has(key(cur, n)));
      if (nxt === undefined) break;
      used.add(key(cur, nxt));
      ids.push(nxt);
      prev = cur;
      cur = nxt;
      if (cur === start) break;
    }
    if (ids.length < 2) return;
    const closed = ids.length > 2 && ids[0] === ids[ids.length - 1];
    const pts: number[] = [];
    for (let n = 0; n < ids.length - (closed ? 1 : 0); n++) {
      const p = point(ids[n]);
      pts.push(p[0], p[1]);
    }
    lines.push({ pts, closed });
  };
  for (const [id, nbrs] of next) if (nbrs.length === 1 && !used.has(key(id, nbrs[0]))) walk(id);
  for (const [id, nbrs] of next) for (const n of nbrs) if (!used.has(key(id, n))) walk(id);
  return lines;
}

/** Chaikin corner cutting: rounds a polyline while keeping open ends fixed. */
export function smooth(line: Line, iterations = 2): Line {
  let pts = line.pts;
  for (let it = 0; it < iterations; it++) {
    const n = pts.length / 2;
    if (n < 3) break;
    const out: number[] = [];
    if (!line.closed) out.push(pts[0], pts[1]);
    const last = line.closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const ax = pts[i * 2];
      const ay = pts[i * 2 + 1];
      const j = (i + 1) % n;
      const bx = pts[j * 2];
      const by = pts[j * 2 + 1];
      out.push(ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25, ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75);
    }
    if (!line.closed) out.push(pts[(n - 1) * 2], pts[(n - 1) * 2 + 1]);
    pts = out;
  }
  return { pts, closed: line.closed };
}

/** Ramer–Douglas–Peucker simplification (tolerance in map units). */
export function simplify(line: Line, tolerance: number): Line {
  const n = line.pts.length / 2;
  if (n <= 3) return line;
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  const stack: [number, number][] = [[0, n - 1]];
  const t2 = tolerance * tolerance;
  const p = line.pts;
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const ax = p[a * 2], ay = p[a * 2 + 1], bx = p[b * 2], by = p[b * 2 + 1];
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy || 1e-12;
    let worst = -1;
    let worstD = t2;
    for (let i = a + 1; i < b; i++) {
      const px = p[i * 2] - ax, py = p[i * 2 + 1] - ay;
      const t = Math.max(0, Math.min(1, (px * dx + py * dy) / len2));
      const ex = px - t * dx, ey = py - t * dy;
      const d = ex * ex + ey * ey;
      if (d > worstD) { worstD = d; worst = i; }
    }
    if (worst > 0) { keep[worst] = 1; stack.push([a, worst], [worst, b]); }
  }
  const pts: number[] = [];
  for (let i = 0; i < n; i++) if (keep[i]) pts.push(p[i * 2], p[i * 2 + 1]);
  return { pts, closed: line.closed };
}

/** Polyline length in map units. */
export function lineLength(line: Line): number {
  let len = 0;
  const p = line.pts;
  for (let i = 2; i < p.length; i += 2) len += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
  if (line.closed && p.length >= 4) len += Math.hypot(p[0] - p[p.length - 2], p[1] - p[p.length - 1]);
  return len;
}

/** SVG path data for a set of lines (3 decimals ≈ 1/1000 of a map unit). */
export function toSvgPath(lines: Line[], decimals = 3): string {
  const f = (v: number) => {
    const s = v.toFixed(decimals);
    return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
  };
  let d = '';
  for (const l of lines) {
    if (l.pts.length < 4) continue;
    d += `M${f(l.pts[0])} ${f(l.pts[1])}`;
    for (let i = 2; i < l.pts.length; i += 2) d += `L${f(l.pts[i])} ${f(l.pts[i + 1])}`;
    if (l.closed) d += 'Z';
  }
  return d;
}
