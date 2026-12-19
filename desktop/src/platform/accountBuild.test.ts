import assert from 'node:assert/strict';
import test from 'node:test';

import { desktopDefines } from '../../vite.config.ts';

const url = 'EXPO_PUBLIC_SUPABASE_URL';
const key = 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY';
const project = { [url]: 'https://example.supabase.co', [key]: 'sb_publishable_testing_123' };

test('a normal installer cannot lose Account & sync to a blank or stale template', () => {
  const cases: Record<string, string>[] = [{}, { [url]: '', EXPO_PUBLIC_SUPABASE_ANON_KEY: '' }, { [key]: project[key] },
    { [url]: project[url], [key]: '  ' }, { ...project, [url]: 'http://example.supabase.co' },
    { ...project, [key]: 'placeholder' }];
  for (const env of cases) {
    assert.throws(() => desktopDefines(env, true), /Account & sync/);
  }
});

test('the client gets the two public settings and never a server key', () => {
  const values = desktopDefines({ ...project, PRESS_SERVICE_KEY: 'server-only' }, true);
  assert.equal(values['process.env.' + url], JSON.stringify(project[url]));
  assert.equal(values['process.env.' + key], JSON.stringify(project[key]));
  assert.ok(!JSON.stringify(values).includes('server-only'));
  assert.throws(() => desktopDefines({ ...project, [key]: 'sb_secret_do_not_echo' }, true, true),
    (e: Error) => e.message.includes('secret key') && !e.message.includes('do_not_echo'));
});

test('development and intentionally guest-only builds can omit the whole pair', () => {
  assert.equal(desktopDefines({}, false)['process.env.' + url], 'undefined');
  assert.equal(desktopDefines({}, true, true)['process.env.' + key], 'undefined');
  assert.throws(() => desktopDefines({ [key]: project[key] }, true, true), /Account & sync/);
});
