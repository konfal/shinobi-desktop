/**
 * What the account system needs from an authentication service, and the
 * Supabase implementation of it.
 *
 * The store (auth.ts) talks only to this interface, so the whole sign-up /
 * sign-in / verification / recovery flow runs under Node in tests against a
 * fake backend, with the same state transitions as on a phone. The interface
 * is deliberately small: six-digit email codes, no redirect flows (D2).
 */

/** The parts of a Supabase session the app actually uses. */
export interface AuthSession {
  userId: string;
  email: string | null;
  /** Set once the address has been confirmed. */
  emailConfirmed: boolean;
  accessToken: string;
  /** Seconds since the epoch, when known. */
  expiresAt: number | null;
}

export type AuthEvent =
  | 'INITIAL_SESSION'
  | 'SIGNED_IN'
  | 'SIGNED_OUT'
  | 'TOKEN_REFRESHED'
  | 'USER_UPDATED'
  | 'PASSWORD_RECOVERY';

/** A failure from the service, already classified. */
export class AuthFailure extends Error {
  readonly code: AuthFailureCode;
  /** The original error, for a console warning — never shown to the user. */
  readonly reason: unknown;

  // Written out rather than as constructor parameter properties: the test
  // runner strips types without transforming them (`node --experimental-strip-types`).
  constructor(code: AuthFailureCode, message: string, reason?: unknown) {
    super(message);
    this.name = 'AuthFailure';
    this.code = code;
    this.reason = reason;
  }
}

export type AuthFailureCode =
  | 'network'
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'email_taken'
  | 'username_taken'
  | 'username_invalid'
  | 'weak_password'
  | 'same_password'
  | 'invalid_code'
  | 'expired_code'
  | 'rate_limited'
  | 'session_expired'
  | 'unavailable'
  /** An email link that expired, was already used, or is not valid. */
  | 'link_expired'
  /** An email link this device cannot finish (opened elsewhere, reinstalled app, old link format). */
  | 'link_unusable'
  | 'unknown';

export type OtpPurpose = 'signup' | 'recovery' | 'email_change';

export interface AuthBackend {
  /** The stored session, restored from the device. */
  currentSession(): Promise<AuthSession | null>;
  /** One subscription for the whole app's lifetime. */
  onChange(listener: (event: AuthEvent, session: AuthSession | null) => void): () => void;

  signUp(input: { email: string; password: string; username: string }): Promise<{ session: AuthSession | null; needsVerification: boolean }>;
  signIn(input: { email: string; password: string }): Promise<AuthSession>;
  /** Confirms a six-digit code from an email (only when the email template contains one). */
  verifyCode(input: { email: string; code: string; purpose: OtpPurpose }): Promise<AuthSession | null>;
  /**
   * Finishes an email link: exchanges the one-time code Supabase put in the
   * redirect for a session, using the PKCE verifier only this device holds.
   * The session comes from Supabase's answer, never from the link itself.
   */
  completeEmailLink(input: { code: string; flowId: string | null }): Promise<{ session: AuthSession; recovery: boolean }>;
  resendCode(input: { email: string; purpose: Exclude<OtpPurpose, 'recovery'> }): Promise<void>;
  sendRecoveryCode(input: { email: string }): Promise<void>;
  /** Sets a new password for the signed-in user (after a code or a reauth). */
  setPassword(input: { password: string }): Promise<void>;
  /** Starts an email change; the new address receives a code. */
  requestEmailChange(input: { email: string }): Promise<void>;
  signOut(): Promise<void>;

  /** Token refresh follows the foreground state so a backgrounded app stops asking. */
  startAutoRefresh(): void;
  stopAutoRefresh(): void;
}

/* ------------------------------------------------------------------ */
/* Supabase implementation                                             */
/* ------------------------------------------------------------------ */

