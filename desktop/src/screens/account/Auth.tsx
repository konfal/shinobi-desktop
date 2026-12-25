import { useEffect, useMemo, useState } from 'react';

import {
  cancelPending, clearMessages, register, resendCode, resumeVerification, setNewPassword, signIn, startRecovery, submitCode, useAccount,
} from '@/features/account/auth';
import { profileService } from '@/features/account/runtime';
import { usernameChecker, type UsernameCheckState } from '@/features/account/usernameCheck';
import { checkCode, checkEmail, checkPassword, checkUsername, CODE_MAX_LENGTH, CODE_MIN_LENGTH } from '@/features/account/validation';

import { navigate } from '../../router/router';
import { Button, LinkButton } from '../../ui/Button';
import { LoadingState } from '../../ui/States';

import { AccountForm, AccountPage, Banner, busyLabel, Note, TextField } from './kit';

/*
 * Sign in, create an account, confirm the email, recover a password — the
 * mobile screens (features/account/screens/*) on the desktop, driving the same
 * account store (auth.ts) against the same Supabase project. Validation is the
 * shared validation.ts; the database stays the authority (D4, D5).
 *
 * Email links: the phone opens SHINOBI from a link (shinobi://auth/callback).
 * The installed desktop app handles the same callback. A link confirms the
 * address in the browser and the user then signs in with their password; a
 * code, when the project's email template includes one, is typed here
 * (emailRedirect.web.ts, DECISIONS.md → D18, D22).
 */

/* ------------------------------------------------------------------ */
/* Sign in                                                              */
/* ------------------------------------------------------------------ */

export function SignInScreen() {
  const busy = useAccount((s) => s.busy);
  const error = useAccount((s) => s.error);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { clearMessages(); }, []);
  const emailCheck = checkEmail(email);
  const ready = emailCheck.ok && password.length > 0;

  const submit = async () => {
    setSubmitted(true);
    if (!ready || busy) return;
    const result = await signIn({ email: emailCheck.value, password });
    // A wrong email and a wrong password get the same message (auth.ts).
    if (result.ok && 'needsVerification' in result) navigate({ name: 'account-verify' }, { replace: true });
    else if (result.ok) navigate({ name: 'account' }, { replace: true });
    else if (result.code === 'email_not_confirmed') navigate({ name: 'account-verify' }, { replace: true });
  };

  return (
    <AccountPage label="Sign in · 入門" title="Welcome back" intro="Use the same email and password as SHINOBI on your phone.">
      <AccountForm onSubmit={() => void submit()} label="Sign in">
        {error ? <Banner kind="error">{error}</Banner> : null}
        <TextField label="Email" type="email" autoComplete="email" autoFocus value={email} disabled={busy}
          onValue={(v) => { setEmail(v); if (error) clearMessages(); }} error={submitted ? emailCheck.message : null} />
        <TextField label="Password" secret autoComplete="current-password" value={password} disabled={busy}
          onValue={(v) => { setPassword(v); if (error) clearMessages(); }} error={submitted && !password ? 'Enter your password.' : null} />
        <div className="row-actions">
          <Button type="submit" disabled={busy || (submitted && !ready)}>{busyLabel(busy, 'Sign in', 'Signing in…')}</Button>
          <LinkButton to={{ name: 'account-forgot' }} variant="quiet">Forgot your password?</LinkButton>
        </div>
      </AccountForm>
      <p className="small secondary">New here? <a className="acct-link" href="#/account/sign-up">Create an account</a></p>
    </AccountPage>
  );
}

/* ------------------------------------------------------------------ */
/* Create an account                                                    */
/* ------------------------------------------------------------------ */

