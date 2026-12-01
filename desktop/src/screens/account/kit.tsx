import { useEffect, useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from 'react';

import { useAccount } from '@/features/account/auth';
import { useAccountProfile } from '@/features/account/runtime';
import { avatarVisual } from '@/features/account/ui/avatarModel';

import { Icon } from '../../ui/Icon';
import { EditorialLabel } from '../../ui/Editorial';

/**
 * Desktop account kit: the pieces every account screen is built from, in the
 * desktop's own identity (page head with the editorial label, settings cards,
 * notices, the blue accent) rather than the phone's stacked layout. The
 * screens use the shared account logic only (features/account/*): this file
 * draws, it decides nothing.
 */

export function AccountPage({ label, title, intro, children, aside, narrow = true }: {
  label: string; title: string; intro?: ReactNode; children: ReactNode; aside?: ReactNode; narrow?: boolean;
}) {
  return (
    <div className={`page ${narrow && !aside ? 'page--narrow' : ''} acct-page`}>
      <header className="page-head">
        <EditorialLabel>{label}</EditorialLabel>
        <h1 className="title">{title}</h1>
        {intro ? <p className="body secondary page-head__lead">{intro}</p> : null}
      </header>
      {aside ? (
        <div className="acct-columns">
          <div className="acct-stack">{children}</div>
          <aside className="acct-stack acct-aside">{aside}</aside>
        </div>
      ) : <div className="acct-stack">{children}</div>}
    </div>
  );
}

/** A form: Enter submits, as it does in every desktop dialog. */
export function AccountForm({ onSubmit, children, label }: { onSubmit: () => void; children: ReactNode; label?: string }) {
  const submit = (e: FormEvent) => { e.preventDefault(); onSubmit(); };
  return <form className="acct-card acct-form" onSubmit={submit} noValidate aria-label={label}>{children}</form>;
}

export function Card({ title, children, id, tone }: { title?: string; children: ReactNode; id?: string; tone?: 'danger' }) {
  const headId = useId();
  return (
    <section className="acct-card" data-tone={tone} aria-labelledby={title ? id ?? headId : undefined}>
      {title ? <h2 className="subheading" id={id ?? headId}>{title}</h2> : null}
      {children}
    </section>
  );
}

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onValue: (value: string) => void;
  error?: string | null;
  hint?: string | null;
  hintTone?: 'muted' | 'good';
  /** A password field with a show/hide toggle. */
  secret?: boolean;
}

export function TextField({ label, value, onValue, error, hint, hintTone = 'muted', secret, id, ...rest }: FieldProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const [shown, setShown] = useState(false);
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className="acct-field" data-invalid={error ? true : undefined}>
      <label className="label muted acct-field__label" htmlFor={inputId}>{label}</label>
      <div className="acct-field__box">
        <input id={inputId} value={value} onChange={(e) => onValue(e.target.value)} type={secret && !shown ? 'password' : rest.type ?? 'text'}
          aria-invalid={error ? true : undefined} aria-describedby={describedBy} spellCheck={false} {...rest} />
        {secret ? (
          <button type="button" className="acct-field__toggle caption" onClick={() => setShown((v) => !v)} aria-pressed={shown}
            aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}>
            <Icon name="eye" size={16} />
          </button>
        ) : null}
      </div>
      {error ? <p className="caption acct-field__error" id={`${inputId}-error`} role="alert">{error}</p>
        : hint ? <p className={`caption ${hintTone === 'good' ? 'acct-field__good' : 'muted'}`} id={`${inputId}-hint`}>{hint}</p> : null}
    </div>
  );
}

export function Banner({ kind, children }: { kind: 'error' | 'notice'; children: ReactNode }) {
  return (
    <p className={`notice acct-banner ${kind === 'error' ? 'notice--error' : ''}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon name={kind === 'error' ? 'info' : 'check'} size={15} />
      <span>{children}</span>
    </p>
  );
}

export function Note({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="acct-note">
      {title ? <p className="bodyStrong">{title}</p> : null}
      <p className="small secondary">{children}</p>
    </div>
  );
}

/** A busy button label: the action's name, then a short "…ing" while it runs. */
export function busyLabel(busy: boolean, label: string, working = 'Working…'): string {
  return busy ? working : label;
}

/* ------------------------------------------------------------------ */
/* Avatar                                                               */
/* ------------------------------------------------------------------ */

/**
 * The signed-in user's picture, initial, or the guest figure — the same
 * decision as every avatar on the phone (avatarModel.ts). A picture that fails
 * to load (its short-lived signed URL expired) is signed again, at most once a
 * minute, and the initial is shown meanwhile.
 */
export function AccountAvatar({ size = 40, preview }: { size?: number; preview?: string | null }) {
  const session = useAccount((s) => s.session);
  const signedIn = useAccount((s) => s.isActive());
  const profile = useAccountProfile((s) => s.profile);
  const avatarUrl = useAccountProfile((s) => s.avatarUrl);
  const freshen = useAccountProfile((s) => s.freshenAvatarUrl);
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => { setFailed(null); }, [avatarUrl]);
  const v = avatarVisual({ signedIn: signedIn || !!preview, username: profile?.username ?? null, email: session?.email ?? null, avatarUrl: preview ?? avatarUrl, failedUrl: failed });
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  if (v.kind === 'image') {
    return <img className="acct-avatar" style={style} src={v.uri} alt={v.label}
      onError={() => { setFailed(v.uri); if (!preview) void freshen(true); }} />;
  }
  if (v.kind === 'initial') return <span className="acct-avatar acct-avatar--initial" style={style} role="img" aria-label={v.label}>{v.initial}</span>;
  return <span className="acct-avatar acct-avatar--guest" style={style} role="img" aria-label={v.label}><Icon name="profile" size={Math.round(size * 0.5)} /></span>;
}
