import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatRoute, parseRoute, registryPathFor, sectionForKind, type Route } from './routes.ts';

test('every route survives a format → parse round trip', () => {
  const routes: Route[] = [
    { name: 'home' },
    { name: 'discover' },
    { name: 'discover', category: 'world' },
    { name: 'archives', section: 'jutsu' },
    { name: 'archives', section: 'history' },
    { name: 'record', ref: { kind: 'character', id: 'naruto' } },
    { name: 'record', ref: { kind: 'clan', id: 'uchiha' } },
    { name: 'settings' },
    { name: 'manga' },
    { name: 'manga-browse' },
    { name: 'manga-browse', params: { part: 'part-2', arc: 'pain', character: 'naruto' } },
    { name: 'manga-finder' },
    { name: 'manga-finder', q: 'Naruto meets Bee' },
    { name: 'manga-arc', id: 'chunin-exams' },
    { name: 'manga-chapter', n: 437 },
    { name: 'mysteries' },
    { name: 'mystery', id: 'tobi' },
    { name: 'assistant' },
    { name: 'academy' },
    { name: 'academy-quiz', category: 'review' },
    { name: 'academy-quiz', category: 'mixed', session: 'q1abc' },
    { name: 'academy-identity' },
    { name: 'academy-trial', id: 'fog-bridge' },
    { name: 'intel' },
    { name: 'intel-play', id: 'empty-cart' },
    { name: 'intel-play', id: 'empty-cart', d: 'anbu' },
    { name: 'intel-hq' },
    { name: 'intel-desk' },
    { name: 'intel-case', caseId: 'case-001', view: 'wall' },
    { name: 'intel-case', caseId: 'case-001', view: 'map', focus: 'annex' },
    { name: 'intel-case', caseId: 'case-001', view: 'analysis', compare: 'access-log', tab: 'hypotheses' },
    { name: 'intel-evidence', caseId: 'case-001', id: 'access-log' },
    { name: 'intel-interview', caseId: 'case-001', person: 'naoe' },
    { name: 'journal' },
    { name: 'journal-library', tag: 'uchiha' },
    { name: 'journal-library', collection: 'c1', tag: 'loyalty' },
    { name: 'journal-collections' },
    { name: 'journal-collection', id: 'c1' },
    { name: 'journal-investigations' },
    { name: 'journal-investigation', id: 'i1' },
    { name: 'journal-studio' },
    { name: 'journal-doc', id: 'd1' },
    { name: 'journal-dispatches' },
    { name: 'journal-export', id: 'd1', type: 'investigation' },
    { name: 'journal-backup' },
    { name: 'journal-versions', id: 'd1' },
    { name: 'journal-save', kind: 'character', id: 'itachi' },
    { name: 'journal-reference', id: 'r1' },
    { name: 'journal-search' },
    { name: 'timeline' },
    { name: 'timeline-era', id: 'warring-states' },
    { name: 'timeline-event', id: 'nine-tails-attack' },
    { name: 'timeline-explore' },
    { name: 'timeline-explore', era: 'warring-states' },
    { name: 'timeline-explore', entity: { kind: 'character', id: 'kakashi' } },
    { name: 'timeline-connections', focus: { kind: 'event', id: 'nine-tails-attack' } },
    { name: 'timeline-learn' },
    { name: 'timeline-connections' },
    { name: 'appearances' },
    { name: 'network', id: 'naruto' },
    { name: 'world' },
    { name: 'diagnostics' },
    { name: 'world', focus: 'konoha' },
    { name: 'world', bench: true },
    { name: 'chronicle' },
    { name: 'chronicle-journeys' },
    { name: 'chronicle-compare' },
    { name: 'chronicle-compare', a: 'itachi', b: 'sasuke' },
    { name: 'chronicle-character', id: 'itachi' },
    { name: 'chronicle-event', id: 'uchiha-downfall' },
    { name: 'chronicle-event', id: 'uchiha-downfall', as: 'itachi' },
    { name: 'timeline-lesson', id: 'nine-tails-attack' },
    { name: 'account' },
    { name: 'account-sign-in' },
    { name: 'account-sign-up' },
    { name: 'account-verify' },
    { name: 'account-forgot' },
    { name: 'account-reset' },
    { name: 'account-settings' },
    { name: 'account-delete' },
  ];
  for (const r of routes) assert.deepEqual(parseRoute(formatRoute(r)), r);
});