export function SignUpScreen() {
  const busy = useAccount((s) => s.busy);
  const serverError = useAccount((s) => s.error);
  const serverCode = useAccount((s) => s.errorCode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [nameState, setNameState] = useState<UsernameCheckState>({ state: 'idle', message: null });

  const checker = useMemo(() => {
    const service = profileService();
    return usernameChecker({ ask: service ? (n) => service.usernameStatus(n) : null, onState: setNameState });
  }, []);
  useEffect(() => { clearMessages(); return () => checker.cancel(); }, [checker]);

  const emailCheck = checkEmail(email);
  const passwordCheck = checkPassword(password);
  const usernameCheck = checkUsername(username);
  const blockedName = nameState.state === 'unavailable';
  const ready = emailCheck.ok && passwordCheck.ok && usernameCheck.ok && !blockedName;
  const show = (value: string, message: string | null) => (submitted || value ? message : null);

  // A refusal from the server belongs to the field it is about.
  const nameServerError = serverCode === 'username_taken' || serverCode === 'username_invalid' ? serverError : null;
  const emailServerError = serverCode === 'email_taken' ? serverError : null;
  const passwordServerError = serverCode === 'weak_password' ? serverError : null;
  const bannerError = serverError && !nameServerError && !emailServerError && !passwordServerError ? serverError : null;

  const submit = async () => {
    setSubmitted(true);
    if (!ready || busy) return;
    const result = await register({ email: emailCheck.value, password, username: usernameCheck.value });
    if (!result.ok) return;
    if ('needsVerification' in result) navigate({ name: 'account-verify' }, { replace: true });
    else navigate({ name: 'account' }, { replace: true });
  };

  const nameHint = nameState.state === 'checking' ? 'Checking…'
    : nameState.state === 'available' || nameState.state === 'unknown' ? nameState.message
      : '3–20 letters, digits or underscores.';

  return (
    <AccountPage label="Create account · 登録" title="Create your account" intro="Your username is how SHINOBI knows you. Nobody else can see it. The same account works on your phone.">
      <AccountForm onSubmit={() => void submit()} label="Create an account">
        {bannerError ? <Banner kind="error">{bannerError}</Banner> : null}
        <TextField label="Email" type="email" autoComplete="email" autoFocus value={email} disabled={busy}
          onValue={(v) => { setEmail(v); if (emailServerError) clearMessages(); }} error={emailServerError ?? show(email, emailCheck.message)} />
        <TextField label="Password" secret autoComplete="new-password" value={password} disabled={busy}
          onValue={(v) => { setPassword(v); if (passwordServerError) clearMessages(); }}
          error={passwordServerError ?? show(password, passwordCheck.message)} hint="At least 8 characters, with a letter and a digit." />
        <TextField label="Username" autoComplete="username" maxLength={20} value={username} disabled={busy}
          onValue={(v) => { setUsername(v); checker.check(v); if (nameServerError) clearMessages(); }}
          error={nameServerError ?? (nameState.state === 'invalid' || nameState.state === 'unavailable' ? show(username, nameState.message) : (submitted ? usernameCheck.message : null))}
          hint={nameHint} hintTone={nameState.state === 'available' ? 'good' : 'muted'} />
        <div className="row-actions">
          <Button type="submit" disabled={busy || (submitted && !ready)}>{busyLabel(busy, 'Create account', 'Creating…')}</Button>
        </div>
      </AccountForm>
      <p className="small secondary">Already have an account? <a className="acct-link" href="#/account/sign-in">Sign in</a></p>
    </AccountPage>
  );
}

/* ------------------------------------------------------------------ */
/* Check your email                                                     */
/* ------------------------------------------------------------------ */

const COPY = {
  signup: { label: 'Verify · 確認', title: 'Check your email', next: { name: 'account' } as const,
    link: 'Open the link in it — in your browser here or on your phone. It confirms your address; then sign in here with your password.' },
  recovery: { label: 'Recovery · 復旧', title: 'Check your email', next: { name: 'account-reset' } as const,
    link: 'Open the reset link on this computer and allow your browser to open SHINOBI. Then choose a new password.' },
  email_change: { label: 'Verify · 確認', title: 'Confirm your new address', next: { name: 'account-settings' } as const,
    link: 'Open the link in it to confirm the change, or enter its code below.' },
} as const;

function waitText(ms: number): string {
  const s = Math.ceil(ms / 1000);
  if (s < 90) return `${s} second${s === 1 ? '' : 's'}`;
  const m = Math.ceil(s / 60);
  return `${m} minute${m === 1 ? '' : 's'}`;
}

export function VerifyScreen() {
  const pending = useAccount((s) => s.pending);
  const confirmed = useAccount((s) => s.session?.emailConfirmed === true);
  const canResume = useAccount((s) => !s.pending && s.session != null && !s.session.emailConfirmed && !!s.session.email);
  useEffect(() => { if (canResume) resumeVerification(); }, [canResume]);
  const busy = useAccount((s) => s.busy);
  const error = useAccount((s) => s.error);
  const notice = useAccount((s) => s.notice);
  const [code, setCode] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const waitMs = pending ? Math.max(0, pending.resendAfter - now) : 0;
  useEffect(() => {
    if (waitMs <= 0) return;
    const t = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(t);
  }, [waitMs, now]);


  if (!pending && canResume) return <div className="page page--narrow"><LoadingState label="Loading" kanji="確" /></div>;

  if (!pending) {
    if (error) return (
      <AccountPage label="Email verification" title="Could not open this link">
        <Banner kind="error">{error}</Banner>
        <div className="row-actions">
          <LinkButton to={{ name: 'account-forgot' }}>Request a new reset link</LinkButton>
          <LinkButton to={{ name: 'account' }} variant="quiet">Back to account</LinkButton>
        </div>
      </AccountPage>
    );
    if (confirmed) {
      return (
        <AccountPage label="Verify · 確認" title="Your email is confirmed">
          <Note>The address of this account is already verified, so there is nothing left to confirm.</Note>
          <div><LinkButton to={{ name: 'account' }}>Go to your account</LinkButton></div>
        </AccountPage>
      );
    }
    return (
      <AccountPage label="Verify · 確認" title="Nothing is waiting">
        <Note>If you have already opened the link in the confirmation email, sign in. If not, sign in anyway: an unconfirmed address brings you back here, where you can ask for a new email.</Note>
        <div className="row-actions">
          <LinkButton to={{ name: 'account-sign-in' }}>Sign in</LinkButton>
          <LinkButton to={{ name: 'account' }} variant="quiet">Back to account</LinkButton>
        </div>
      </AccountPage>
    );
  }

  const copy = COPY[pending.purpose];
  const check = checkCode(code);
  const submit = async () => {
    setSubmitted(true);
    if (!check.ok || busy) return;
    const result = await submitCode(check.value);
    if (result.ok) navigate(copy.next, { replace: true });
  };

  return (
    <AccountPage label={copy.label} title={copy.title}
      intro={pending.sentAt === null
        ? `The email for ${pending.email} may be older or missing. ${copy.link} If you cannot find it, send a new one below.`
        : `We sent an email to ${pending.email}. ${copy.link} It may take a minute to arrive; check the spam folder too.`}>
      {error ? <Banner kind="error">{error}</Banner> : null}
      {notice && !error ? <Banner kind="notice">{notice}</Banner> : null}

      {pending.purpose === 'signup' ? (
        <div className="row-actions">
          <Button disabled={busy} onClick={() => navigate({ name: 'account-sign-in' }, { replace: true })}>I have confirmed — sign in</Button>
        </div>
      ) : null}

      {showCode ? (
        <AccountForm onSubmit={() => void submit()} label="Enter the code">
          <TextField label="Code" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={CODE_MAX_LENGTH} value={code} disabled={busy}
            onValue={(v) => { setCode(v.replace(/[^0-9]/g, '').slice(0, CODE_MAX_LENGTH)); if (error) clearMessages(); }}
            error={submitted ? check.message : null} />
          <div className="row-actions">
            <Button type="submit" disabled={busy || code.length < CODE_MIN_LENGTH}>{busyLabel(busy, 'Confirm', 'Confirming…')}</Button>
          </div>
        </AccountForm>
      ) : (
        <div><Button variant="quiet" disabled={busy} onClick={() => setShowCode(true)}>My email has a code instead</Button></div>
      )}

      <div className="row-actions">
        {waitMs > 0
          ? <span className="small muted">You can ask for another email in {waitText(waitMs)}.</span>
          : <Button variant="ghost" disabled={busy} onClick={() => void resendCode()}>Send the email again</Button>}
        <Button variant="quiet" disabled={busy} onClick={() => { cancelPending(); navigate(pending.purpose === 'email_change' ? { name: 'account-settings' } : { name: 'account' }, { replace: true }); }}>
          {pending.purpose === 'signup' ? 'Use a different email' : 'Cancel'}
        </Button>
      </div>
    </AccountPage>
  );
}

/* ------------------------------------------------------------------ */
/* Password recovery                                                    */
/* ------------------------------------------------------------------ */

export function ForgotPasswordScreen() {
  const busy = useAccount((s) => s.busy);
  const error = useAccount((s) => s.error);
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => { clearMessages(); }, []);
  const check = checkEmail(email);

  const submit = async () => {
    setSubmitted(true);
    if (!check.ok || busy) return;
    const result = await startRecovery(check.value);
    if (result.ok) navigate({ name: 'account-verify' }, { replace: true });
  };

  return (
    <AccountPage label="Recovery · 復旧" title="Reset your password"
      intro="Enter your account email to request a password reset link.">
      <AccountForm onSubmit={() => void submit()} label="Reset your password">
        {error ? <Banner kind="error">{error}</Banner> : null}
        <TextField label="Email" type="email" autoComplete="email" autoFocus value={email} disabled={busy}
          onValue={(v) => { setEmail(v); if (error) clearMessages(); }} error={submitted ? check.message : null} />
        <div className="row-actions">
          <Button type="submit" disabled={busy || (submitted && !check.ok)}>{busyLabel(busy, 'Send the email', 'Sending…')}</Button>
        </div>
      </AccountForm>
      <Note>Open the email on this computer. To reset on your phone, start the request in the phone app instead.</Note>
    </AccountPage>
  );
}

