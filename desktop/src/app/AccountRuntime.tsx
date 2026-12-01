import { useEffect } from 'react';

import { setForeground } from '@/features/account/auth';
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
    void startAccounts().then(() => {
      if (!live) return;
      setForeground(visible());
      setSyncForeground(visible());
      ensureAccountProfile();
    });
    const onVisibility = () => { setForeground(visible()); setSyncForeground(visible()); };
    const onOnline = () => syncOnReconnect();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    return () => {
      live = false;
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
    };
  }, []);
  return null;
}
