import assert from 'node:assert/strict';
import { test } from 'node:test';

import { BREAKPOINTS, navModeFor, showsContextColumn, windowClassFor } from './layout.ts';

test('window classes cover every width without gaps', () => {
  assert.equal(windowClassFor(0), 'compact');
  assert.equal(windowClassFor(720), 'compact');
  assert.equal(windowClassFor(BREAKPOINTS.medium - 1), 'compact');
  assert.equal(windowClassFor(BREAKPOINTS.medium), 'medium');
  assert.equal(windowClassFor(1024), 'medium');
  assert.equal(windowClassFor(BREAKPOINTS.wide), 'wide');
  assert.equal(windowClassFor(1440), 'wide');
  assert.equal(windowClassFor(BREAKPOINTS.ultra), 'ultra');
  assert.equal(windowClassFor(3440), 'ultra');
  assert.equal(windowClassFor(Number.NaN), 'compact');
});

test('compact windows always use the drawer, whatever the preference', () => {
  assert.equal(navModeFor('compact', false), 'drawer');
  assert.equal(navModeFor('compact', true), 'drawer');
});

test('medium windows use the rail; wider ones honour the collapse preference', () => {
  assert.equal(navModeFor('medium', false), 'rail');
  assert.equal(navModeFor('wide', false), 'sidebar');
  assert.equal(navModeFor('wide', true), 'rail');
  assert.equal(navModeFor('ultra', false), 'sidebar');
  assert.equal(navModeFor('ultra', true), 'rail');
});

test('the context column appears only on ultrawide windows', () => {
  assert.equal(showsContextColumn('wide'), false);
  assert.equal(showsContextColumn('ultra'), true);
});
