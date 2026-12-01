/**
 * Reading the link in a Supabase email when it brings someone back to SHINOBI.
 *
 * How a confirmation link travels (built-in email service, default template):
 *
 *   1. Sign-up / resend / recovery / email change are sent with
 *      `emailRedirectTo = Linking.createURL('auth/callback')` — on a build
 *      with the native scheme that is `shinobi://auth/callback`, in Expo Go
 *      `exp://<host>/--/auth/callback`. supabase-js (PKCE flow) adds
 *      `?sb_flow_id=<id>` and keeps the matching secret code verifier in the
 *      phone's secure storage.
 *   2. The email's link points at Supabase (`…/auth/v1/verify?token=…`).
 *      Supabase checks the token, marks the address confirmed, and redirects to
 *      the callback with `?code=<one-time code>&sb_flow_id=<id>` — or, when the
 *      link is expired / already used / invalid, with
 *      `error=…&error_code=otp_expired&error_description=…` (query or fragment).
 *   3. Android hands the `shinobi://` URL to the app (MainActivity's intent
 *      filter, singleTask), whether it was closed or running; Expo Router
 *      opens the `/auth/callback` route.
 *   4. The app exchanges the code — together with the verifier only this
 *      device holds — for a session at Supabase (`exchangeCodeForSession`).
 *      Only that server answer signs anyone in.
 *
 * A link carrying tokens in the fragment (`#access_token=…`, the implicit
 * flow) is refused: anyone can craft such a link with their own tokens and
 * sign a victim into the wrong account. Only a code that this device's
 * verifier can redeem is accepted.
 *
 * Pure: no React Native imports, so it runs under Node in tests.
 */

/** The path the email links come back to (Expo Router route `src/app/auth/callback.tsx`). */
export const CALLBACK_PATH = 'auth/callback';

export type EmailLink =
  /** A one-time code from Supabase's redirect, to exchange for a session. */
  | { kind: 'code'; code: string; flowId: string | null }
  /** Supabase refused the link before redirecting (expired, used, invalid). */
  | { kind: 'error'; errorCode: string | null; description: string | null }
  /** An implicit-flow link with tokens in it. Never used to sign in. */
  | { kind: 'tokens' }
  /** Nothing usable. */
  | { kind: 'none' };

/** Splits `a=1&b=2` into a map; tolerant of `+`, bad escapes and repeats (first wins). */
export function parseParams(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of raw.replace(/^[?#]/, '').split('&')) {
    if (!part) continue;
    const eq = part.indexOf('=');
    const rawKey = eq === -1 ? part : part.slice(0, eq);
    const rawValue = eq === -1 ? '' : part.slice(eq + 1);
    const decode = (s: string) => { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch { return s; } };
    const key = decode(rawKey);
    if (key && !(key in out)) out[key] = decode(rawValue);
  }
  return out;
}

/** The query and the fragment of a URL, without relying on a global URL class. */
export function splitUrl(url: string): { path: string; query: Record<string, string>; fragment: Record<string, string> } {
  const hash = url.indexOf('#');
  const beforeHash = hash === -1 ? url : url.slice(0, hash);
  const fragment = hash === -1 ? '' : url.slice(hash + 1);
  const q = beforeHash.indexOf('?');
  return {
    path: q === -1 ? beforeHash : beforeHash.slice(0, q),
    query: parseParams(q === -1 ? '' : beforeHash.slice(q + 1)),
    fragment: parseParams(fragment),
  };
}

/** Whether a URL is an email link coming back to SHINOBI (any scheme: shinobi://, exp://…/--/). */
export function isCallbackUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const { path } = splitUrl(url);
  return /(^|[/:])auth\/callback\/?$/.test(path);
}

const CODE_RE = /^[A-Za-z0-9._-]{8,512}$/;
const FLOW_RE = /^[A-Za-z0-9_-]{8,64}$/;

/**
 * What the link carries. `query` are the route's search parameters (what
 * Expo Router hands the screen); `fragment` is the part after `#`, which only
 * the raw URL has. An error anywhere wins over a code, and tokens are never
 * read — only noticed, so the screen can explain.
 */
export function readEmailLink(query: Record<string, string | string[] | undefined>, fragment: Record<string, string> = {}): EmailLink {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
  const q: Record<string, string> = {};
  for (const [k, v] of Object.entries(query)) q[k] = one(v);

  const errorCode = q.error_code || fragment.error_code || '';
  const error = q.error || fragment.error || '';
  const description = q.error_description || fragment.error_description || '';
  if (error || errorCode || description) {
    return { kind: 'error', errorCode: errorCode || error || null, description: description || null };
  }
  if (fragment.access_token || fragment.refresh_token || q.access_token || q.refresh_token) return { kind: 'tokens' };
  const code = q.code ?? '';
  if (CODE_RE.test(code)) {
    const flow = q.sb_flow_id ?? '';
    return { kind: 'code', code, flowId: FLOW_RE.test(flow) ? flow : null };
  }
  return { kind: 'none' };
}

/** Convenience for a whole URL (tests, the desktop, a listener). */
export function readEmailLinkUrl(url: string): EmailLink {
  if (!isCallbackUrl(url)) return { kind: 'none' };
  const { query, fragment } = splitUrl(url);
  return readEmailLink(query, fragment);
}
