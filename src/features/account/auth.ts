/**
 * The account store: who is signed in, and every step that gets them there.
 *
 * One listener. The backend's `onChange` is subscribed exactly once, in
 * `start()`, which is idempotent — a second call does nothing — so a reload,
 * a re-render or a second screen mounting cannot create two subscriptions or
 * race each other (a problem the plan calls out explicitly, 1.3).
 *
 * Phases
 *   loading     → the stored session has not been read yet
 *   unavailable → this build has no project, or cannot store a session safely
 *   guest       → nobody is signed in; the whole app still works
 *   signedIn    → a session is present (`emailConfirmed` may still be false)
 *
 * Every action resolves to `{ ok }` rather than throwing, so a screen can show
 * a message without a try/catch, and sets `error` to a sentence meant for a
 * person. Which account is active is published through `onIdentity`, which is
 * what the sync engine and the identity vaults (Phase 5) listen to.
 */
import { create } from 'zustand';

import {
  AuthFailure, classify,
  type AuthBackend, type AuthEvent, type AuthFailureCode, type AuthSession, type OtpPurpose,
} from './authBackend.ts';
import type { EmailLink } from './emailLink.ts';

export type AccountPhase = 'loading' | 'unavailable' | 'guest' | 'signedIn';

/** A step that is waiting for a six-digit code from an email. */
export interface PendingCode {
  email: string;
  purpose: OtpPurpose;
  /** Epoch ms before which "resend" is refused, so the server's own limit is never hit. */
  resendAfter: number;
  /**
   * Epoch ms when the code now in the inbox was sent, or null when this
   * device does not know (the step was resumed after a restart or from a
   * sign-in). Used only to tell "mistyped" from "expired" (see submitCode).
   */
  sentAt: number | null;
}

export type AccountOutcome =
  | { ok: true }
  | { ok: true; needsVerification: true }
  | { ok: false; code: AuthFailureCode; message: string };

export interface AccountState {
  phase: AccountPhase;
  /** Why accounts cannot be used in this build, when phase is 'unavailable'. */
  unavailableReason: string | null;
  session: AuthSession | null;
  pending: PendingCode | null;
  /** An action is in flight; screens disable their buttons on this. */
  busy: boolean;
  /** The last failure, in words for the user. Cleared when an action starts. */
  error: string | null;
  errorCode: AuthFailureCode | null;
  /** Something that worked and is worth confirming ("Code sent again."). */
  notice: string | null;

  userId: () => string | null;
  isSignedIn: () => boolean;
  /** Signed in *and* verified: the condition for syncing anything. */
  isActive: () => boolean;
}

const RESEND_COOLDOWN_MS = 60_000;

/**
 * Supabase's default "Email OTP Expiration" (Authentication → Providers →
 * Email). Supabase reports a wrong code and an expired one identically, so a
 * refused code is called "expired" only once it is older than this.
 */
export const CODE_LIFETIME_MS = 60 * 60 * 1000;

/**
 * Distinct from `null`: "no identity has been settled yet" is not the same as
 * "the identity is guest". Without this, an app that starts as a guest would
 * never tell its listeners so, and the identity vaults (Phase 5) would have
 * nothing to act on at launch.
 */
const UNSET = Symbol('identity not settled');

interface Internals {
  backend: AuthBackend | null;
  unsubscribe: (() => void) | null;
  started: boolean;
  /** Last identity published, so the same one is never announced twice. */
  announced: string | null | typeof UNSET;
  listeners: Set<(userId: string | null) => void>;
  now: () => number;
  /**
   * Email-link codes already being or been redeemed, by code. A one-time
   * code can be exchanged once; a second render or a second delivery of the
   * same URL must share the first attempt, not fail with "already used".
   */
  links: Map<string, Promise<EmailLinkOutcome>>;
}

const internals: Internals = {
  backend: null, unsubscribe: null, started: false, announced: UNSET,
  listeners: new Set(), now: () => Date.now(), links: new Map(),
};

export const useAccount = create<AccountState>()((_set, get) => ({
  phase: 'loading',
  unavailableReason: null,
  session: null,
  pending: null,
  busy: false,
  error: null,
  errorCode: null,
  notice: null,

  userId: () => get().session?.userId ?? null,
  isSignedIn: () => get().session != null,
  isActive: () => {
    const s = get().session;
    return s != null && s.emailConfirmed;
  },
}));

const set = useAccount.setState;
const read = useAccount.getState;