type SupabaseLike = {
  auth: {
    getSession(): Promise<{ data: { session: unknown }; error: unknown }>;
    onAuthStateChange(cb: (event: string, session: unknown) => void): { data: { subscription: { unsubscribe(): void } } };
    signUp(c: unknown): Promise<{ data: { session: unknown; user: unknown }; error: unknown }>;
    signInWithPassword(c: unknown): Promise<{ data: { session: unknown }; error: unknown }>;
    verifyOtp(c: unknown): Promise<{ data: { session: unknown }; error: unknown }>;
    exchangeCodeForSession(code: string, options?: { flowId?: string }): Promise<{ data: { session: unknown; redirectType?: string | null }; error: unknown }>;
    resend(c: unknown): Promise<{ error: unknown }>;
    resetPasswordForEmail(email: string, o?: unknown): Promise<{ error: unknown }>;
    updateUser(c: unknown, o?: unknown): Promise<{ error: unknown }>;
    signOut(o?: unknown): Promise<{ error: unknown }>;
    startAutoRefresh(): void | Promise<void>;
    stopAutoRefresh(): void | Promise<void>;
  };
};

interface RawSession {
  access_token?: unknown;
  expires_at?: unknown;
  user?: { id?: unknown; email?: unknown; email_confirmed_at?: unknown; confirmed_at?: unknown } | null;
}

export function toAuthSession(raw: unknown): AuthSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as RawSession;
  const user = s.user;
  const id = typeof user?.id === 'string' ? user.id : null;
  const token = typeof s.access_token === 'string' ? s.access_token : null;
  if (!id || !token) return null;
  return {
    userId: id,
    email: typeof user?.email === 'string' ? user.email : null,
    emailConfirmed: Boolean(user?.email_confirmed_at ?? user?.confirmed_at),
    accessToken: token,
    expiresAt: typeof s.expires_at === 'number' ? s.expires_at : null,
  };
}

const KNOWN_EVENTS: readonly string[] = ['INITIAL_SESSION', 'SIGNED_IN', 'SIGNED_OUT', 'TOKEN_REFRESHED', 'USER_UPDATED', 'PASSWORD_RECOVERY'];

