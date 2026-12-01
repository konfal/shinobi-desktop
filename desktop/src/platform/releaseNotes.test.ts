import assert from 'node:assert/strict';
import { test } from 'node:test';

import { summarizeNotes as appSummary } from './releaseNotes.ts';
import { summarizeNotes as scriptSummary } from '../../scripts/updater-release.ts';

test('the app and the release script summarize notes the same way', () => {
  for (const md of ['# Title\n- **One**\n- [Two](https://x)', '', 'plain', `${'x'.repeat(800)}`]) {
    assert.equal(appSummary(md), scriptSummary(md));
  }
});