/* ------------------------------------------------------------------ */
/* Identity changes                                                    */
/* ------------------------------------------------------------------ */

/**
 * Called whenever the active account changes, once per actual change, with
 * `null` for "guest". The first call after `start()` reports the identity the
 * app launched with, guest included. Returns an unsubscribe function.
 */
export function onIdentity(listener: (userId: string | null) => void): () => void {
  internals.listeners.add(listener);
  return () => { internals.listeners.delete(listener); };
}

function announce(userId: string | null) {
  if (internals.announced === userId) return;
  internals.announced = userId;
  for (const l of [...internals.listeners]) {
    try { l(userId); } catch (e) { console.error('[account] an identity listener failed', e); }
  }
}

/* ------------------------------------------------------------------ */
/* Lifecycle                                                           */
/* ------------------------------------------------------------------ */

export interface StartOptions {
  backend: AuthBackend | null;
  /** Shown when `backend` is null: why accounts are unavailable here. */
  unavailableReason?: string | null;
  now?: () => number;
}

/**
 * Reads the stored session and subscribes to changes. Safe to call more than
 * once: only the first call does anything.
 */
export async function start(options: StartOptions): Promise<void> {
  if (internals.started) return;
  internals.started = true;
  internals.now = options.now ?? Date.now;
  internals.backend = options.backend;

  if (!options.backend) {
    set({ phase: 'unavailable', unavailableReason: options.unavailableReason ?? 'Accounts are unavailable in this build.', session: null });
    announce(null);
    return;
  }

  const backend = options.backend;
  // Subscribe before reading, so a refresh that lands during the read is not missed.
  internals.unsubscribe = backend.onChange(handleChange);
  try {
    const session = await backend.currentSession();
    // A change that arrived while we were reading is newer than what we read.
    if (read().phase === 'loading') settle(session);
  } catch (e) {
    const failure = classify(e);
    if (failure.code === 'network') {
      // Offline at launch is not a sign-out: there is simply nothing to show yet.
      settle(null);
    } else {
      console.warn('[account] could not restore the session', failure.message);
      settle(null);
    }
  }
}

/** Drops the subscription. For tests and for a full teardown. */
export function stop(): void {
  internals.unsubscribe?.();
  internals.unsubscribe = null;
  internals.started = false;
  internals.backend = null;
}

/** Test seam: forget every listener and the current state. */
export function __resetAccountForTests(): void {
  stop();
  internals.listeners.clear();
  internals.links.clear();
  internals.announced = UNSET;
  internals.now = () => Date.now();
  set({ phase: 'loading', unavailableReason: null, session: null, pending: null, busy: false, error: null, errorCode: null, notice: null });
}

function settle(session: AuthSession | null) {
  set({
    phase: session ? 'signedIn' : 'guest',
    session,
    // A confirmed session has nothing left to verify.
    pending: session?.emailConfirmed ? null : read().pending,
  });
  announce(session?.userId ?? null);
}

function handleChange(event: AuthEvent, session: AuthSession | null) {
  if (event === 'SIGNED_OUT') {
    set({ phase: 'guest', session: null, pending: null });
    announce(null);
    return;
  }
  if (event === 'TOKEN_REFRESHED' && session) {
    // The same account, a newer token: no identity change to announce.
    set({ session });
    return;
  }
  settle(session);
}

/** Token refresh follows the foreground state (mobile) or visibility (desktop). */
export function setForeground(foreground: boolean): void {
  const backend = internals.backend;
  if (!backend) return;
  if (foreground) backend.startAutoRefresh();
  else backend.stopAutoRefresh();
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

function begin() {
  set({ busy: true, error: null, errorCode: null, notice: null });
}

function failed(e: unknown): AccountOutcome {
  const failure = e instanceof AuthFailure ? e : classify(e);
  set({ busy: false, error: failure.message, errorCode: failure.code });
  return { ok: false, code: failure.code, message: failure.message };
}

function unavailable(): AccountOutcome {
  const message = read().unavailableReason ?? 'Accounts are unavailable in this build.';
  set({ busy: false, error: message, errorCode: 'unavailable' });
  return { ok: false, code: 'unavailable', message };
}

function need(): AuthBackend | null {
  return internals.backend;
}

function waitForCode(email: string, purpose: OtpPurpose) {
  const now = internals.now();
  set({ pending: { email, purpose, resendAfter: now + RESEND_COOLDOWN_MS, sentAt: now } });
}

/**
 * Creates the account. The profile (and the username's uniqueness) is settled
 * by the database inside the signup transaction, so a taken username fails
 * here rather than leaving an account without a profile (D4).
 */
export async function register(input: { email: string; password: string; username: string }): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  begin();
  try {
    const { session, needsVerification } = await backend.signUp(input);
    if (needsVerification) {
      waitForCode(input.email, 'signup');
      set({ busy: false });
      if (session) settle(session);
      return { ok: true, needsVerification: true };
    }
    settle(session);
    set({ busy: false, pending: null });
    return { ok: true };
  } catch (e) {
    return failed(e);
  }
}

