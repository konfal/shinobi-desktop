import { useEffect, useState } from 'react';

import { disableSync, enableSync, guestHasData, syncNow, useSync } from '@/features/account/syncRuntime';
import { describeSync, type SyncTone } from '@/features/account/ui/syncModel';
import { FIRST_SYNC_PROMPT, firstSyncNeedsChoice, TURN_OFF_PROMPT } from '@/features/account/ui/syncPrompts';

import { Button } from '../../ui/Button';
import { ChoiceDialog } from '../../ui/Dialog';
import { Icon, type IconName } from '../../ui/Icon';

import { Banner } from './kit';

const TONE: Record<SyncTone, IconName> = { neutral: 'info', good: 'check', busy: 'clock', warning: 'info' };

/** Re-renders once a minute, so "Last synced 5 minutes ago" stays true. */
function useMinuteClock(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

/**
 * Cloud sync on the Account screen (mobile ui/SyncPanel.tsx): the same state
 * model, sentences (syncModel.ts) and questions (syncPrompts.ts), as a card.
 * Quiet by design: a status line and a sentence, counts only when something
 * is waiting, and every problem says what happens next.
 */
export function SyncPanel() {
  const overview = useSync();
  const now = useMinuteClock();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState<'first' | 'off' | null>(null);

  if (!overview.available) return null;
  const d = describeSync(overview, now);
  const working = busy || overview.switching || overview.phase === 'starting' || overview.phase === 'syncing';

  const turnOn = (choice: 'merge' | 'separate') => {
    setAsking(null);
    setBusy(true);
    setError(null);
    void enableSync(choice).then((r) => {
      setBusy(false);
      if (!r.ok) setError(r.message);
    });
  };

  const askFirst = () => {
    if (!firstSyncNeedsChoice({ hasPrivateCopy: overview.hasPrivateCopy, guestHasData: guestHasData() })) { turnOn('merge'); return; }
    setAsking('first');
  };

  const turnOff = () => {
    setAsking(null);
    setBusy(true);
    void disableSync().finally(() => setBusy(false));
  };

  const runNow = () => {
    setBusy(true);
    setError(null);
    void syncNow().finally(() => setBusy(false));
  };

  const facts: [string, string][] = [];
  if (overview.enabled) {
    facts.push(['Last synced', overview.lastSyncAt ? new Date(overview.lastSyncAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Not yet']);
    facts.push(['Waiting to upload', overview.pending ? String(overview.pending) : 'Nothing']);
    if (overview.failed) facts.push(['Refused by the server', String(overview.failed)]);
    if (overview.conflicts) facts.push(['Journal documents to decide', String(overview.conflicts)]);
  }

  return (
    <section className="acct-card sync-panel" aria-labelledby="sync-title" data-tone={d.tone}>
      <div className="sync-panel__head">
        <span className="sync-panel__icon" aria-hidden="true">
          {working ? <span className="sync-spinner" /> : <Icon name={TONE[d.tone]} size={18} />}
        </span>
        <div className="sync-panel__text">
          <span className="label muted">Cloud sync · 同期</span>
          <h2 className="subheading" id="sync-title" aria-live="polite">{d.title}</h2>
        </div>
      </div>
      <p className="small secondary">{d.detail}</p>

      {facts.length ? (
        <dl className="sync-panel__facts">
          {facts.map(([k, v]) => <div key={k}><dt className="caption muted">{k}</dt><dd className="small">{v}</dd></div>)}
        </dl>
      ) : null}

      {error ? <Banner kind="error">{error}</Banner> : null}

      <div className="row-actions">
        {!overview.enabled
          ? <Button icon="merge" disabled={working} onClick={askFirst}>{overview.owner && overview.owner === overview.userId ? 'Turn sync back on' : 'Turn on sync'}</Button>
          : (
            <>
              {d.canSyncNow ? <Button icon="history" variant="ghost" disabled={working} onClick={runNow}>{busy ? 'Syncing…' : 'Sync now'}</Button> : null}
              <Button icon="close" variant="quiet" disabled={working} onClick={() => setAsking('off')}>Turn off sync</Button>
            </>
          )}
      </div>

      <p className="caption muted">
        What syncs: reading progress, saved records, Manga Archive bookmarks, Academy, learning and investigation progress, and the whole Journal with its pictures.
        Recent searches, recently opened lists and display preferences stay on this computer.
      </p>

      <ChoiceDialog open={asking === 'first'} title={FIRST_SYNC_PROMPT.title} body={FIRST_SYNC_PROMPT.body} onCancel={() => setAsking(null)}
        choices={FIRST_SYNC_PROMPT.actions.map((a) => ({ label: a.label, onChoose: () => turnOn(a.choice) }))} />
      <ChoiceDialog open={asking === 'off'} title={TURN_OFF_PROMPT.title} body={TURN_OFF_PROMPT.body} onCancel={() => setAsking(null)}
        choices={[{ label: TURN_OFF_PROMPT.actions[0]!.label, destructive: true, onChoose: turnOff }]} />
    </section>
  );
}
