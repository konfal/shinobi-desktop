import assert from 'node:assert/strict';
import { test } from 'node:test';

import { musicShortcut, seekBy, takesText } from './music.ts';

const key = (k: Partial<Parameters<typeof musicShortcut>[0]>) => musicShortcut({ key: '', code: '', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, typing: false, ...k });

test('Ctrl+Space plays and pauses, Ctrl+Shift+arrows move between tracks', () => {
  assert.equal(key({ code: 'Space', key: ' ', ctrlKey: true }), 'toggle');
  assert.equal(key({ code: 'Space', key: ' ', metaKey: true }), 'toggle');
  assert.equal(key({ key: 'ArrowRight', ctrlKey: true, shiftKey: true }), 'next');
  assert.equal(key({ key: 'ArrowLeft', ctrlKey: true, shiftKey: true }), 'previous');
});
test('music keys stay out of the way while typing and of the shortcuts beside them', () => {
  for (const k of [{ code: 'Space', key: ' ', ctrlKey: true }, { key: 'ArrowRight', ctrlKey: true, shiftKey: true }]) {
    assert.equal(key({ ...k, typing: true }), null);
    assert.equal(key({ ...k, altKey: true }), null);
    assert.equal(key({ ...k, ctrlKey: false }), null);
  }
  assert.equal(key({ key: 'ArrowRight', ctrlKey: true }), null);
  assert.equal(key({ code: 'Space', key: ' ', ctrlKey: true, shiftKey: true }), null);
});

test('a slider or a tick box has the keyboard, but nobody is typing in it', () => {
  assert.deepEqual(['range', 'checkbox', 'radio', 'button'].map((type) => takesText('INPUT', type)), [false, false, false, false]);
  assert.deepEqual([takesText('INPUT', 'text'), takesText('INPUT', 'search'), takesText('TEXTAREA'), takesText('SELECT'), takesText('BUTTON')], [true, true, true, true, false]);
});

test('Ctrl+Shift+M puts the player away and brings it back', () => {
  const press = { key: 'M', code: 'KeyM', ctrlKey: true, metaKey: false, shiftKey: true, altKey: false, typing: false };
  assert.equal(musicShortcut(press), 'show');
  assert.equal(musicShortcut({ ...press, shiftKey: false }), null);
});

test('Ctrl+Shift+M follows the letter M wherever the keyboard has it, even from a search box', () => {
  const press = { ctrlKey: true, metaKey: false, shiftKey: true, altKey: false, typing: false };
  assert.equal(musicShortcut({ ...press, key: 'M', code: 'Semicolon' }), 'show', 'French keyboard');
  assert.equal(musicShortcut({ ...press, key: '?', code: 'KeyM' }), null, 'on a French keyboard this key is a comma');
  assert.equal(musicShortcut({ ...press, key: 'ة', code: 'KeyM' }), 'show', 'Arabic keyboard');
  assert.equal(musicShortcut({ ...press, key: 'M', code: 'KeyM', typing: true }), 'show');
});
test('Alt+M does the same, for browsers that keep Ctrl+Shift+M to themselves', () => {
  const press = { key: 'm', code: 'KeyM', ctrlKey: false, metaKey: false, shiftKey: false, altKey: true, typing: false };
  assert.equal(musicShortcut(press), 'show');
  assert.equal(musicShortcut({ ...press, ctrlKey: true }), null, 'AltGr types characters');
});

test('while music plays, the arrows move five seconds, wherever the reader is', () => {
  const k = { key: 'ArrowRight', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, playing: true, typing: false, steering: false };
  assert.equal(seekBy(k), 5);
  assert.equal(seekBy({ ...k, key: 'ArrowLeft' }), -5);
  assert.equal(seekBy({ ...k, key: 'ArrowUp' }), 0);
  for (const off of [{ playing: false }, { typing: true }, { steering: true }, { ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }]) assert.equal(seekBy({ ...k, ...off }), 0, JSON.stringify(off));
});
