/**
 * Starts the account system in the running app and holds the services the
 * screens use. Shared by mobile and desktop; each app calls `startAccounts()`
 * once at launch (mobile: `AccountRuntime` in `_layout.tsx`).
 *
 * Sign-up, sign-in, verification, recovery, the private profile and the
 * profile picture start here. Cross-device sync is started here too
 * (`startSync`, syncRuntime.ts) but does nothing until the signed-in user
 * turns it on: it is opt-in per account and per device, and the identity
 * vaults decide whose data the stores hold (coordinator.ts). See
 * docs/account-system/SYNC.md.
 */
import { create } from 'zustand';

import { accountsAvailable, getAccessToken, getSupabase } from '@/services/supabase/client';

import { confirmPassword, onIdentity, signOut, start, useAccount } from './auth.ts';
import { AuthFailure, classify, supabaseAuthBackend } from './authBackend.ts';
import { accountConfig } from './config.ts';
import { deleteMyAccount, supabaseDeletionBackend, type DeletionResult, type DeletionStep } from './deleteAccount.ts';
import { emailRedirectUrl } from './emailRedirect';
import { forgetAccountOnDevice, startSync } from './syncRuntime';
import { shouldLoadProfile } from './ui/avatarModel';
import { AVATAR_URL_TTL_SECONDS, supabaseProfiles, type AvatarUpload, type Profile, type ProfileService } from './profile.ts';

let profiles: ProfileService | null = null;
let started = false;

/** The profile service, or null when accounts are unavailable in this build. */
export function profileService(): ProfileService | null {
  if (profiles) return profiles;
  if (!getSupabase()) return null;
  profiles = supabaseProfiles({
    url: accountConfig.url,
    apiKey: accountConfig.publishableKey,
    accessToken: getAccessToken,
    userId: () => useAccount.getState().session?.userId ?? null,
  });
  return profiles;
}

/**
 * Deletes the signed-in account (D12): password check, stored files, the
 * account itself, then everything this device keeps for it, then the session.
 * See deleteAccount.ts for the order and what happens when a step fails.
 */
export async function deleteAccountNow(password: string, onStep?: (step: DeletionStep) => void): Promise<DeletionResult> {
  if (!getSupabase()) return { ok: false, step: 'verify', message: 'Accounts are unavailable in this build.' };
  const userId = useAccount.getState().session?.userId ?? '';
  const server = supabaseDeletionBackend({
    url: accountConfig.url,
    apiKey: accountConfig.publishableKey,
    accessToken: getAccessToken,
    userId: () => useAccount.getState().session?.userId ?? null,
  });
  return deleteMyAccount({
    async verifyPassword(p) {
      const r = await confirmPassword(p);
      return r.ok ? { ok: true } : { ok: false, message: r.message };
    },
    ...server,
    forgetOnDevice: forgetAccountOnDevice,
    async signOut() { await signOut(); },
  }, { userId, password, onStep });
}

/** Launches the account system. Safe to call more than once. */
export async function startAccounts(): Promise<void> {
  if (started) return;
  started = true;
  const supabase = getSupabase();
  const { reason } = accountsAvailable();

  // A signed-in identity changing means the profile on screen belongs to
  // someone else (or nobody): drop it before anything can show it.
  onIdentity(() => { useAccountProfile.getState().clear(); });

  await start({
    backend: supabase
      ? supabaseAuthBackend(supabase as unknown as Parameters<typeof supabaseAuthBackend>[0], { emailRedirectTo: emailRedirectUrl() })
      : null,
    unavailableReason: reason,
  });
  // After the session is restored, so the first identity it applies is the real one.
  await startSync().catch((e) => console.error('[account-sync] sync could not start', e));
}

/**
 * Fetches the signed-in user's profile once per identity, from wherever an
 * avatar first needs it (the Profile tab icon, at launch). Reads the stores'
 * current state, not a render's snapshot, so two avatars mounting in the same
 * frame still start one request. A failed load is not retried here; the
 * account screen offers "Try again".
 */
export function ensureAccountProfile(): void {
  const account = useAccount.getState();
  const profile = useAccountProfile.getState();
  if (!shouldLoadProfile({ active: account.isActive(), userId: account.session?.userId ?? null, owner: profile.owner })) return;
  void profile.load();
}

/* ------------------------------------------------------------------ */
/* The signed-in user's profile, in memory only                        */
/* ------------------------------------------------------------------ */

/**
 * Deliberately not persisted: a profile is private and belongs to whoever is
 * signed in, so it is fetched when needed and forgotten on any identity change.
 */
export interface AccountProfileState {
  profile: Profile | null;
  /** Short-lived signed URL for the picture, or null. */
  avatarUrl: string | null;
  /**
   * Epoch ms after which `avatarUrl` should be replaced (a little before the
   * signature really expires). The bucket is private, so an expired URL is a
   * blank picture, not a stale one: screens call `freshenAvatarUrl()` when
   * they appear and when the image fails to load.
   */
  avatarUrlExpiresAt: number | null;
  loading: boolean;
  /** An action on the profile is in flight. */
  saving: boolean;
  error: string | null;
  /** The user id the profile belongs to, so a slow answer for someone else is ignored. */
  owner: string | null;