/** Maps a Supabase auth error onto a code the UI can speak about. */
export function classify(error: unknown): AuthFailure {
  if (error instanceof AuthFailure) return error;
  const e = error as { message?: unknown; status?: unknown; code?: unknown } | null;
  const raw = typeof e?.message === 'string' ? e.message : String(error ?? 'unknown error');
  const text = raw.toLowerCase();
  const status = typeof e?.status === 'number' ? e.status : 0;
  const code = typeof e?.code === 'string' ? e.code : '';
  const of = (c: AuthFailureCode, m: string) => new AuthFailure(c, m, error);

  // Order matters. What the message *says* is examined before what the status
  // code implies, because the two disagree in cases that matter: a username
  // the signup trigger refuses arrives as a 500, which would otherwise read
  // as "the server is down" and send the user off to retry the same name for
  // ever instead of choosing another one.

  // --- the signup trigger (D4): the database refused the profile ---
  if (/profiles_username_key/.test(text) || (/duplicate key/.test(text) && /username|profiles/.test(text))) {
    return of('username_taken', 'That username is taken.');
  }
  if (/profiles_username_format|profiles_username_reserved|username_valid|username_reserved/.test(text)) {
    return of('username_invalid', 'That username is not allowed.');
  }

  // --- unmistakable messages ---
  if (code === 'email_not_confirmed' || /email not confirmed/.test(text)) {
    return of('email_not_confirmed', 'This address has not been verified yet.');
  }
  if (code === 'invalid_credentials' || /invalid login credentials|invalid credentials/.test(text)) {
    return of('invalid_credentials', 'That email and password do not match an account.');
  }
  if (code === 'user_already_exists' || /already registered|already been registered|user already exists|email address is already/.test(text)) {
    return of('email_taken', 'There is already an account with this email address.');
  }
  if (code === 'same_password' || /should be different from the old password/.test(text)) {
    return of('same_password', 'That is the password you already have. Choose a different one.');
  }
  if (code === 'weak_password' || /password should be|weak password|password is too short/.test(text)) {
    return of('weak_password', 'That password is too weak. Use at least 8 characters with a letter and a digit.');
  }
  // Supabase's built-in email service allows only a few emails per hour.
  if (code === 'over_email_send_rate_limit' || /email rate limit/.test(text)) {
    return of('rate_limited', 'Too many emails have been sent recently. Supabase’s built-in email service sends only a few per hour, so try again later.');
  }
  const wait = /only request this after (\d+) seconds?/.exec(text);
  if (wait) {
    const n = Number(wait[1]);
    return of('rate_limited', `Wait ${n} second${n === 1 ? '' : 's'} before asking for another email.`);
  }
  if (/rate limit|too many requests|security purposes/.test(text)) {
    return of('rate_limited', 'Too many attempts. Wait a minute and try again.');
  }

  // --- email links (PKCE) ---
  // The one-time code in the redirect was already redeemed or is too old.
  if (code === 'flow_state_not_found' || code === 'flow_state_expired' || /invalid flow state|flow state.*(expired|not found)/.test(text)) {
    return of('link_expired', 'This link has expired or has already been used.');
  }
  // This device does not hold the secret the code needs: the link was opened
  // on another device, or the app was reinstalled since the email was sent.
  // Supabase confirmed the address before redirecting, so signing in works.
  if (/code verifier|pkce/.test(text) || code === 'bad_code_verifier') {
    return of('link_unusable', 'This link could not sign you in on this device. If it was a confirmation email, your address is confirmed now: sign in with your password.');
  }

  // --- the project's own configuration refused the request ---
  // Seen live on 30 Nov 2026: `x_sb_error_code: email_provider_disabled` on
  // POST /auth/v1/signup. These are not the user's fault and retrying cannot
  // help, so they must never read as "something went wrong, try again".
  if (code === 'email_provider_disabled' || code === 'signup_disabled' || /signups not allowed|email signups are disabled|email logins are disabled/.test(text)) {
    return of('unavailable', 'New accounts cannot be created at the moment: email sign-up is switched off for this SHINOBI project.');
  }
  if (code === 'email_address_not_authorized' || /email address not authorized/.test(text)) {
    return of('unavailable', 'SHINOBI cannot send email to this address yet. Its email service is still limited to the project team.');
  }
  if (/error sending (confirmation|recovery|magic link|email change|invite)/.test(text)) {
    return of('unavailable', 'The email with your code could not be sent, so this step did not finish. Try again in a few minutes.');
  }

  // --- codes from emails ---
  // Supabase answers a mistyped code and an expired code identically: code
  // `otp_expired`, message "Token has expired or is invalid". The code alone
  // therefore says nothing about expiry, and must not be read first — doing
  // so told people who had only mistyped a digit that their code had expired
  // (Issue B). The store (auth.ts → submitCode) knows when the code was sent
  // and turns this into "expired" only when that is actually likely.
  // Narrow on purpose: "Invalid Refresh Token" is a session problem, not a code.
  const otpish = code === 'otp_expired' || /token has expired|\botp\b|one-time|email link|verification code/.test(text);
  if (otpish && (/invalid/.test(text) || (code === 'otp_expired' && !/expired/.test(text)))) {
    return of('invalid_code', 'That code is not right. Check that it is the code from the most recent email, or ask for a new one.');
  }
  if (otpish && (code === 'otp_expired' || /expired/.test(text))) {
    return of('expired_code', 'That code has expired. Ask for a new one.');
  }
  if (/invalid otp|otp.*invalid|invalid token/.test(text) || code === 'otp_disabled') {
    return of('invalid_code', 'That code is not right. Check the email and try again.');
  }

  // --- status-based fallbacks ---
  if (status === 429) return of('rate_limited', 'Too many attempts. Wait a minute and try again.');
  if (status === 0 && /network|fetch|failed to fetch|timeout|timed out|offline|econn|enotfound|dns/.test(text)) {
    return of('network', 'SHINOBI could not reach the server. Check your connection and try again.');
  }
  if (status >= 500) return of('network', 'The server is not answering right now. Try again in a moment.');
  if (status === 401 || status === 403 || /jwt|session.*(missing|expired)|refresh token/.test(text)) {
    return of('session_expired', 'You have been signed out. Sign in again to continue.');
  }
  return of('unknown', 'Something went wrong. Try again.');
}

