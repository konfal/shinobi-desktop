import assert from 'node:assert/strict';
import { test } from 'node:test';
import { edition } from '../../../src/features/news/edition.ts';
import { fromMobileHref } from '../lib/features.ts';
import { formatRoute, parseRoute, registryPathFor } from './routes.ts';
import { shellUniverse } from './universeRoutes.ts';

test('Press stays in the current world, including deep links', () => {
  for (const hash of ['#/news', ...edition.map(s => '#/news/' + s.id)]) {
    const route = parseRoute(hash);
    assert.equal(route.name, 'news');
    assert.equal(formatRoute(route), hash);
    assert.equal(registryPathFor(route), '/news');
    assert.equal(shellUniverse(route, 'boruto'), 'boruto');
    assert.equal(shellUniverse(route, 'naruto'), 'naruto');
  }
});

test('All article archive links have working desktop destinations', () => {
  for (const s of edition) for (const link of s.related) assert.ok(fromMobileHref(link.href), link.href);
});