  load(): Promise<void>;
  rename(username: string): Promise<{ ok: true } | { ok: false; message: string }>;
  setAvatar(upload: AvatarUpload): Promise<{ ok: true } | { ok: false; message: string }>;
  removeAvatar(): Promise<{ ok: true } | { ok: false; message: string }>;
  /** Signs the picture again if the URL is missing or about to expire, or always with `force`. */
  freshenAvatarUrl(force?: boolean): Promise<void>;
  clear(): void;
}

const messageOf = (e: unknown) => (e instanceof AuthFailure ? e : classify(e)).message;

export const useAccountProfile = create<AccountProfileState>()((set, get) => {
  /** Runs `fn` only if the same account is still signed in when it finishes. */
  const forCurrent = async <T>(fn: (service: ProfileService) => Promise<T>): Promise<T> => {
    const service = profileService();
    if (!service) throw new AuthFailure('unavailable', useAccount.getState().unavailableReason ?? 'Accounts are unavailable in this build.');
    return fn(service);
  };

  /** Refresh this long before the signature expires, so a screen never shows a URL in its last minutes. */
  const MARGIN_MS = 5 * 60 * 1000;

  const signedUrl = async (path: string | null): Promise<{ avatarUrl: string | null; avatarUrlExpiresAt: number | null }> => {
    if (!path) return { avatarUrl: null, avatarUrlExpiresAt: null };
    const signedAt = Date.now();
    try {
      const avatarUrl = await profileService()?.avatarUrl(path, AVATAR_URL_TTL_SECONDS) ?? null;
      return { avatarUrl, avatarUrlExpiresAt: avatarUrl ? signedAt + AVATAR_URL_TTL_SECONDS * 1000 - MARGIN_MS : null };
    } catch (e) {
      console.warn('[account] could not sign the profile picture URL', e instanceof Error ? e.message : e);
      return { avatarUrl: null, avatarUrlExpiresAt: null };
    }
  };

  let freshening: Promise<void> | null = null;
  /**
   * A forced refresh (the image failed to load) happens at most once a
   * minute: if the object itself is unreadable, a new signature will not fix
   * it, and retrying on every failed render would loop.
   */
  let lastForcedAt = 0;
  const FORCE_INTERVAL_MS = 60 * 1000;

  const still = (owner: string | null) => owner !== null && useAccount.getState().session?.userId === owner;

  return {
    profile: null,
    avatarUrl: null,
    avatarUrlExpiresAt: null,
    loading: false,
    saving: false,
    error: null,
    owner: null,

    async load() {
      const owner = useAccount.getState().session?.userId ?? null;
      if (!owner) return;
      set({ loading: true, error: null, owner });
      try {
        const profile = await forCurrent((s) => s.read());
        const url = await signedUrl(profile?.avatarPath ?? null);
        if (!still(owner)) return;
        set({ profile, ...url, loading: false });
      } catch (e) {
        if (!still(owner)) return;
        set({ loading: false, error: messageOf(e) });
      }
    },

    async rename(username) {
      const owner = get().owner;
      set({ saving: true, error: null });
      try {
        const profile = await forCurrent((s) => s.rename(username));
        if (still(owner)) set({ profile, saving: false });
        return { ok: true };
      } catch (e) {
        const message = messageOf(e);
        set({ saving: false });
        return { ok: false, message };
      }
    },

    async setAvatar(upload) {
      const owner = get().owner;
      set({ saving: true, error: null });
      try {
        const profile = await forCurrent((s) => s.setAvatar(upload));
        const url = await signedUrl(profile.avatarPath);
        if (still(owner)) set({ profile, ...url, saving: false });
        return { ok: true };
      } catch (e) {
        set({ saving: false });
        return { ok: false, message: messageOf(e) };
      }
    },

    async removeAvatar() {
      const owner = get().owner;
      set({ saving: true, error: null });
      try {
        const profile = await forCurrent((s) => s.removeAvatar());
        if (still(owner)) set({ profile, avatarUrl: null, avatarUrlExpiresAt: null, saving: false });
        return { ok: true };
      } catch (e) {
        set({ saving: false });
        return { ok: false, message: messageOf(e) };
      }
    },

    async freshenAvatarUrl(force = false) {
      const { profile, avatarUrl, avatarUrlExpiresAt, owner } = get();
      const path = profile?.avatarPath ?? null;
      if (!path || !still(owner)) return;
      if (!force && avatarUrl && avatarUrlExpiresAt !== null && Date.now() < avatarUrlExpiresAt) return;
      if (force) {
        if (Date.now() - lastForcedAt < FORCE_INTERVAL_MS) return;
        lastForcedAt = Date.now();
      }
      // One request at a time: an image's onError and a screen's focus can race.
      if (freshening) return freshening;
      freshening = (async () => {
        const url = await signedUrl(path);
        // Only if the same picture of the same account is still current.
        if (still(owner) && get().profile?.avatarPath === path) set(url);
      })().finally(() => { freshening = null; });
      return freshening;
    },

    clear() {
      set({ profile: null, avatarUrl: null, avatarUrlExpiresAt: null, loading: false, saving: false, error: null, owner: null });
    },
  };
});