export function ResetPasswordScreen() {
  const busy = useAccount((s) => s.busy);
  const error = useAccount((s) => s.error);
  const pending = useAccount((s) => s.pending);
  const signedIn = useAccount((s) => s.session != null);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => { clearMessages(); }, []);

  if (!signedIn || pending?.purpose !== 'recovery') {
    return (
      <AccountPage label="Recovery · 復旧" title="Open your reset email">
        <Note>Open the latest password reset link on the device where you requested it.</Note>
        <div><LinkButton to={{ name: 'account-forgot' }}>Start again</LinkButton></div>
      </AccountPage>
    );
  }

  const check = checkPassword(password);
  const mismatch = confirm.length > 0 && confirm !== password;
  const ready = check.ok && confirm === password;
  const submit = async () => {
    setSubmitted(true);
    if (!ready || busy) return;
    const result = await setNewPassword(password);
    if (result.ok) navigate({ name: 'account' }, { replace: true });
  };

  return (
    <AccountPage label="New password · 合言葉" title="Choose a new password">
      <AccountForm onSubmit={() => void submit()} label="Choose a new password">
        {error ? <Banner kind="error">{error}</Banner> : null}
        <TextField label="New password" secret autoComplete="new-password" autoFocus value={password} disabled={busy}
          onValue={(v) => { setPassword(v); if (error) clearMessages(); }} error={submitted || password ? check.message : null}
          hint="At least 8 characters, with a letter and a digit." />
        <TextField label="Repeat it" secret autoComplete="new-password" value={confirm} disabled={busy} onValue={setConfirm}
          error={mismatch || (submitted && confirm !== password) ? 'The two passwords are not the same.' : null} />
        <div className="row-actions">
          <Button type="submit" disabled={busy || (submitted && !ready)}>{busyLabel(busy, 'Save password', 'Saving…')}</Button>
          <Button variant="quiet" icon="close" onClick={() => { cancelPending(); navigate({ name: 'account' }, { replace: true }); }}>Cancel</Button>
        </div>
      </AccountForm>
    </AccountPage>
  );
}
