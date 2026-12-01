/**
 * Public configuration for the account system.
 *
 * Only `EXPO_PUBLIC_*` values are read, and each one is written out in full
 * (`process.env.EXPO_PUBLIC_SUPABASE_URL`, never `process.env[name]`): Expo
 * inlines those expressions at build time, and the desktop build replaces
 * exactly these strings (see desktop/vite.config.ts → PUBLIC_ENV).
 *
 * The key is the project's **publishable** key (`sb_publishable_…`). It is a
 * public identifier, not a credential: every rule that protects user data
 * lives in the database (migration 0007). It goes in the `apikey` header
 * only — it is not a JWT and is never sent as `Authorization: Bearer`
 * (DECISIONS.md → D17). A *secret* key (`sb_secret_…`) bundled into the app
 * would hand anyone full access to the project, so one is refused outright.
 */

const url = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
const publishableKey = (process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim();

export interface AccountConfig {
  /** Project URL without a trailing slash, or '' when not configured. */
  url: string;
  /** The publishable key, sent in the `apikey` header. */
  publishableKey: string;
  /** Whether accounts can work at all in this build. */
  configured: boolean;
}

/** A server-only key must never ship in an app. */
export const isSecretKey = (key: string) => key.startsWith('sb_secret_');

export function readConfig(rawUrl: string, rawKey: string): AccountConfig {
  const u = rawUrl.trim().replace(/\/+$/, '');
  const k = rawKey.trim();
  return { url: u, publishableKey: k, configured: u.startsWith('https://') && k.length > 0 && !isSecretKey(k) };
}

export const accountConfig: AccountConfig = readConfig(url, publishableKey);

/** Why accounts are unavailable, for the UI to explain instead of failing silently. */
export function unconfiguredReason(c: AccountConfig = accountConfig): string | null {
  if (c.configured) return null;
  if (isSecretKey(c.publishableKey)) {
    return 'This build was given a secret Supabase key, which must never be inside an app, so accounts are switched off. Use the publishable key.';
  }
  if (!c.url && !c.publishableKey) return 'This build has no Supabase project configured, so accounts are unavailable. Everything else works as a guest.';
  if (!c.url.startsWith('https://')) return 'The configured Supabase URL is not an https:// address, so accounts are unavailable.';
  return 'This build is missing its Supabase publishable key, so accounts are unavailable. Everything else works as a guest.';
}
