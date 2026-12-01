import { useEffect, useMemo, useState } from 'react';

import { changeEmail, changePassword, clearMessages, useAccount } from '@/features/account/auth';
import { profileService, useAccountProfile } from '@/features/account/runtime';
import { usernameChecker, type UsernameCheckState } from '@/features/account/usernameCheck';
import { checkEmail, checkPassword, checkUsername } from '@/features/account/validation';

import { pickAvatar } from '../../platform/avatar';
import { navigate } from '../../router/router';
import { Button, LinkButton } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/Dialog';

import { AccountAvatar, AccountForm, AccountPage, Banner, busyLabel, Card, Note, TextField } from './kit';
import { useSignOut } from './useSignOut';

type Outcome = { kind: 'error' | 'notice'; text: string } | null;

function Result({ outcome }: { outcome: Outcome }) {
  return outcome ? <Banner kind={outcome.kind}>{outcome.text}</Banner> : null;
}

/**
 * Profile & settings (mobile SettingsScreen): picture, username, email,
 * password, sign out and the way to account deletion. Each card saves on its
 * own, so a refused username never throws away a password being typed.
 * Changing the password asks for the current one first; changing the email
 * sends a confirmation to the new address.
 */
export function AccountSettingsScreen() {
  const session = useAccount((s) => s.session);
  const active = useAccount((s) => s.isActive());
  const { profile, loading, load, freshenAvatarUrl } = useAccountProfile();

  useEffect(() => {
    clearMessages();
    if (active && !profile && !loading) void load();
    else if (active) void freshenAvatarUrl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  if (!session || !active) {
    return (
      <AccountPage label="Settings · 設定" title="Not signed in">
        <Note>Sign in to change your profile and account.</Note>
        <div><LinkButton to={{ name: 'account' }}>Go to account</LinkButton></div>
      </AccountPage>
    );
  }

  return (
    <AccountPage label="Settings · 設定" title="Profile & settings" narrow={false}
      aside={<><PictureCard hasPicture={!!profile?.avatarPath} /><AccountCard /></>}>
      {/* Remounted once the profile arrives, so the field starts from the real name. */}
      <UsernameCard key={profile ? 'ready' : 'loading'} current={profile?.username ?? null} />
      <EmailCard current={session.email} />
      <PasswordCard />
    </AccountPage>
  );
}

function PictureCard({ hasPicture }: { hasPicture: boolean }) {
  const saving = useAccountProfile((s) => s.saving);
  const setAvatar = useAccountProfile((s) => s.setAvatar);
  const removeAvatar = useAccountProfile((s) => s.removeAvatar);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const change = async () => {
    setOutcome(null);
    const picked = await pickAvatar();
    if (!picked.ok) {
      if (!picked.cancelled) setOutcome({ kind: 'error', text: picked.message });
      return;
    }
    setPreview(picked.previewUrl);
    const result = await setAvatar(picked.upload);
    setPreview(null);
    setOutcome(result.ok ? { kind: 'notice', text: 'Picture updated.' } : { kind: 'error', text: result.message });
  };

  const remove = async () => {
    setConfirming(false);
    setOutcome(null);
    const result = await removeAvatar();
    setOutcome(result.ok ? { kind: 'notice', text: 'Picture removed.' } : { kind: 'error', text: result.message });
  };

  return (
    <Card title="Picture">
      <div className="acct-identity">
        <AccountAvatar size={88} preview={preview} />
        <p className="small secondary">Optional. Only you can see it. Cropped to a square and made small before it leaves this computer.</p>
      </div>
      <Result outcome={outcome} />
      <div className="row-actions">
        <Button variant="ghost" icon="image" disabled={saving} onClick={() => void change()}>{busyLabel(saving, hasPicture ? 'Change picture' : 'Add a picture', 'Saving…')}</Button>
        {hasPicture ? <Button variant="quiet" icon="trash" disabled={saving} onClick={() => setConfirming(true)}>Remove</Button> : null}
      </div>
      <ConfirmDialog open={confirming} title="Remove your picture?" body="Your profile will show your initial instead." confirm="Remove" destructive
        onConfirm={() => void remove()} onCancel={() => setConfirming(false)} />
    </Card>
  );
}

function UsernameCard({ current }: { current: string | null }) {
  const saving = useAccountProfile((s) => s.saving);
  const rename = useAccountProfile((s) => s.rename);
  const [value, setValue] = useState(current ?? '');
  const [state, setState] = useState<UsernameCheckState>({ state: 'idle', message: null });
  const [outcome, setOutcome] = useState<Outcome>(null);

  const checker = useMemo(() => {
    const service = profileService();
    return usernameChecker({ ask: service ? (n) => service.usernameStatus(n) : null, onState: setState, current: () => current });
  }, [current]);
  useEffect(() => () => checker.cancel(), [checker]);

  const local = checkUsername(value);
  const unchanged = current !== null && local.value === current;
  const blocked = state.state === 'invalid' || state.state === 'unavailable';

  const save = async () => {
    if (!local.ok || blocked || unchanged || saving) return;
    setOutcome(null);
    const result = await rename(local.value);
    setOutcome(result.ok ? { kind: 'notice', text: 'Username changed.' } : { kind: 'error', text: result.message });
  };

  return (
    <AccountForm onSubmit={() => void save()} label="Username">
      <h2 className="subheading">Username</h2>
      <Result outcome={outcome} />
      <TextField label="Username" autoComplete="username" maxLength={20} value={value} disabled={saving}
        onValue={(v) => { setValue(v); setOutcome(null); checker.check(v); }}
        error={blocked ? state.message : null}
        hint={state.state === 'checking' ? 'Checking…' : state.state === 'available' || state.state === 'unknown' ? state.message : 'Private: nobody else can see it.'}
        hintTone={state.state === 'available' ? 'good' : 'muted'} />
      <div className="row-actions">
        <Button type="submit" variant="ghost" icon="check" disabled={saving || !local.ok || blocked || unchanged}>{busyLabel(saving, 'Save username', 'Saving…')}</Button>
      </div>
    </AccountForm>
  );
}

function EmailCard({ current }: { current: string | null }) {
  const busy = useAccount((s) => s.busy);
  const [value, setValue] = useState('');
  const [outcome, setOutcome] = useState<Outcome>(null);
  const check = checkEmail(value);
  const same = !!current && check.value.toLowerCase() === current.toLowerCase();

  const save = async () => {
    if (!check.ok || same || busy) return;
    setOutcome(null);
    const result = await changeEmail(check.value);
    if (result.ok) navigate({ name: 'account-verify' });
    else setOutcome({ kind: 'error', text: result.message });
  };

  return (
    <AccountForm onSubmit={() => void save()} label="Email">
      <h2 className="subheading">Email</h2>
      <p className="small secondary">Currently {current ?? 'unknown'}. A confirmation is sent to the new address.</p>
      <Result outcome={outcome} />
      <TextField label="New email" type="email" autoComplete="email" value={value} disabled={busy}
        onValue={(v) => { setValue(v); setOutcome(null); }}
        error={value ? (same ? 'That is the address you already use.' : check.message) : null} />
      <div className="row-actions">
        <Button type="submit" variant="ghost" icon="check" disabled={busy || !check.ok || same}>{busyLabel(busy, 'Change email', 'Sending…')}</Button>
      </div>
    </AccountForm>
  );
}

function PasswordCard() {
  const busy = useAccount((s) => s.busy);
  const [currentPassword, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [outcome, setOutcome] = useState<Outcome>(null);
  const check = checkPassword(password);
  const ready = currentPassword.length > 0 && check.ok;

  const save = async () => {
    if (!ready || busy) return;
    setOutcome(null);
    const result = await changePassword({ currentPassword, password });
    if (result.ok) {
      setCurrent(''); setPassword('');
      setOutcome({ kind: 'notice', text: 'Password changed.' });
    } else {
      setOutcome({ kind: 'error', text: result.message });
    }
  };

  return (
    <AccountForm onSubmit={() => void save()} label="Password">
      <h2 className="subheading">Password</h2>
      <Result outcome={outcome} />
      <TextField label="Current password" secret autoComplete="current-password" value={currentPassword} disabled={busy}
        onValue={(v) => { setCurrent(v); setOutcome(null); }} />
      <TextField label="New password" secret autoComplete="new-password" value={password} disabled={busy}
        onValue={(v) => { setPassword(v); setOutcome(null); }} error={password ? check.message : null}
        hint="At least 8 characters, with a letter and a digit." />
      <div className="row-actions">
        <Button type="submit" variant="ghost" icon="lock" disabled={busy || !ready}>{busyLabel(busy, 'Change password', 'Saving…')}</Button>
      </div>
    </AccountForm>
  );
}

function AccountCard() {
  const busy = useAccount((s) => s.busy);
  const signOutFlow = useSignOut(() => navigate({ name: 'account' }, { replace: true }));
  return (
    <Card title="Account" tone="danger">
      <div className="row-actions">
        <Button variant="ghost" icon="close" disabled={busy || signOutFlow.busy} onClick={signOutFlow.ask}>{signOutFlow.busy ? 'Signing out…' : 'Sign out'}</Button>
      </div>
      <p className="small secondary">Deleting your account removes your profile, your picture and everything synced to it, permanently. You will be asked for your password.</p>
      <div><LinkButton to={{ name: 'account-delete' }} variant="quiet" icon="trash">Delete account…</LinkButton></div>
      {signOutFlow.dialog}
    </Card>
  );
}
