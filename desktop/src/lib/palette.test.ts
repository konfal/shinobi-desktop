import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { SearchDoc } from '../../../src/features/search/search.ts';

import { paletteResults, selectable, type NavTarget } from './palette.ts';

const docs: SearchDoc[] = [
  { ref: { kind: 'character', id: 'naruto' }, title: 'Naruto Uzumaki', subtitle: 'Konoha', terms: [{ value: 'Naruto Uzumaki' }] },
  { ref: { kind: 'character', id: 'later' }, title: 'Later Person', subtitle: 'x', terms: [{ value: 'Later Person' }], gate: { manga: 500 } },
  { ref: { kind: 'character', id: 'alias' }, title: 'Masked Man', subtitle: 'x', terms: [{ value: 'Masked Man' }, { value: 'Secret Name', gate: { manga: 600 } }] },
  { ref: { kind: 'jutsu', id: 'rasengan' }, title: 'Rasengan', subtitle: 'Spiralling sphere', terms: [{ value: 'Rasengan' }] },
];
const nav: NavTarget[] = [
  { key: 'home', label: 'Home', to: { name: 'home' } },
  { key: 'archives:jutsu', label: 'Jutsu', to: { name: 'archives', section: 'jutsu' } },
];
const early = { mode: 'manga', chapter: 10 } as const;

test('an empty query shows nothing (the palette shows recents instead)', () => {
  assert.deepEqual(paletteResults('  ', early, docs, nav), []);
});

test('records are found and grouped by kind', () => {
  const groups = paletteResults('rasen', early, docs, nav);
  const jutsu = groups.find((g) => g.label === 'Jutsu');
  assert.equal(jutsu?.items[0]?.title, 'Rasengan');
});

test('spoiler protection applies to records and to their aliases', () => {
  assert.equal(paletteResults('later', early, docs, nav).some((g) => g.items.some((i) => i.title === 'Later Person')), false);
  assert.equal(paletteResults('secret name', early, docs, nav).some((g) => g.items.some((i) => i.title === 'Masked Man')), false);
  assert.equal(paletteResults('later', { mode: 'full' }, docs, nav).some((g) => g.items.some((i) => i.title === 'Later Person')), true);
});

test('desktop screens are offered under "Go to"', () => {
  const groups = paletteResults('jut', early, docs, nav);
  assert.equal(groups[0]?.label, 'Go to');
  assert.equal(groups[0]?.items[0]?.title, 'Jutsu');
});

test('the Journal is found and can be opened', () => {
  const groups = paletteResults('journal', early, docs, nav);
  const hit = selectable(groups).find((i) => (i.type === 'feature' && i.feature.id === 'journal') || (i.type === 'route' && i.title === 'SHINOBI Journal'));
  assert.ok(hit, 'the Journal should be selectable');
});

test('an intent opens the experience that answers it, above the record ("naruto history" → his Chronicle)', () => {
  const groups = paletteResults("naruto's history", early, docs, nav);
  assert.equal(groups[0]?.label, 'Go to');
  const first = groups[0]?.items[0];
  assert.equal(first?.type, 'related');
  assert.deepEqual(first?.type === 'related' ? first.to : undefined, { name: 'chronicle-character', id: 'naruto' });
  assert.ok(groups.some((g) => g.items.some((i) => i.type === 'record' && i.ref.id === 'naruto')));
});

test('a strong feature match comes before content; activating it is possible on desktop', () => {
  const groups = paletteResults('living timeline', early, docs, nav);
  const i = groups.findIndex((g) => g.label === 'In SHINOBI');
  assert.ok(i >= 0);
  const item = groups[i]!.items.find((x) => x.type === 'feature' && x.feature.id === 'timeline');
  assert.ok(item && item.type === 'feature' && item.to);
});
