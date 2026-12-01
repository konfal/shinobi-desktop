/**
 * Desktop updates through Tauri's official updater plugin.
 *
 * The plugin downloads the installer named in latest.json from the release
 * endpoint built into this app, verifies its minisign signature against the
 * app's built-in public key, and only then installs it. Signature checking
 * happens in the Rust plugin and cannot be switched off from here. On Windows
 * the NSIS installer runs in passive mode (a progress bar, no questions),
 * closes SHINOBI, and reopens it.
 *
 * A build made without the release configuration (`npm run app:build`,
 * `npm run app`) has no endpoints: the first check reports that, and the
 * update system turns itself off quietly.
 */
import type { CheckResult, UpdateAdapter, UpdatePolicy } from '@/features/updates/updateController';

import { summarizeNotes } from './releaseNotes';
import { inTauri } from './window';

type PluginUpdate = import('@tauri-apps/plugin-updater').Update;

export const DESKTOP_UPDATE_POLICY: UpdatePolicy = {
  // A desktop update is a download of tens of megabytes: the user chooses when.
  autoDownload: false,
  minCheckIntervalMs: 6 * 60 * 60 * 1000,
};

export function tauriUpdaterAdapter(): UpdateAdapter {
  let pending: PluginUpdate | null = null;

  const release = async () => {
    const old = pending;
    pending = null;
    try { await old?.close(); } catch { /* the handle is gone already */ }
  };

  return {
    disabledReason: () => (inTauri() ? null : 'Updates are installed by the desktop app, not in a browser.'),

    async check(): Promise<CheckResult> {
      const { check } = await import('@tauri-apps/plugin-updater');
      let update: PluginUpdate | null;
      try {
        update = await check({ timeout: 30_000 });
      } catch (e) {
        const text = e instanceof Error ? e.message : String(e);
        // No endpoints in this build: not an error, just not a release build.
        if (/does not have any endpoints/i.test(text)) return { kind: 'unconfigured', reason: 'This build was made without automatic updates (a local build).' };
        throw e;
      }
      await release();
      if (!update) return { kind: 'none' };
      pending = update;
      return { kind: 'available', update: { id: update.version, version: update.version, notes: summarizeNotes(update.body ?? null) } };
    },

    async download(onProgress) {
      if (!pending) return false;
      let total = 0;
      let received = 0;
      await pending.download((event) => {
        if (event.event === 'Started') { total = event.data.contentLength ?? 0; onProgress(total ? 0 : null); }
        else if (event.event === 'Progress') { received += event.data.chunkLength; onProgress(total ? received / total : null); }
        else onProgress(1);
      });
      return true;
    },

    async apply() {
      if (!pending) throw new Error('No downloaded update to install.');
      // Windows: the installer takes over and SHINOBI exits here.
      await pending.install();
      const { relaunch } = await import('@tauri-apps/plugin-process');
      await relaunch();
    },
  };
}
