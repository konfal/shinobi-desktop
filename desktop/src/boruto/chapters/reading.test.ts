import assert from 'node:assert/strict';
import { test } from 'node:test';

import { chapterReader } from '../../../../src/boruto/chapters/reader.ts';
import { ALL_CHAPTERS, chapterById } from '../../../../src/boruto/content/chapters/index.ts';
import { BORUTO_LIMITS, DEFAULT_PROGRESS } from '../../../../src/boruto/content/spoilers.ts';
import { contextFor, locate, restoredTop, sectionsFor, targetTop, type Stop } from './reading.ts';

const stops: Stop[] = [
  { id: 'overview', top: 24 },
  { id: 'moments', top: 550, section: 'moments' },
  { id: 'opening', top: 630, moment: 1 },
  { id: 'closing', top: 1300, moment: 2 },
  { id: 'explore', top: 1830, section: 'explore' },
  { id: 'people', top: 1920 },
  { id: 'context', top: 2630, section: 'context' },
];

test('the sticky strip and moment guide follow the reader, including a short last section', () => {
  const at = (top: number) => locate(stops, top, 860, 56, 2220);
  assert.equal(at(0).section, 'overview');
  assert.equal(at(520).moment, 1);
  assert.equal(at(1230).moment, 2);
  assert.equal(at(1830).section, 'explore');
  assert.equal(at(1830).moment, 0);
  assert.equal(at(2220).section, 'context');
  assert.equal(locate(stops, 2400, 860, 56, 2530).section, 'context');
  assert.equal(targetTop(stops[0], 56, 2220), 0);
  assert.equal(targetTop(stops[3], 56, 2220), 1228);
  assert.equal(targetTop(stops.at(-1)!, 56, 2220), 2220);
});

test('returning preserves exact scroll pixels or follows the same paragraph after a window resize', () => {
  const at = locate(stops, 1360, 860, 56, 2220);
  const position = { ...at, top: 1360, width: 1200, height: 860, rail: 10 };
  const reflow = stops.map((s) => ({ ...s, top: s.top + 240 }));
  assert.equal(at.anchor, 'closing');
  assert.equal(restoredTop(position, reflow, 1200, 860, 56), 1360);
  assert.equal(restoredTop(position, reflow, 830, 860, 56), 1600);
  assert.equal(restoredTop(position, reflow, 1200, 500, 56), 1600);
  assert.equal(restoredTop(position, [], 700, 500, 56), 1360);
  assert.equal(restoredTop({ ...position, top: 0 }, reflow, 700, 500, 56), 0);
});

test('every published chapter has a complete guide and only local, unambiguous scene links', () => {
  const progress = { ...BORUTO_LIMITS, protection: true };
  for (const chapter of ALL_CHAPTERS) {
    const reader = chapterReader(chapter, progress);
    if (!reader.story) continue;
    const moments = reader.story.moments;
    assert.deepEqual(sectionsFor(reader), ['overview', 'moments', 'explore', 'context'], chapter.id);
    assert.ok(reader.opening, chapter.id);
    assert.equal(reader.prompts.length, moments.length, chapter.id);
    const targets = new Set(moments.map((m) => m.key));
    assert.equal(targets.size, moments.length, chapter.id);
    const items = reader.connections.flatMap((group) => group.items);
    assert.equal(new Set(items.map((i) => i.entry.id)).size, items.length, chapter.id);
    for (const item of items) {
      assert.equal(new Set(item.moments.map((m) => m.key)).size, item.moments.length, chapter.id);
      for (const moment of item.moments) assert.ok(targets.has(moment.key), chapter.id);
    }
  }
});

test('anime progress alone cannot open a manga recap, image, connection or future context', () => {
  const progress = { ...DEFAULT_PROGRESS, anime: BORUTO_LIMITS.anime };
  for (const chapter of ALL_CHAPTERS) {
    const reader = chapterReader(chapter, progress);
    assert.equal(reader.story, null, chapter.id);
    assert.equal(reader.overview, null, chapter.id);
    assert.equal(reader.connections.length, 0, chapter.id);
    assert.equal(reader.lead, undefined, chapter.id);
    assert.equal(contextFor(chapter, reader, progress, {}), null, chapter.id);
  }
});

test('the transition to Two Blue Vortex reveals its opening only after the reader has reached it', () => {
  const last = chapterById('nng-80')!;
  const end = { ...DEFAULT_PROGRESS, manga: BORUTO_LIMITS.manga };
  const next = { ...end, tbv: 1 };
  const locked = contextFor(last, chapterReader(last, end), end, {})!;
  const unlocked = contextFor(last, chapterReader(last, next), next, {})!;
  assert.equal(locked.locked, true);
  assert.deepEqual(locked.after, []);
  assert.equal(unlocked.locked, false);
  assert.ok(unlocked.after.length);
  assert.equal(unlocked.laterLabel, 'Next in TBV 1');
});
