import { useEffect } from 'react';

import { signOut, useAccount } from '@/features/account/auth';
import { useAccountProfile } from '@/features/account/runtime';
import { memberSince } from '@/features/account/ui/avatarModel';

import { Link } from '../../router/router';
import { Button, LinkButton } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { LoadingState } from '../../ui/States';

import { AccountAvatar, AccountPage, Banner, Card, Note } from './kit';
import { SyncPanel } from './SyncPanel';
import { useSignOut } from './useSignOut';

/**
 * The account's front door (mobile AccountHomeScreen), reached from the
 * sidebar's "Account & sync". It shows whichever of these is true:
 * - accounts unavailable in this build → why, and that nothing is lost;
 * - a guest → what an account is for, and the two ways in;
 * - signed in but not verified → the way to finish;
 * - signed in → the private profile, cloud sync (opt-in) and settings.
 * A guest is never pressed to sign up.
 */
export function AccountHomeScreen() {
  const phase = useAccount((s) => s.phase);
  const reason = useAccount((s) => s.unavailableReason);
  const session = useAccount((s) => s.session);
  const busy = useAccount((s) => s.busy);

  if (phase === 'loading') return <div className="page page--narrow"><LoadingState label="Opening your account" kanji="身" /></div>;

  if (phase === 'unavailable') {
    return (
      <AccountPage label="Account · 身元" title="Account" intro="You’re using SHINOBI as a guest. Your progress and Journal stay on this computer.">
        <Note title="Sign-in and sync are unavailable">{reason ?? 'This installation does not include account access.'}</Note>
      </AccountPage>
    );
  }

  if (phase === 'guest' || !session) return <GuestView />;

  if (!session.emailConfirmed) {
    return (
      <AccountPage label="Account · 身元" title="Check your email" intro={`An email was sent to ${session.email ?? 'your address'}. Confirm your address to finish creating your account.`}>
        <div className="row-actions">
          <LinkButton to={{ name: 'account-verify' }}>Continue</LinkButton>
          <Button variant="quiet" icon="close" disabled={busy} onClick={() => void signOut()}>Sign out</Button>
        </div>
      </AccountPage>
    );
  }

  return <SignedInView />;
}

function GuestView() {
  return (
    <AccountPage
      label="Account · 身元"
      title="Your SHINOBI account"
      intro="Everything in SHINOBI works without an account, and always will. An account gives you a private profile and, if you turn sync on, keeps your progress, bookmarks and Journal on every device you sign in on — this computer and your phone."
    >
      <Card>
        <div className="acct-hero">
          <span className="seal" aria-hidden="true">身</span>
          <div className="acct-stack acct-stack--tight">
            <p className="bodyStrong">Same account as the SHINOBI app on your phone</p>
            <p className="small secondary">Sign in with the email and password you use there, or create an account here and use it on both.</p>
          </div>
        </div>
        <div className="row-actions">
          <LinkButton to={{ name: 'account-sign-in' }}>Sign in</LinkButton>
          <LinkButton to={{ name: 'account-sign-up' }} variant="ghost">Create an account</LinkButton>
        </div>
      </Card>
      <Note title="Private by design">Your profile is visible to you alone. There are no followers, no public pages and no activity feed.</Note>
      <Note title="Your data stays yours">Signing in changes nothing on this computer until you turn on sync, and you choose then whether this computer’s progress and Journal join your account.</Note>
    </AccountPage>
  );
}

function SignedInView() {
  const session = useAccount((s) => s.session)!;
  const notice = useAccount((s) => s.notice);
  const { profile, loading, error, load, freshenAvatarUrl } = useAccountProfile();
  const signOutFlow = useSignOut();

  useEffect(() => {
    if (!profile && !loading) void load();
    else void freshenAvatarUrl();
    // Once per identity; `load` keeps its own guard against a stale answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.userId]);

  const since = memberSince(profile?.createdAt);

  const identity = (
    <Card>
      <div className="acct-identity">
        <AccountAvatar size={72} />
        <div className="acct-stack acct-stack--tight">
          <p className="heading">{profile?.username ?? (loading ? 'Loading your profile…' : 'Signed in')}</p>
          <p className="small secondary">{session.email}</p>
          {since ? <p className="caption muted">Member since {since}</p> : null}
        </div>
      </div>
      {notice && !error ? <Banner kind="notice">{notice}</Banner> : null}
      {error ? <Banner kind="error">{error}</Banner> : null}
      {error ? <div><Button variant="ghost" onClick={() => void load()}>Try again</Button></div> : null}
      <div className="settings-links">
        <Link to={{ name: 'account-settings' }} className="settings-link">
          <span><span className="bodyStrong">Profile & settings</span><span className="caption muted">Username, picture, email, password, delete account</span></span>
          <Icon name="arrow" size={16} />
        </Link>
      </div>
      <div className="row-actions">
        <Button variant="quiet" icon="close" disabled={signOutFlow.busy} onClick={signOutFlow.ask}>{signOutFlow.busy ? 'Signing out…' : 'Sign out'}</Button>
      </div>
    </Card>
  );

  return (
    <AccountPage label="Account · 身元" title={profile?.username ?? 'Your account'} aside={identity} narrow={false}>
      <SyncPanel />
      <Note title="How sync decides">
        Reading progress keeps the furthest point; saved records and bookmarks keep the latest add or removal; discoveries and explored chapters only grow; a Journal document edited on two devices keeps both versions until you choose.
      </Note>
      {signOutFlow.dialog}
    </AccountPage>
  );
}