test('empty and root hashes open Home', () => {
  assert.deepEqual(parseRoute(''), { name: 'home' });
  assert.deepEqual(parseRoute('#'), { name: 'home' });
  assert.deepEqual(parseRoute('#/'), { name: 'home' });
});

test('archives without a section open Characters', () => {
  assert.deepEqual(parseRoute('#/archives'), { name: 'archives', section: 'characters' });
});

test('unknown paths, kinds, sections and categories are not guessed', () => {
  assert.equal(parseRoute('#/world/extra').name, 'not-found');
  assert.equal(parseRoute('#/archives/weapons').name, 'not-found');
  assert.equal(parseRoute('#/record/weapon/kunai').name, 'not-found');
  assert.equal(parseRoute('#/record/character').name, 'not-found');
  assert.equal(parseRoute('#/record/character/naruto/extra').name, 'not-found');
  assert.equal(parseRoute('#/record/character/%E0%A4%A').name, 'not-found');
  assert.deepEqual(parseRoute('#/discover?category=nope'), { name: 'discover' });
});

test('ids are encoded and decoded', () => {
  const r: Route = { name: 'record', ref: { kind: 'character', id: 'a b' } };
  assert.equal(formatRoute(r), '#/record/character/a%20b');
  assert.deepEqual(parseRoute(formatRoute(r)), r);
});

test('records map to the archive section that lists them', () => {
  assert.equal(sectionForKind('character'), 'characters');
  assert.equal(sectionForKind('organization'), 'clans');
  assert.equal(sectionForKind('village'), 'history');
  assert.equal(sectionForKind('era'), 'history');
});

test('desktop routes map to the registry paths the mobile app uses', () => {
  assert.equal(registryPathFor({ name: 'record', ref: { kind: 'character', id: 'naruto' } }), '/characters/naruto');
  assert.equal(registryPathFor({ name: 'record', ref: { kind: 'village', id: 'konoha' } }), '/archive/village/konoha');
  assert.equal(registryPathFor({ name: 'record', ref: { kind: 'event', id: 'x' } }), '/timeline/event/x');
  assert.equal(registryPathFor({ name: 'timeline-event', id: 'x' }), '/timeline/event/x');
  assert.equal(registryPathFor({ name: 'timeline-explore', era: 'y' }), '/timeline/explore');
  assert.equal(registryPathFor({ name: 'settings' }), '/profile');
  assert.equal(registryPathFor({ name: 'home' }), undefined);
});

test('history records open in the Living Timeline, as on mobile', () => {
  assert.deepEqual(parseRoute('#/record/event/nine-tails-attack'), { name: 'timeline-event', id: 'nine-tails-attack' });
  assert.deepEqual(parseRoute('#/record/era/warring-states'), { name: 'timeline-era', id: 'warring-states' });
  assert.equal(parseRoute('#/timeline/connections?kind=nope&id=x').name, 'not-found');
});

test('old Arena and Battle links open Character Appearances, which replaced them', () => {
  assert.deepEqual(parseRoute('#/arena'), { name: 'appearances' });
  assert.deepEqual(parseRoute('#/battle'), { name: 'appearances' });
  assert.deepEqual(parseRoute('#/battle/select?side=left'), { name: 'appearances' });
  assert.deepEqual(parseRoute('#/appearances/select'), { name: 'appearances' });
});

test('a quiz keeps its session in the URL, so Back from a record restores it', () => {
  assert.deepEqual(parseRoute('#/academy/quiz?category=mixed&session=q1abc'), { name: 'academy-quiz', category: 'mixed', session: 'q1abc' });
  assert.deepEqual(parseRoute('#/academy/quiz?category=jutsu'), { name: 'academy-quiz', category: 'jutsu' });
});

test('account pages use the phone’s paths, and nothing else under /account is a page', () => {
  assert.equal(formatRoute({ name: 'account' }), '#/account');
  assert.equal(formatRoute({ name: 'account-sign-in' }), '#/account/sign-in');
  assert.equal(formatRoute({ name: 'account-delete' }), '#/account/delete');
  assert.deepEqual(parseRoute('#/account/settings'), { name: 'account-settings' });
  assert.equal(parseRoute('#/account/billing').name, 'not-found');
  assert.equal(parseRoute('#/account/sign-in/extra').name, 'not-found');
});

