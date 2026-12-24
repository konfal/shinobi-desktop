import assert from 'node:assert/strict';
import { test } from 'node:test';

import { COMPACT, floats, MAX, MIN, panelAt, panelWidth } from './listening.ts';

test('dragging the edge of the panel sizes it, then folds it, then closes it', () => {
  assert.deepEqual(panelAt(420, 1920), { panel: 'expanded', width: 420 });
  assert.deepEqual(panelAt(900, 1920), { panel: 'expanded', width: MAX });
  assert.deepEqual(panelAt(MIN - 5, 1920), { panel: 'expanded', width: MIN });
  assert.deepEqual(panelAt(COMPACT, 1920), { panel: 'compact' });
  assert.deepEqual(panelAt(120, 1920), { panel: 'closed' });
});

test('the panel is never wider than the window can spare, and its saved width survives a small window', () => {
  assert.equal(panelWidth({ panel: 'expanded', width: 600 }, 1920), 600);
  assert.equal(panelWidth({ panel: 'expanded', width: 600 }, 500), 460);
  assert.equal(panelWidth({ panel: 'compact', width: 600 }, 1920), COMPACT);
  assert.equal(panelWidth({ panel: 'closed', width: 600 }, 1920), 0);
});

test('it stands beside the page only while the page keeps a readable width', () => {
  assert.equal(floats(1920, MAX), false);
  assert.equal(floats(1280, 360), false);
  assert.equal(floats(1280, MAX), true);
  assert.equal(floats(1000, COMPACT), true);
});
