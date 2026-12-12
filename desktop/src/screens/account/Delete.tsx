import { useEffect, useState } from 'react';

import { clearMessages, useAccount } from '@/features/account/auth';
import type { DeletionStep } from '@/features/account/deleteAccount';
import { deleteAccountNow } from '@/features/account/runtime';
import { useSync } from '@/features/account/syncRuntime';
import {
  DELETION_OTHER_DEVICES_SENTENCE, DELETION_SERVER_SENTENCE, deletionDeviceSentence, deletionDoneMessage, deletionStepLabel,
} from '@/features/account/ui/deletionModel';

import { currentHome } from '../../boruto/universe';
import { goBack } from '../../router/router';
import { Button, LinkButton } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/Dialog';

import { AccountForm, AccountPage, Banner, Card, Note, TextField } from './kit';

/**
 * Delete account (D12), the mobile DeleteAccountScreen on the desktop. Says
 * exactly what goes and what stays, asks for the current password, confirms
 * once more, then runs the shared deleteAccountNow(): password check → the
 * account's files in the `avatars` and `journal` buckets → delete_my_account()
 * → this computer's copy of the account (stores, Journal file and its
 * pictures, private copy) → the session.
 *
 * Nothing on this computer changes unless the server deleted the account. If
 * a step fails, the screen says which part happened and the user stays
 * signed in; it never reports success for a step that did not happen.
 */
export function DeleteAccountScreen() {
  const session = useAccount((s) => s.session);
  const active = useAccount((s) => s.isActive());
  const owner = useSync((s) => s.owner);
  const hasPrivateCopy = useSync((s) => s.hasPrivateCopy);
  const switching = useSync((s) => s.switching);
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<DeletionStep | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const working = step !== null && step !== 'done';

  useEffect(() => { clearMessages(); }, []);

  if (done) {
    return (
      <AccountPage label="Delete account · 削除" title="Account deleted">
        <Banner kind="notice">{done}</Banner>
        <Note>You are signed out. Everything in SHINOBI keeps working on this computer as a guest.</Note>
        <div><LinkButton to={currentHome()}>Back to SHINOBI</LinkButton></div>
      </AccountPage>
    );
  }

  if ((!session || !active) && step === null) {
    return (
      <AccountPage label="Delete account · 削除" title="Not signed in">
        <Note>Sign in to the account you want to delete.</Note>
        <div><LinkButton to={{ name: 'account' }}>Go to account</LinkButton></div>
      </AccountPage>
    );
  }

  const run = async () => {
    setConfirming(false);
    setError(null);
    const result = await deleteAccountNow(password, setStep);
    setPassword('');
    if (!result.ok) {
      setStep(null);
      setError(result.message);
      return;
    }
    setDone(deletionDoneMessage(result.deviceCleared));
  };

  return (
    <AccountPage label="Delete account · 削除" title="Delete your account" intro="This cannot be undone.">
      <Card title="What is deleted">
        <p className="body secondary">{DELETION_SERVER_SENTENCE}</p>
        <p className="body secondary">{deletionDeviceSentence({ userId: session?.userId ?? null, owner, hasPrivateCopy })}</p>
        <p className="body secondary">{DELETION_OTHER_DEVICES_SENTENCE}</p>
      </Card>
      <Note title="Before you go">If you only want to stop syncing, turn sync off on the Account page instead. If you want to use another account on this computer, sign out.</Note>
      <AccountForm onSubmit={() => { if (password && !working) setConfirming(true); }} label="Confirm with your password">
        {error ? <Banner kind="error">{error}</Banner> : null}
        {working ? <Banner kind="notice">{deletionStepLabel(step) ?? 'Working…'}</Banner> : null}
        <TextField label="Current password" secret autoComplete="current-password" value={password} disabled={working}
          onValue={(v) => { setPassword(v); setError(null); }}
          hint="Asked again so that nobody else using this computer can delete your account." />
        <div className="row-actions">
          <button type="submit" className="btn btn--danger" disabled={!password || switching || working}><span>{working ? 'Deleting…' : 'Delete my account'}</span></button>
          <Button variant="quiet" icon="close" disabled={working} onClick={goBack}>Keep my account</Button>
        </div>
      </AccountForm>
      <ConfirmDialog open={confirming} title="Delete your account?" destructive confirm="Delete account"
        body="This cannot be undone. Your account and everything synced to it are deleted permanently."
        onConfirm={() => void run()} onCancel={() => setConfirming(false)} />
    </AccountPage>
  );
}
