/**
 * Where the Supabase session is kept on the desktop app and the web preview.
 *
 * The desktop app runs in its own WebView2 profile inside the application's
 * data folder, so `localStorage` is private to the installation and not
 * readable by a browser or another app. There is no OS keychain plugin in the
 * Tauri shell yet, so this is a documented limitation rather than a choice —
 * see docs/account-system/DECISIONS.md → D3. Chunking is unnecessary here.
 */
import type { SessionStore } from './chunkedStore.ts';

export type { SessionStore } from './chunkedStore.ts';

function store(): Storage | null {
  try {
    const s = globalThis.localStorage;
    // Private-mode browsers expose the object but throw on use.
    const probe = '__shinobi_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

const browser = store();

export const sessionStorageAvailable = browser != null;

export const sessionStorageUnavailableReason = browser
  ? null
  : 'This window cannot store a sign-in (browser storage is blocked), so accounts are unavailable here. Everything else works as a guest.';

export const sessionStore: SessionStore = {
  async getItem(key) {
    try { return browser?.getItem(key) ?? null; } catch { return null; }
  },
  async setItem(key, value) {
    try { browser?.setItem(key, value); } catch (e) { console.warn('[account] could not store the session', e); }
  },
  async removeItem(key) {
    try { browser?.removeItem(key); } catch { /* ignore */ }
  },
};
