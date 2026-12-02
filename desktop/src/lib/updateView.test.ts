import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import type { UpdateState } from '../../../src/features/updates/updateController.ts';
import { noticeView, settingsCaption, statusLine } from './updateView.ts';

const base: UpdateState = { phase: 'idle', update: null, progress: null, message: null, lastCheckedAt: null, postponed: false };
const upd = { id: '0.2.0', version: '0.2.0', notes: '• Faster search' };

describe('desktop update notice', () => {
  it('stays hidden when there is nothing to say', () => {
    for (const phase of ['idle', 'checking', 'upToDate', 'disabled'] as const) assert.equal(noticeView({ ...base, phase }), null);
    // A failed *check* is not worth a popup; Settings shows it.
    assert.equal(noticeView({ ...base, phase: 'offline', message: 'offline' }), null);
  });

  it('offers the version with its notes, Install and Later', () => {
    const v = noticeView({ ...base, phase: 'available', update: upd });
    assert.equal(v?.title, 'SHINOBI 0.2.0 is available');
    assert.equal(v?.body, '• Faster search');
    assert.deepEqual(v?.actions, ['install', 'later']);
  });

  it('shows download progress, then Restart', () => {
    assert.equal(noticeView({ ...base, phase: 'downloading', update: upd, progress: 0.4 })?.progress, 0.4);
    assert.deepEqual(noticeView({ ...base, phase: 'ready', update: upd, progress: 1 })?.actions, ['restart', 'later']);
    assert.equal(noticeView({ ...base, phase: 'installing', update: upd })?.actions.length, 0);
  });

  it('a failed install keeps Restart available and says why', () => {
    const v = noticeView({ ...base, phase: 'ready', update: upd, message: 'The update could not be installed.' });
    assert.equal(v?.tone, 'warn');
    assert.equal(v?.body, 'The update could not be installed.');
  });

  it('a failed download offers a retry', () => {
    assert.deepEqual(noticeView({ ...base, phase: 'failed', update: upd, message: 'x' })?.actions, ['retry', 'dismiss']);
  });

  it('"Later" hides the notice, but not a download in progress', () => {
    assert.equal(noticeView({ ...base, phase: 'available', update: upd, postponed: true }), null);
    assert.equal(noticeView({ ...base, phase: 'ready', update: upd, postponed: true }), null);
    assert.notEqual(noticeView({ ...base, phase: 'downloading', update: upd, postponed: true }), null);
  });

  it('settings status lines', () => {
    assert.equal(statusLine({ ...base, phase: 'upToDate', lastCheckedAt: 0 }, 5 * 60_000), 'You have the latest version. Checked 5 min ago.');
    assert.equal(statusLine({ ...base, phase: 'downloading', progress: 0.25 }), 'Downloading the update… 25%');
    assert.equal(statusLine({ ...base, phase: 'disabled', message: 'local build' }), 'local build');
  });
});

describe('sidebar Settings entry', () => {
  const s = (phase: UpdateState['phase'], extra: Partial<UpdateState> = {}) => ({ phase, update: null, progress: null, message: null, lastCheckedAt: null, postponed: false, ...extra }) as UpdateState;
  it('says plainly when an update needs the person', () => {
    assert.deepEqual(settingsCaption(s('available', { update: { id: '0.2.2', version: '0.2.2', notes: null } })), { text: 'Update available: 0.2.2', attention: true });
    assert.deepEqual(settingsCaption(s('ready', { update: { id: '0.2.2', version: '0.2.2', notes: null } })), { text: 'Restart to update', attention: true });
    assert.deepEqual(settingsCaption(s('downloading')), { text: 'Downloading update…', attention: false });
  });
  it('otherwise names what is inside, without nagging', () => {
    for (const phase of ['idle', 'checking', 'upToDate', 'failed', 'offline', 'disabled'] as const) {
      assert.deepEqual(settingsCaption(s(phase)), { text: 'Updates, this computer', attention: false });
    }
  });
});
