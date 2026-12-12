import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatRoute, parseRoute, type Route } from './routes.ts';
import { isSharedRoute, opensIn, shellUniverse, universeOfRoute } from './universeRoutes.ts';

const ACCOUNT: Route[] = ['#/account', '#/account/sign-in', '#/account/settings', '#/account/delete'].map(parseRoute);

test('account, Settings and the device report belong to no universe', () => {
  for (const r of [...ACCOUNT, parseRoute('#/settings'), parseRoute('#/diagnostics')]) {
    assert.ok(r.name !== 'not-found', formatRoute(r));
    assert.equal(isSharedRoute(r), true, formatRoute(r));
    assert.equal(universeOfRoute(r), null, formatRoute(r));
  }
});

test('the account opened from Boruto stays in Boruto (the second Profile entry used to switch to Naruto)', () => {
  for (const r of [...ACCOUNT, parseRoute('#/settings')]) {
    assert.equal(shellUniverse(r, 'boruto'), 'boruto', formatRoute(r));
    assert.equal(shellUniverse(r, 'naruto'), 'naruto', formatRoute(r));
  }
});

test('Boruto Profile is a Boruto route; Naruto screens stay Naruto whatever the session', () => {
  const profile = parseRoute('#/boruto/profile');
  assert.deepEqual(profile, { name: 'boruto', page: { screen: 'profile' } });
  assert.equal(universeOfRoute(profile), 'boruto');
  assert.equal(shellUniverse(profile, 'naruto'), 'boruto');
  for (const hash of ['#/', '#/archives/jutsu', '#/network/naruto', '#/manga/chapter/1']) {
    const r = parseRoute(hash);
    assert.equal(universeOfRoute(r), 'naruto', hash);
    assert.equal(shellUniverse(r, 'boruto'), 'naruto', hash);
  }
});

test('the selector belongs to no universe and is never a launch target', () => {
  const sel = parseRoute('#/universe');
  assert.equal(universeOfRoute(sel), null);
  assert.equal(isSharedRoute(sel), false);
  assert.equal(opensIn(sel, 'boruto'), false);
});

test('a refreshed shared screen opens in the world the reader then chooses; a universe screen only in its own', () => {
  const account = parseRoute('#/account/settings');
  assert.equal(opensIn(account, 'boruto'), true);
  assert.equal(opensIn(account, 'naruto'), true);
  const profile = parseRoute('#/boruto/profile');
  assert.equal(opensIn(profile, 'boruto'), true);
  assert.equal(opensIn(profile, 'naruto'), false);
  const record = parseRoute('#/record/character/naruto');
  assert.equal(opensIn(record, 'naruto'), true);
  assert.equal(opensIn(record, 'boruto'), false);
});

test('nothing chosen yet: shared screens fall back to Naruto, never to a guess about Boruto', () => {
  assert.equal(shellUniverse(parseRoute('#/settings'), null), 'naruto');
});