export async function signIn(input: { email: string; password: string }): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  begin();
  try {
    const session = await backend.signIn(input);
    settle(session);
    set({ busy: false, pending: session.emailConfirmed ? null : { email: input.email, purpose: 'signup', resendAfter: 0, sentAt: null } });
    return session.emailConfirmed ? { ok: true } : { ok: true, needsVerification: true };
  } catch (e) {
    const outcome = failed(e);
    // An unverified account is not a wrong password: send them to the code screen.
    if (!outcome.ok && outcome.code === 'email_not_confirmed') {
      // No code was sent by signing in: offer "send another code" straight away.
      set({ pending: { email: input.email, purpose: 'signup', resendAfter: 0, sentAt: null } });
    }
    return outcome;
  }
}

/** Confirms the six-digit code for whichever step is waiting for one. */
export async function submitCode(code: string): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  const pending = read().pending;
  if (!pending) return failed(new AuthFailure('unknown', 'There is no code to confirm. Start again.'));
  begin();
  try {
    const session = await backend.verifyCode({ email: pending.email, code, purpose: pending.purpose });
    if (session) settle(session);
    // Recovery hands back a session whose only purpose is setting a new password.
    set({ busy: false, pending: pending.purpose === 'recovery' ? pending : null });
    return { ok: true };
  } catch (e) {
    const failure = e instanceof AuthFailure ? e : classify(e);
    // The server cannot say whether the code was mistyped or has expired;
    // this device knows when it was sent. Only an old code is "expired".
    if (failure.code === 'invalid_code' && pending.sentAt !== null && internals.now() - pending.sentAt > CODE_LIFETIME_MS) {
      return failed(new AuthFailure('expired_code', 'That code has expired. Ask for a new one.', failure.reason));
    }
    return failed(failure);
  }
}

export type VerificationState =
  /** A code step is waiting (possibly just resumed). */
  | 'pending'
  /** Signed in with a confirmed address: there is nothing left to confirm. */
  | 'confirmed'
  /** No code is waiting and no session to resume from. */
  | 'none';

/**
 * Makes the code screen safe to open from anywhere, including after an app
 * restart: the waiting step lives in memory only, but an unconfirmed session
 * is restored from the device, and it says which address the code went to.
 * Never invents a step for a confirmed account (Issue B: "Nothing to confirm"
 * appeared because sign-up always navigated here, even when the project had
 * already signed the new account in).
 */
export function resumeVerification(): VerificationState {
  const { pending, session } = read();
  if (pending) return 'pending';
  if (session && !session.emailConfirmed && session.email) {
    set({ pending: { email: session.email, purpose: 'signup', resendAfter: 0, sentAt: null } });
    return 'pending';
  }
  if (session?.emailConfirmed) return 'confirmed';
  return 'none';
}

export async function resendCode(): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  const pending = read().pending;
  if (!pending) return failed(new AuthFailure('unknown', 'There is no code to send. Start again.'));
  const wait = pending.resendAfter - internals.now();
  if (wait > 0) {
    const seconds = Math.ceil(wait / 1000);
    const message = `Wait ${seconds} second${seconds === 1 ? '' : 's'} before asking for another code.`;
    set({ error: message, errorCode: 'rate_limited' });
    return { ok: false, code: 'rate_limited', message };
  }
  begin();
  try {
    if (pending.purpose === 'recovery') await backend.sendRecoveryCode({ email: pending.email });
    else await backend.resendCode({ email: pending.email, purpose: pending.purpose });
    set({ busy: false, notice: 'Email sent again. Check your inbox (and the spam folder).', pending: { ...pending, resendAfter: internals.now() + RESEND_COOLDOWN_MS, sentAt: internals.now() } });
    return { ok: true };
  } catch (e) {
    const failure = e instanceof AuthFailure ? e : classify(e);
    if (failure.code === 'rate_limited') {
      // Respect the server's limit, not just our own cooldown: "after N
      // seconds" when Supabase says so, otherwise the hourly email quota of
      // the built-in service.
      const seconds = /Wait (\d+) second/.exec(failure.message);
      const waitMs = seconds ? Number(seconds[1]) * 1000 : EMAIL_QUOTA_BACKOFF_MS;
      const current = read().pending;
      if (current) set({ pending: { ...current, resendAfter: Math.max(current.resendAfter, internals.now() + waitMs) } });
    }
    return failed(failure);
  }
}

