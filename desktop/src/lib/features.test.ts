import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FEATURES, getFeature } from '../../../src/features/directory/registry.ts';
import { formatRoute, parseRoute } from '../router/routes.ts';

import { desktopFeatures, desktopRouteFor, fromMobileHref, onDesktop } from './features.ts';

test('archive features open the matching desktop archive section', () => {
  assert.deepEqual(desktopRouteFor(getFeature('characters')!), { name: 'archives', section: 'characters' });
  assert.deepEqual(desktopRouteFor(getFeature('jutsu')!), { name: 'archives', section: 'jutsu' });
  assert.deepEqual(desktopRouteFor(getFeature('clans')!), { name: 'archives', section: 'clans' });
  assert.deepEqual(desktopRouteFor(getFeature('records')!), { name: 'archives', section: 'history' });
});

test('spoiler protection opens desktop settings', () => {
  assert.deepEqual(desktopRouteFor(getFeature('spoilers')!), { name: 'settings' });
});

test('Classic Case 001 opens its headquarters', () => {
  assert.deepEqual(desktopRouteFor(getFeature('classic-case')!), { name: 'intel-hq' });
});

test('full parity: every feature in the mobile registry opens a desktop screen', () => {
  const missing = FEATURES.filter((f) => !onDesktop(f)).map((f) => f.id);
  assert.deepEqual(missing, []);
  assert.deepEqual(desktopRouteFor(getFeature('journal')!), { name: 'journal' });
});

test('an unknown mobile path has no route (never a dead link)', () => {
  assert.equal(desktopRouteFor({ href: '/explore?section=weapons' }), undefined);
});

test('every desktop route a feature points to is a real desktop route', () => {
  const list = desktopFeatures();
  assert.ok(list.length >= 5);
  for (const f of list) {
    const route = desktopRouteFor(f)!;
    assert.notEqual(parseRoute(formatRoute(route)).name, 'not-found', f.id);
  }
  assert.ok(list.every((f) => FEATURES.includes(f)));
});

test('the Manga Archive and its parts open their desktop screens', () => {
  assert.deepEqual(desktopRouteFor(getFeature('manga')!), { name: 'manga' });
  assert.deepEqual(desktopRouteFor(getFeature('manga-browse')!), { name: 'manga-browse' });
  assert.deepEqual(desktopRouteFor(getFeature('chapter-finder')!), { name: 'manga-finder' });
});

test('mobile record and chapter paths resolve to desktop routes', () => {
  assert.deepEqual(fromMobileHref('/characters/naruto'), { name: 'record', ref: { kind: 'character', id: 'naruto' } });
  assert.deepEqual(fromMobileHref('/archive/clan/uchiha'), { name: 'record', ref: { kind: 'clan', id: 'uchiha' } });
  assert.deepEqual(fromMobileHref('/manga/chapter/437'), { name: 'manga-chapter', n: 437 });
  assert.deepEqual(fromMobileHref('/manga/browse?character=gaara'), { name: 'manga-browse', params: { character: 'gaara' } });
  assert.equal(fromMobileHref('/archive/weapon/x'), undefined);
  assert.equal(fromMobileHref('/manga/chapter/701'), undefined);
});

test('the Living Timeline and Chronicle open their desktop screens', () => {
  assert.deepEqual(desktopRouteFor(getFeature('timeline')!), { name: 'timeline' });
  assert.deepEqual(desktopRouteFor(getFeature('timeline-explorer')!), { name: 'timeline-explore' });
  assert.deepEqual(desktopRouteFor(getFeature('chronicle')!), { name: 'chronicle' });
  assert.deepEqual(desktopRouteFor(getFeature('chronicle-journeys')!), { name: 'chronicle-journeys' });
  assert.equal(desktopRouteFor(getFeature('compare')!)?.name, 'chronicle-compare');
});