/** Wraps the Supabase client in the narrow interface above. */
export interface AuthBackendOptions {
  /**
   * Where links in Supabase's emails send the user back to (the app's
   * `auth/callback` deep link). Must be allowed under Authentication → URL
   * Configuration → Redirect URLs, or Supabase falls back to the Site URL.
   */
  emailRedirectTo?: string;
}

export function supabaseAuthBackend(supabase: SupabaseLike, options: AuthBackendOptions = {}): AuthBackend {
  const fail = (error: unknown): never => { throw classify(error); };
  const redirectTo = options.emailRedirectTo;

  return {
    async currentSession() {
      const { data, error } = await supabase.auth.getSession();
      if (error) fail(error);
      return toAuthSession(data.session);
    },

    onChange(listener) {
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        if (!KNOWN_EVENTS.includes(event)) return;
        listener(event as AuthEvent, toAuthSession(session));
      });
      return () => data.subscription.unsubscribe();
    },

    async signUp({ email, password, username }) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        // Read by the handle_new_user trigger, which creates the profile in
        // the same transaction (D4).
        options: { data: { username }, ...(redirectTo ? { emailRedirectTo: redirectTo } : {}) },
      });
      if (error) fail(error);
      // With "Confirm email" ON, Supabase does not reveal that an address is
      // already registered: it answers 200 with a user whose `identities` is
      // empty, sends no email, and returns no session. Reading that as
      // "check your email" would leave the person waiting for a code that
      // never comes, so it is the same refusal as a visible duplicate.
      const user = data.user as { identities?: unknown } | null;
      if (!data.session && user && Array.isArray(user.identities) && user.identities.length === 0) {
        throw new AuthFailure('email_taken', 'There is already an account with this email address. Sign in instead, or reset the password.');
      }
      const session = toAuthSession(data.session);
      // No session at all means the project requires confirmation (a code is
      // on its way); a session means "Confirm email" is OFF and the account
      // is signed in already, with nothing to confirm.
      return { session, needsVerification: !session || !session.emailConfirmed };
    },

    async signIn({ email, password }) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) fail(error);
      const session = toAuthSession(data.session);
      if (!session) throw new AuthFailure('unknown', 'Signed in, but no session came back. Try again.');
      return session;
    },

    async verifyCode({ email, code, purpose }) {
      const type = purpose === 'signup' ? 'signup' : purpose === 'recovery' ? 'recovery' : 'email_change';
      const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type });
      if (error) fail(error);
      return toAuthSession(data.session);
    },

    async completeEmailLink({ code, flowId }) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code, flowId ? { flowId } : undefined);
      if (error) fail(error);
      const session = toAuthSession(data.session);
      if (!session) throw new AuthFailure('link_unusable', 'This link did not sign you in. Sign in with your password.');
      return { session, recovery: data.redirectType === 'recovery' };
    },

    async resendCode({ email, purpose }) {
      const { error } = await supabase.auth.resend({
        type: purpose === 'signup' ? 'signup' : 'email_change',
        email,
        ...(redirectTo ? { options: { emailRedirectTo: redirectTo } } : {}),
      });
      if (error) fail(error);
    },

    async sendRecoveryCode({ email }) {
      const { error } = redirectTo
        ? await supabase.auth.resetPasswordForEmail(email, { redirectTo })
        : await supabase.auth.resetPasswordForEmail(email);
      if (error) fail(error);
    },

    async setPassword({ password }) {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) fail(error);
    },

    async requestEmailChange({ email }) {
      const { error } = redirectTo
        ? await supabase.auth.updateUser({ email }, { emailRedirectTo: redirectTo })
        : await supabase.auth.updateUser({ email });
      if (error) fail(error);
    },

    async signOut() {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      // A session the server has already dropped still has to go from the device.
      if (error) {
        const failure = classify(error);
        if (failure.code !== 'session_expired') throw failure;
      }
    },

    startAutoRefresh() { void supabase.auth.startAutoRefresh(); },
    stopAutoRefresh() { void supabase.auth.stopAutoRefresh(); },
  };
}