/** How long "send again" stays off after Supabase reports its hourly email quota is used up. */
export const EMAIL_QUOTA_BACKOFF_MS = 10 * 60 * 1000;

/* ------------------------------------------------------------------ */
/* Email links (Supabase's default templates)                          */
/* ------------------------------------------------------------------ */

export type EmailLinkOutcome =
  | { ok: true; purpose: OtpPurpose }
  | { ok: false; code: AuthFailureCode; message: string; alreadyConfirmed: boolean };

/**
 * Finishes the link from a Supabase email (confirmation, recovery or email
 * change) — see emailLink.ts for the whole journey. Signs in only with the
 * session Supabase returns for this device's one-time code; nothing in the
 * link is trusted on its own. Safe to call twice with the same link.
 */
export function completeEmailLink(link: EmailLink): Promise<EmailLinkOutcome> {
  if (link.kind === 'code') {
    const existing = internals.links.get(link.code);
    if (existing) return existing;
    const attempt = redeem(link.code, link.flowId);
    internals.links.set(link.code, attempt);
    return attempt;
  }
  return Promise.resolve(refuse(link));
}

function linkFailure(code: AuthFailureCode, message: string): EmailLinkOutcome {
  const alreadyConfirmed = read().session?.emailConfirmed === true;
  set({ busy: false, error: message, errorCode: code });
  return { ok: false, code, message, alreadyConfirmed };
}

function refuse(link: Exclude<EmailLink, { kind: 'code' }>): EmailLinkOutcome {
  if (!internals.backend) {
    const message = read().unavailableReason ?? 'Accounts are unavailable in this build.';
    return linkFailure('unavailable', message);
  }
  if (link.kind === 'error') {
    // Supabase checked the token before redirecting and refused it. The same
    // answer covers expired, already used and mangled links.
    if (read().session?.emailConfirmed) {
      return linkFailure('link_expired', 'This link has already been used or has expired, but your address is confirmed: there is nothing left to do.');
    }
    const expired = link.errorCode === 'otp_expired' || /expired|invalid/i.test(link.description ?? '');
    return expired
      ? linkFailure('link_expired', 'This link has expired or has already been used. Ask for a new email, or sign in if you already confirmed your address.')
      : linkFailure('link_unusable', 'This link could not be used. Ask for a new email, or sign in if you already confirmed your address.');
  }
  if (link.kind === 'tokens') {
    // Implicit-flow links are never used to sign in (see emailLink.ts).
    return linkFailure('link_unusable', 'This link was made for an older version of SHINOBI and cannot sign you in. If it confirmed your address, sign in with your password.');
  }
  return linkFailure('link_unusable', 'This link has nothing SHINOBI can use. Open the link from the most recent email.');
}

async function redeem(code: string, flowId: string | null): Promise<EmailLinkOutcome> {
  const backend = need();
  if (!backend) return refuse({ kind: 'none' });
  const before = read().pending;
  begin();
  try {
    const { session, recovery } = await backend.completeEmailLink({ code, flowId });
    if (!recovery && !session.emailConfirmed) {
      // A session for an address Supabase still calls unconfirmed is not the
      // outcome of a confirmation link; do not treat it as one.
      settle(session);
      return linkFailure('link_unusable', 'Your address is not confirmed yet. Open the link from the most recent email.');
    }
    settle(session);
    if (recovery) {
      // The session's only purpose now is choosing a new password (ResetPasswordScreen).
      set({ busy: false, pending: { email: session.email ?? before?.email ?? '', purpose: 'recovery', resendAfter: 0, sentAt: null }, notice: null });
      return { ok: true, purpose: 'recovery' };
    }
    const purpose: OtpPurpose = before?.purpose === 'email_change' ? 'email_change' : 'signup';
    set({
      busy: false,
      pending: null,
      notice: purpose === 'email_change' ? 'Your new email address is confirmed.' : 'Your email address is confirmed. Welcome to SHINOBI.',
    });
    return { ok: true, purpose };
  } catch (e) {
    const failure = e instanceof AuthFailure ? e : classify(e);
    return linkFailure(failure.code, failure.message);
  }
}

