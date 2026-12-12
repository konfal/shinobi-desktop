import assert from 'node:assert/strict';
import { test } from 'node:test';

import { STAGE_FILL, STAGE_MAX, STAGE_MIN, stageFit } from './fit.ts';

const box = (hw: number, hh: number) => ({ minX: -hw, minY: -hh, maxX: hw, maxY: hh });
const drawn = (b: ReturnType<typeof box>, s: number) => ({ w: (b.maxX - b.minX) * s, h: (b.maxY - b.minY) * s });

test('a network smaller than the stage is scaled up to fill it, not left at phone size', () => {
  const b = box(300, 260);
  const cam = stageFit(b, 1500, 820);
  assert.ok(cam.scale > 1.2, `scale ${cam.scale}`);
  const d = drawn(b, cam.scale);
  // Fills the limiting side to the target share, and never overflows either side.
  assert.ok(d.h <= 820 * STAGE_FILL + 1 && d.w <= 1500, JSON.stringify(d));
  assert.ok(d.h >= 820 * STAGE_FILL - 10, JSON.stringify(d));
});

test('outer nodes are never clipped: the whole bounds stay inside the stage', () => {
  for (const [w, h] of [[1280, 600], [1920, 900], [2400, 1200], [900, 700]] as const) {
    for (const b of [box(200, 120), box(420, 380), box(520, 300)]) {
      const cam = stageFit(b, w, h);
      if (cam.scale === STAGE_MIN) continue;
      const d = drawn(b, cam.scale);
      assert.ok(d.w <= w && d.h <= h, `${w}x${h} ${JSON.stringify(b)} → ${cam.scale}`);
    }
  }
});

test('a tiny network stops at the maximum zoom, so a lone pair is not blown up', () => {
  assert.equal(stageFit(box(80, 60), 1900, 1000).scale, STAGE_MAX);
});

test('a network too dense for the stage opens at the minimum, on the centre person', () => {
  const cam = stageFit(box(2000, 1600), 900, 600);
  assert.deepEqual(cam, { scale: STAGE_MIN, tx: 0, ty: 0 });
});

test('an off-centre drawing is centred', () => {
  const cam = stageFit({ minX: -100, minY: -300, maxX: 500, maxY: 300 }, 1200, 1200);
  assert.equal(cam.ty, 0);
  assert.ok(cam.tx < 0, `${cam.tx}`);
});

test('degenerate sizes fall back to the identity camera', () => {
  assert.deepEqual(stageFit(box(0, 0), 900, 600), { scale: 1, tx: 0, ty: 0 });
  assert.deepEqual(stageFit(box(100, 100), 0, 600), { scale: 1, tx: 0, ty: 0 });
});
