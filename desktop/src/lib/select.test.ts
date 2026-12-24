import assert from 'node:assert/strict';
import { test } from 'node:test';

import { moveTo, placeList, placeTip, typedTo } from './select.ts';

test('arrows walk the list and stop at its ends; Home and End jump', () => {
  assert.equal(moveTo('ArrowDown', 0, 4), 1);
  assert.equal(moveTo('ArrowDown', 3, 4), 3);
  assert.equal(moveTo('ArrowUp', 0, 4), 0);
  assert.equal(moveTo('Home', 2, 4), 0);
  assert.equal(moveTo('End', 0, 4), 3);
  assert.equal(moveTo('PageDown', 0, 17), 8);
  assert.equal(moveTo('PageUp', 3, 17), 0);
  assert.equal(moveTo('a', 0, 4), null);
});

const names = ['Album order', 'A to Z', 'Recently played', 'Recently added'];
test('typing finds the next option that starts with it, and one letter repeated goes round', () => {
  assert.equal(typedTo(names, 'r', 0), 2);
  assert.equal(typedTo(names, 'rr', 2), 3);
  assert.equal(typedTo(names, 'rr', 3), 2);
  assert.equal(typedTo(names, 'recently a', 2), 3);
  assert.equal(typedTo(names, 'a t', 0), 1);
  assert.equal(typedTo(names, 'x', 1), 1, 'nothing found: stay');
});

const view = { width: 1000, height: 700 };
test('the list opens under its button, as wide as it at least', () => {
  assert.deepEqual(placeList({ left: 100, right: 260, top: 200, bottom: 238 }, { width: 190, height: 170 }, view), { left: 100, top: 244, up: false, maxHeight: 448 });
});
test('near the right edge it lines up with the right side of its button', () => {
  assert.equal(placeList({ left: 860, right: 990, top: 200, bottom: 238 }, { width: 190, height: 170 }, view).left, 800);
});
test('without room below it opens upwards, against the button', () => {
  const p = placeList({ left: 100, right: 260, top: 600, bottom: 638 }, { width: 190, height: 170 }, view);
  assert.equal(p.up, true);
  assert.equal(p.top, 424);
});
test('a long list takes the roomier side and scrolls there', () => {
  const p = placeList({ left: 100, right: 260, top: 300, bottom: 338 }, { width: 190, height: 900 }, view);
  assert.deepEqual([p.up, p.maxHeight, p.top], [false, 348, 344]);
});
test('it never leaves a narrow window', () => {
  assert.equal(placeList({ left: 4, right: 60, top: 10, bottom: 40 }, { width: 320, height: 100 }, { width: 330, height: 700 }).left, 8);
});

test('a tip is centred under its control, above it near the bottom, and inside the window', () => {
  const tip = { width: 100, height: 30 };
  assert.deepEqual(placeTip({ left: 200, right: 240, top: 100, bottom: 140 }, tip, view), { left: 170, top: 148 });
  assert.deepEqual(placeTip({ left: 200, right: 240, top: 640, bottom: 680 }, tip, view), { left: 170, top: 602 });
  assert.equal(placeTip({ left: 960, right: 996, top: 100, bottom: 140 }, tip, view).left, 892);
});