/** Step one of password recovery: ask for a code. */
export async function startRecovery(email: string): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  begin();
  try {
    await backend.sendRecoveryCode({ email });
    waitForCode(email, 'recovery');
    set({ busy: false, notice: 'If that address has an account, a code is on its way.' });
    return { ok: true };
  } catch (e) {
    return failed(e);
  }
}

/**
 * Step three of recovery (after `submitCode`): set the new password. The code
 * gave us a session, so this is the same call as an ordinary password change.
 */
export async function setNewPassword(password: string): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  begin();
  try {
    await backend.setPassword({ password });
    set({ busy: false, pending: null, notice: 'Your password has been changed.' });
    return { ok: true };
  } catch (e) {
    return failed(e);
  }
}

/**
 * Changes the password of the signed-in user, checking the current one first:
 * Supabase does not ask for it, and an unattended device must not be enough.
 */
export async function changePassword(input: { currentPassword: string; password: string }): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  const email = read().session?.email;
  if (!email) return failed(new AuthFailure('session_expired', 'You have been signed out. Sign in again to continue.'));
  begin();
  try {
    await backend.signIn({ email, password: input.currentPassword });
  } catch (e) {
    const failure = e instanceof AuthFailure ? e : classify(e);
    if (failure.code === 'invalid_credentials') {
      const message = 'That is not your current password.';
      set({ busy: false, error: message, errorCode: 'invalid_credentials' });
      return { ok: false, code: 'invalid_credentials', message };
    }
    return failed(e);
  }
  try {
    await backend.setPassword({ password: input.password });
    set({ busy: false, notice: 'Your password has been changed.' });
    return { ok: true };
  } catch (e) {
    return failed(e);
  }
}

/**
 * Checks the signed-in user's current password and changes nothing (used
 * before account deletion). Like changePassword, it signs in again with it:
 * Supabase has no "check password" call.
 */
export async function confirmPassword(password: string): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  const email = read().session?.email;
  if (!email) return failed(new AuthFailure('session_expired', 'You have been signed out. Sign in again to continue.'));
  begin();
  try {
    await backend.signIn({ email, password });
    set({ busy: false });
    return { ok: true };
  } catch (e) {
    const failure = e instanceof AuthFailure ? e : classify(e);
    if (failure.code === 'invalid_credentials') {
      const message = 'That is not your current password.';
      set({ busy: false, error: message, errorCode: 'invalid_credentials' });
      return { ok: false, code: 'invalid_credentials', message };
    }
    return failed(e);
  }
}

/** Starts an email change; the new address gets a code to confirm. */
export async function changeEmail(email: string): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  begin();
  try {
    await backend.requestEmailChange({ email });
    waitForCode(email, 'email_change');
    set({ busy: false, notice: 'Check the new address for a code.' });
    return { ok: true, needsVerification: true };
  } catch (e) {
    return failed(e);
  }
}

/**
 * Signs out. The local session always goes, even if the server call fails:
 * leaving a session on a shared device would be worse than a failed request.
 * Account data on the device is dealt with by the identity vaults (Phase 5),
 * which react to `onIdentity`.
 */
export async function signOut(): Promise<AccountOutcome> {
  const backend = need();
  if (!backend) return unavailable();
  begin();
  try {
    await backend.signOut();
    set({ busy: false, phase: 'guest', session: null, pending: null });
    announce(null);
    return { ok: true };
  } catch (e) {
    // Still leave: the device must not keep a session the user has dismissed.
    set({ busy: false, phase: 'guest', session: null, pending: null });
    announce(null);
    const failure = e instanceof AuthFailure ? e : classify(e);
    console.warn('[account] sign-out did not reach the server', failure.message);
    return { ok: true };
  }
}

/** Clears the last message once a screen has shown it. */
export function clearMessages(): void {
  set({ error: null, errorCode: null, notice: null });
}

/** Abandons a waiting code step (the user went back). */
export function cancelPending(): void {
  set({ pending: null, error: null, errorCode: null, notice: null });
}

export const RESEND_COOLDOWN = RESEND_COOLDOWN_MS;
