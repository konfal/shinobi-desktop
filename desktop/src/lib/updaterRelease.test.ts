/**
 * Desktop release tooling (scripts/updater-release.ts): the public key check,
 * the release configuration, latest.json and version bumps. The key below is
 * synthetic — the right shape, belonging to no one.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  buildManifest, checkPublishedManifest, compareVersions, githubAssetUrl, githubEndpoint, releaseConfig, setCargoVersion, summarizeNotes, validatePubkey,
} from '../../scripts/updater-release.ts';

const keyLine = Buffer.alloc(42, 7).toString('base64');
const PUBKEY = Buffer.from(`untrusted comment: minisign public key: 0123456789ABCDEF\n${keyLine}\n`).toString('base64');
const PRIVATE = Buffer.from('untrusted comment: rsign encrypted secret key\nRWRTY0Iy...\n').toString('base64');

describe('updater release tooling', () => {
  it('accepts a minisign public key and refuses everything else', () => {
    assert.equal(validatePubkey(` ${PUBKEY}\n`), PUBKEY);
    assert.throws(() => validatePubkey(undefined), /not set/);
    assert.throws(() => validatePubkey('hello'), /not a minisign public key/);
    assert.throws(() => validatePubkey(PRIVATE), /PRIVATE key/);
  });

  it('release config: signed artifacts, HTTPS endpoint, passive Windows install, signature never relaxed', () => {
    const c = releaseConfig({ pubkey: PUBKEY, endpoints: [githubEndpoint('konfal/shinobi-desktop')] });
    assert.equal(c.bundle.createUpdaterArtifacts, true);
    assert.deepEqual(c.plugins.updater.endpoints, ['https://github.com/konfal/shinobi-desktop/releases/latest/download/latest.json']);
    assert.equal(c.plugins.updater.windows.installMode, 'passive');
    assert.equal(JSON.stringify(c).includes('dangerous'), false);
    assert.throws(() => releaseConfig({ pubkey: PUBKEY, endpoints: ['http://example.com/latest.json'] }), /HTTPS/);
    assert.throws(() => releaseConfig({ pubkey: PUBKEY, endpoints: [] }), /endpoint/);
  });

  it('builds latest.json in the Tauri format', () => {
    const m = buildManifest({
      version: '0.2.0', notes: 'Faster search.', pubDate: '2026-12-01T10:00:00Z',
      platforms: [{ key: 'windows-x86_64', url: githubAssetUrl('konfal/shinobi-desktop', 'v0.2.0', 'SHINOBI_0.2.0_x64-setup.exe'), signature: 'dW50cnVzdGVk\n' }],
    });
    assert.deepEqual(m, {
      version: '0.2.0', notes: 'Faster search.', pub_date: '2026-12-01T10:00:00.000Z',
      platforms: { 'windows-x86_64': { signature: 'dW50cnVzdGVk', url: 'https://github.com/konfal/shinobi-desktop/releases/download/v0.2.0/SHINOBI_0.2.0_x64-setup.exe' } },
    });
  });

  it('refuses an unsigned or malformed release', () => {
    const base = { version: '0.2.0', notes: null, pubDate: '2026-12-01T10:00:00Z' };
    assert.throws(() => buildManifest({ ...base, platforms: [{ key: 'windows-x86_64', url: 'https://x/y.exe', signature: ' ' }] }), /signature/i);
    assert.throws(() => buildManifest({ ...base, platforms: [{ key: 'windows-x86_64', url: 'http://x/y.exe', signature: 's' }] }), /HTTPS/);
    assert.throws(() => buildManifest({ ...base, version: 'v0.2', platforms: [{ key: 'windows-x86_64', url: 'https://x/y.exe', signature: 's' }] }), /semantic/);
    assert.throws(() => buildManifest({ ...base, platforms: [{ key: 'windows', url: 'https://x/y.exe', signature: 's' }] }), /platform key/);
  });

  it('summarizes Markdown notes for the prompt', () => {
    assert.equal(summarizeNotes('# SHINOBI 0.2.0\n\n- **Faster** search\n- New [Atlas](https://x) layer\n'), '• Faster search\n• New Atlas layer');
    assert.equal(summarizeNotes(''), null);
    assert.equal(summarizeNotes('a'.repeat(700), 100)?.length, 100);
  });

  it('bumps only the package version in Cargo.toml', () => {
    const toml = '[package]\nname = "shinobi-desktop"\nversion = "0.1.0"\n\n[dependencies]\nserde = { version = "1" }\n';
    assert.equal(setCargoVersion(toml, '0.2.0'), '[package]\nname = "shinobi-desktop"\nversion = "0.2.0"\n\n[dependencies]\nserde = { version = "1" }\n');
    assert.throws(() => setCargoVersion(toml, 'banana'), /semantic/);
  });

  it('only accepts real repository names', () => {
    assert.throws(() => githubEndpoint('not a repo'), /GitHub repository/);
  });

  it('compares versions the way the updater does', () => {
    assert.equal(compareVersions('0.2.0', '0.1.9'), 1);
    assert.equal(compareVersions('0.1.0', '0.1.0'), 0);
    assert.equal(compareVersions('0.10.0', '0.9.0'), 1);
    assert.equal(compareVersions('1.0.0-beta.1', '1.0.0'), -1);
  });

  it('accepts a published manifest that offers a newer signed Windows installer', () => {
    const m = { version: '0.2.0', pub_date: '2026-12-01T00:00:00Z', notes: '', platforms: { 'windows-x86_64': { signature: 'c2ln', url: 'https://github.com/o/r/releases/download/v0.2.0/SHINOBI_0.2.0_x64-setup.exe' } } };
    assert.deepEqual(checkPublishedManifest(m, { installed: '0.1.0' }), []);
  });

  it('explains why an installed copy would not be offered a published manifest', () => {
    const base = { version: '0.2.0', pub_date: '2026-12-01T00:00:00Z', platforms: { 'windows-x86_64': { signature: 'c2ln', url: 'https://x/SHINOBI_0.2.0_x64-setup.exe' } } };
    assert.match(checkPublishedManifest(base, { installed: '0.2.0' }).join(' '), /not newer/);
    assert.match(checkPublishedManifest({ ...base, platforms: {} }, {}).join(' '), /windows-x86_64/);
    assert.match(checkPublishedManifest({ ...base, platforms: { 'windows-x86_64': { signature: '', url: 'https://x/a.exe' } } }, {}).join(' '), /signature/);
    assert.match(checkPublishedManifest({ ...base, platforms: { 'windows-x86_64': { signature: 'c2ln', url: 'http://x/a.exe' } } }, {}).join(' '), /HTTPS/);
    assert.match(checkPublishedManifest({ ...base, platforms: { 'windows-x86_64': { signature: 'c2ln', url: 'https://x/SHINOBI_0.1.9_x64-setup.exe' } } }, {}).join(' '), /0.2.0/);
    assert.match(checkPublishedManifest(null, {}).join(' '), /not a manifest/);
  });
});
