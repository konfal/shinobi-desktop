import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentSection, isSequence } from './reading.ts';

test('only narrative dimensions receive sequence numbers', () => {
  for (const kind of ['history', 'biography', 'evolution']) assert.ok(isSequence(kind));
  for (const kind of ['relationships', 'mechanics', 'mysteries', 'personality']) assert.ok(!isSequence(kind));
});

test('section tracking accounts for the hero, scroll margin and short last section', () => {
  assert.equal(currentSection([320, 620], 800), -1);
  assert.equal(currentSection([-420, 20, 600], 500), 1);
  assert.equal(currentSection([-440, -10, 340], 0), 2);
  assert.equal(currentSection([], 0), -1);
});