test('Boruto screens use the phone’s /boruto paths and survive a round trip', () => {
  const routes: Route[] = [
    { name: 'universe' },
    { name: 'boruto', page: { screen: 'home' } },
    { name: 'boruto', page: { screen: 'explore' } },
    { name: 'boruto', page: { screen: 'archive', category: 'characters' } },
    { name: 'boruto', page: { screen: 'archive', category: 'abilities', type: 'karma', q: 'seal' } },
    { name: 'boruto', page: { screen: 'archive', category: 'places', placeKind: 'village' } },
    { name: 'boruto', page: { screen: 'abilities' } },
    { name: 'boruto', page: { screen: 'abilities', type: 'dojutsu' } },
    { name: 'boruto', page: { screen: 'powers' } },
    { name: 'boruto', page: { screen: 'powers', id: 'karma' } },
    { name: 'boruto', page: { screen: 'chronicle' } },
    { name: 'boruto', page: { screen: 'chronicle', era: 'kara', q: 'isshiki' } },
    { name: 'boruto', page: { screen: 'world' } },
    { name: 'boruto', page: { screen: 'world', section: 'factions' } },
    { name: 'boruto', page: { screen: 'atlas' } },
    { name: 'boruto', page: { screen: 'atlas', focus: 'konoha' } },
    { name: 'boruto', page: { screen: 'network', id: 'kawaki' } },
    { name: 'boruto', page: { screen: 'entry', id: 'sarada-uchiha' } },
    { name: 'boruto', page: { screen: 'chapters' } },
    { name: 'boruto', page: { screen: 'chapters', series: 'tbv' } },
    { name: 'boruto', page: { screen: 'chapter', id: 'nng-12' } },
    { name: 'boruto', page: { screen: 'search' } },
    { name: 'boruto', page: { screen: 'search', q: 'Code' } },
    { name: 'boruto', page: { screen: 'profile' } },
    { name: 'boruto', page: { screen: 'spoilers' } },
  ];
  for (const r of routes) assert.deepEqual(parseRoute(formatRoute(r)), r);
  assert.equal(formatRoute({ name: 'boruto', page: { screen: 'entry', id: 'kawaki' } }), '#/boruto/entry/kawaki');
  assert.equal(formatRoute({ name: 'boruto', page: { screen: 'chapter', id: 'tbv-3' } }), '#/boruto/chapter/tbv-3');
  assert.equal(formatRoute({ name: 'boruto', page: { screen: 'home' } }), '#/boruto');
});

test('unknown Boruto paths and parameters are not guessed', () => {
  assert.equal(parseRoute('#/boruto/nowhere').name, 'not-found');
  assert.equal(parseRoute('#/boruto/entry').name, 'not-found');
  assert.equal(parseRoute('#/boruto/entry/kawaki/extra').name, 'not-found');
  assert.equal(parseRoute('#/universe/extra').name, 'not-found');
  assert.deepEqual(parseRoute('#/boruto/world?section=elsewhere'), { name: 'boruto', page: { screen: 'world' } });
  assert.deepEqual(parseRoute('#/boruto/chapters?series=anime'), { name: 'boruto', page: { screen: 'chapters' } });
  assert.deepEqual(parseRoute('#/boruto/archive/places?placeKind=moon'), { name: 'boruto', page: { screen: 'archive', category: 'places' } });
});

test('each world has its own soundtracks page', () => {
  assert.deepEqual(parseRoute('#/soundtracks'), { name: 'soundtracks' });
  assert.equal(formatRoute({ name: 'soundtracks' }), '#/soundtracks');
  assert.deepEqual(parseRoute('#/boruto/soundtracks'), { name: 'boruto', page: { screen: 'soundtracks' } });
  assert.equal(formatRoute({ name: 'boruto', page: { screen: 'soundtracks' } }), '#/boruto/soundtracks');
  assert.deepEqual(parseRoute('#/soundtracks/naruto-ost-1'), { name: 'soundtracks', collection: 'naruto-ost-1' });
  assert.equal(formatRoute({ name: 'soundtracks', collection: 'favourites' }), '#/soundtracks/favourites');
  assert.deepEqual(parseRoute('#/boruto/soundtracks/recent'), { name: 'boruto', page: { screen: 'soundtracks', collection: 'recent' } });
  assert.equal(formatRoute({ name: 'boruto', page: { screen: 'soundtracks', collection: 'boruto-ost-1' } }), '#/boruto/soundtracks/boruto-ost-1');
  assert.equal(parseRoute('#/soundtracks/a/b').name, 'not-found');
  assert.equal(parseRoute('#/boruto/soundtracks/a/b').name, 'not-found');
});
