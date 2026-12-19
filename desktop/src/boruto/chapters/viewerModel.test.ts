import assert from 'node:assert/strict';
import { test } from 'node:test';

import { clampView, fitSize, fitWidthView, IDENTITY, MAX_SCALE, MIN_SCALE, moveGesture, widthScale, zoomAt, zoomPercent } from './viewerModel.ts';

const page = 1067 / 1600;
const stage = { w: 1400, h: 800 };

test('a moving pinch follows both the separation and the midpoint, then continues with one finger', () => {
  const base = fitSize(2, stage);
  const view = moveGesture(IDENTITY, { x: 40, y: 30 }, { x: 160, y: 30 }, { x: -80, y: 30 }, base, stage);
  assert.deepEqual(view, { scale: 2, x: 80, y: -30 });
  assert.deepEqual(moveGesture(view, { x: 160, y: 30 }, { x: 110, y: 60 }, undefined, base, stage), { scale: 2, x: 30, y: 0 });
  assert.deepEqual(moveGesture(view, { x: 160, y: 30 }, { x: 40, y: 30 }, { x: -80, y: 30 }, base, stage), IDENTITY);
});

test('coincident touch points cannot produce an infinite zoom or displace a fitted image', () => {
  const p = { x: 0, y: 0 };
  assert.deepEqual(moveGesture(IDENTITY, p, { x: 999, y: -996 }, p, stage, stage), IDENTITY);
  assert.deepEqual(moveGesture(IDENTITY, p, { x: 100, y: 35 }, undefined, stage, stage), IDENTITY);
});

test('fit shows the whole page inside the stage with its own proportions', () => {
  const b = fitSize(page, stage);
  assert.equal(b.h, 800);
  assert.ok(Math.abs(b.w / b.h - page) < 1e-9);
  assert.ok(b.w <= stage.w);
});

test('a wide picture is limited by the stage width', () => {
  const b = fitSize(3, stage);
  assert.equal(b.w, 1400);
  assert.ok(Math.abs(b.h - 1400 / 3) < 1e-9);
});

test('at fit there is nothing to pan, so the picture stays centred', () => {
  const b = fitSize(page, stage);
  assert.deepEqual(clampView({ scale: 1, x: 300, y: -200 }, b, stage), IDENTITY);
});

test('zooming keeps the point under the cursor still', () => {
  const b = fitSize(page, stage);
  const from = zoomAt(IDENTITY, 2, 0, 0, b, stage);
  const v = zoomAt(from, 1.5, 100, -150, b, stage);
  assert.equal(v.scale, 3);
  // The picture point under the cursor, (p - offset) / scale, is the same before and after.
  assert.ok(Math.abs((100 - from.x) / from.scale - (100 - v.x) / v.scale) < 1e-9);
  assert.ok(Math.abs((-150 - from.y) / from.scale - (-150 - v.y) / v.scale) < 1e-9);
  assert.deepEqual(zoomAt(v, 1 / 3, 100, -150, b, stage), IDENTITY);
});

test('zoom is bounded', () => {
  const b = fitSize(page, stage);
  assert.equal(zoomAt(IDENTITY, 100, 0, 0, b, stage).scale, MAX_SCALE);
  assert.equal(zoomAt(IDENTITY, 0.01, 0, 0, b, stage).scale, MIN_SCALE);
});

test('panning stops at the picture edges: no empty margin opens while zoomed', () => {
  const b = fitSize(page, stage);
  const v = clampView({ scale: 3, x: 99999, y: -99999 }, b, stage);
  assert.equal(v.x, (b.w * 3 - stage.w) / 2);
  assert.equal(v.y, -(b.h * 3 - stage.h) / 2);
});

test('fit to width fills the width and starts at the top of the page', () => {
  const b = fitSize(page, stage);
  const v = fitWidthView(b, stage);
  assert.ok(Math.abs(b.w * v.scale - stage.w) < 1e-6);
  assert.ok(v.y > 0, 'top of the page in view');
  assert.ok(widthScale(fitSize(3, stage), stage) === 1);
});

test('zoom percent is relative to the file\'s own pixels, so readers see when they pass 100 %', () => {
  const b = fitSize(page, stage);
  assert.equal(zoomPercent({ scale: 1600 / b.h, x: 0, y: 0 }, b, { w: 1067, h: 1600 }), 100);
});
