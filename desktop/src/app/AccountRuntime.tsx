import { useEffect } from 'react';
import { getCurrent, onOpenUrl } from '@tauri-apps/plugin-deep-link';
import { readEmailLinkUrl } from '@/features/account/emailLink';
import { navigate } from '../router/router';
import { inTauri } from '../platform/window';

// Share startup across StrictMode mounts so a cold-start link waits for secure storage.
let startup: Promise<void> | undefined;

import { completeEmailLink, setForeground } from '@/features/account/auth';
import { ensureAccountProfile, startAccounts } from '@/features/account/runtime';
import { setSyncForeground, syncOnReconnect } from '@/features/account/syncRuntime';

/**
 * The desktop counterpart of mobile's AccountRuntime (features/account/
 * AccountRuntime.tsx), mounted once in App. It starts the shared account
 * system — the same session store, Supabase client, sync coordinator and
 * engines as the phone — and keeps token refresh and sync in step with the
 * window:
 *
 * - shown (visible)  → refresh tokens, sync now ("resume"), pull every 5 min;
 * - hidden/minimised → stop refreshing and stop the timers, like a phone app
 *   in the background;
 * - back online      → one round straight away (phones notice a returning
 *   connection through the retry backoff; a window gets an event).
 *
 * Renders nothing and blocks nothing: the app works the moment it opens, signed
 * in or not, online or not. The Journal's files are already open
 * (platform/journalDb.ts runs before the first render), so the coordinator can
 * switch the Journal to the signed-in account's file when sync is on.
 */
export function AccountRuntime() {
  useEffect(() => {
    const visible = () => document.visibilityState !== 'hidden';
    let live = true;
    let unsubscribe: (() => void) | undefined;
    const receive = async (urls: string[]) => {
      const url = urls.find(value => /^shinobi:\/\/\/?auth\/callback\/?[?#]/.test(value));
      if (!live || !url) return;
      const link = readEmailLinkUrl(url);
      if (link.kind === 'none' || link.kind === 'tokens') return;
      const result = await completeEmailLink(link);
      if (!live) return;
      const name = !result.ok ? 'account-verify'
        : result.purpose === 'recovery' ? 'account-reset'
        : result.purpose === 'email_change' ? 'account-settings' : 'account';
      navigate({ name }, { replace: true });
    };
    startup ??= startAccounts();
    void startup.then(async () => {
      if (!live) return;
      setForeground(visible());
      setSyncForeground(visible());
      ensureAccountProfile();
      if (!inTauri()) return;
      const stop = await onOpenUrl(urls => { void receive(urls); });
      if (!live) { stop(); return; }
      unsubscribe = stop;
      await receive(await getCurrent() ?? []);
    }).catch(() => console.warn('[account] Could not initialise account or email link handling.'));
    const onVisibility = () => { setForeground(visible()); setSyncForeground(visible()); };
    const onOnline = () => syncOnReconnect();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    return () => {
      live = false;
      unsubscribe?.();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
    };
  }, []);
  return null;
}
