/**
 * Deterministic 2D value noise. Seeded integer hashing, no Math.random, so
 * the generated geography is identical on every device and in tests. Pure.
 */

function hash(ix: number, iy: number, seed: number): number {
  let h = (ix * 374761393 + iy * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

/** Quintic fade (C2): no visible seams once the field is hill-shaded. */
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

/** Smooth value noise in [−1, 1]. */
export function noise(x: number, y: number, seed = 1): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = fade(x - ix);
  const fy = fade(y - iy);
  const a = hash(ix, iy, seed);
  const b = hash(ix + 1, iy, seed);
  const c = hash(ix, iy + 1, seed);
  const d = hash(ix + 1, iy + 1, seed);
  const top = a + (b - a) * fx;
  const bottom = c + (d - c) * fx;
  return (top + (bottom - top) * fy) * 2 - 1;
}

const ROT = [0, 0.61, 1.27, 2.03, 2.71].map((a) => [Math.cos(a), Math.sin(a)] as const);

/** Fractal sum of noise octaves, roughly in [−1, 1]. */
export function fbm(x: number, y: number, octaves = 4, seed = 1): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    // Each octave is rotated so lattice directions do not line up.
    const c = ROT[o % ROT.length];
    sum += noise((x * c[0] - y * c[1]) * freq + o * 5.3, (x * c[1] + y * c[0]) * freq - o * 2.9, seed + o * 17) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

/** Ridged fractal noise in [0, 1]: sharp crests for mountain ranges. */
export function ridged(x: number, y: number, octaves = 4, seed = 7): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    const c = ROT[(o + 2) % ROT.length];
    const n = 1 - Math.abs(noise((x * c[0] - y * c[1]) * freq + o * 3.7, (x * c[1] + y * c[0]) * freq + o * 1.3, seed + o * 31));
    sum += n * n * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return sum / norm;
}
