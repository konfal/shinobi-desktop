/**
 * The one Supabase client in SHINOBI.
 *
 * Created lazily and exactly once. Returns `null` when the build has no
 * project configured or cannot store a session securely, so every caller has
 * to deal with "accounts are unavailable" rather than crashing — guests must
 * keep full access to the app (see docs/account-system/README.md).
 *
 * Deliberately *not* done here:
 * - no automatic URL-session detection: email links are finished by the
 *   `auth/callback` route, which exchanges their one-time code (PKCE);
 * - no refresh timer started at import time — the app starts and stops it
 *   with the foreground state (see features/account/auth.ts).
 *
 * The existing fetch-based callers (services/content/sync.ts and the Journal
 * remote) stay as they are; they take the access token from here.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { accountConfig, unconfiguredReason } from '@/features/account/config';

import { sessionStorageAvailable, sessionStorageUnavailableReason, sessionStore } from './sessionStorage';

/** Item key under which the session is stored (chunked on mobile). */
export const SESSION_KEY = 'shinobi-auth-session';

let client: SupabaseClient | null = null;
let created = false;

/**
 * The client, or `null` when accounts cannot work in this build. Safe to call
 * from anywhere; the client is built on the first call only.
 */
export function getSupabase(): SupabaseClient | null {
  if (created) return client;
  created = true;
  if (!accountConfig.configured || !sessionStorageAvailable) return null;
  // The publishable key goes to supabase-js as-is; the library decides the
  // headers of its own requests and recognises `sb_publishable_…` keys
  // (2.120 checks the prefix). Our own fetch calls never send the key as a
  // Bearer token — see DECISIONS.md → D17.
  client = createClient(accountConfig.url, accountConfig.publishableKey, {
    auth: {
      storage: sessionStore,
      storageKey: SESSION_KEY,
      persistSession: true,
      autoRefreshToken: true,
      // Email links come back through the app's own `auth/callback` route,
      // which redeems the one-time code explicitly (features/account/emailLink.ts);
      // nothing is read out of URLs automatically.
      detectSessionInUrl: false,
      // PKCE: a link's code is worthless without the verifier kept in this
      // device's secure storage, so an intercepted or forged link cannot sign
      // anyone in. (The implicit flow put tokens in the link itself.)
      flowType: 'pkce',
    },
    global: {
      headers: { 'x-shinobi-client': 'account' },
    },
  });
  return client;
}

/** Whether sign-in can be offered at all, and why not when it cannot. */
export function accountsAvailable(): { available: boolean; reason: string | null } {
  if (!accountConfig.configured) return { available: false, reason: unconfiguredReason() };
  if (!sessionStorageAvailable) return { available: false, reason: sessionStorageUnavailableReason };
  return { available: true, reason: null };
}

/**
 * The current access token, or null when nobody is signed in. Used by the
 * existing fetch-based Supabase callers so there is still only one session.
 */
export async function getAccessToken(): Promise<string | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    console.warn('[account] could not read the current session', error.message);
    return null;
  }
  return data.session?.access_token ?? null;
}

/** Exported for tests only: forget the memoised client. */
export function __resetSupabaseForTests() {
  client = null;
  created = false;
}
