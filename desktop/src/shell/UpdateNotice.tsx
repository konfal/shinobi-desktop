import { useEffect, useState } from 'react';

import { updateActions, useUpdates } from '@/features/updates/store';

import { noticeView, type NoticeAction } from '../lib/updateView';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

const LABELS: Record<NoticeAction, string> = {
  install: 'Download and install',
  retry: 'Try again',
  restart: 'Restart now',
  later: 'Later',
  dismiss: 'Dismiss',
};

/**
 * The desktop's update notice: a quiet card in the bottom-right corner, never
 * a modal. It names the version, summarizes what changed, shows download
 * progress, and installs only when the person says so.
 */
export function UpdateNotice() {
  const state = useUpdates();
  const view = noticeView(state);
  // "Dismiss" on a failure hides it until the state changes (the next attempt).
  const [dismissed, setDismissed] = useState<string | null>(null);
  const failureKey = state.phase === 'failed' || state.phase === 'offline' ? `${state.phase}:${state.update?.id}:${state.message}` : null;
  useEffect(() => { if (!failureKey) setDismissed(null); }, [failureKey]);

  if (!view || (failureKey && dismissed === failureKey)) return null;

  const run = (a: NoticeAction) => {
    if (a === 'install' || a === 'retry') void updateActions.download();
    else if (a === 'restart') void updateActions.restart();
    else if (a === 'later') void updateActions.later();
    else setDismissed(failureKey);
  };

  const pct = typeof view.progress === 'number' ? Math.round(view.progress * 100) : null;
  return (
    <aside className="update-notice" data-tone={view.tone} role="status" aria-live="polite" aria-label="App update">
      <div className="update-notice__head">
        <Icon name={view.tone === 'warn' ? 'info' : 'spark'} size={16} />
        <p className="bodyStrong">{view.title}</p>
      </div>
      {view.body ? <p className="small secondary update-notice__body">{view.body}</p> : null}
      {view.progress !== undefined ? (
        <div className="update-notice__bar" role="progressbar" aria-label="Download progress" aria-valuemin={0} aria-valuemax={100}
          aria-valuenow={pct ?? undefined} data-indeterminate={pct === null || undefined}>
          <span style={pct === null ? undefined : { width: `${pct}%` }} />
        </div>
      ) : null}
      {view.actions.length ? (
        <div className="update-notice__actions">
          {view.actions.map((a, i) => (
            <Button key={a} variant={i === 0 ? 'primary' : 'quiet'} onClick={() => run(a)}>{LABELS[a]}</Button>
          ))}
        </div>
      ) : null}
    </aside>
  );
}
