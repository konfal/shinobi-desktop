import { useEffect, useState } from 'react';

import { useContentStore } from '@/database/contentStore';
import { arcFor, PARTS, titleFor, TOTAL_CHAPTERS } from '@/database/manga/catalog';
import { getVisibleEntity, type AnyEntity } from '@/database/repository';
import type { AnimeSeries } from '@/database/types';
import { describeProgress } from '@/features/spoilers/spoilers';
import { updateActions, useUpdates } from '@/features/updates/store';
import { remoteConfigured } from '@/services/content/sync';
import { useUser } from '@/store/user';
import { narutoProtected } from '@/universe/access';
import { useUniverse } from '@/universe/store';

import { keyOf } from '../lib/entities';
import { statusLine } from '../lib/updateView';
import { inTauri } from '../platform/window';
import { PreferencesButton, StudioConnection } from './PressControls';
import { Button } from '../ui/Button';
import { Link } from '../router/router';
import { EditorialLabel, SectionHeader } from '../ui/Editorial';
import { EntityRow } from '../ui/EntityCard';
import { Icon } from '../ui/Icon';
import { EmptyState } from '../ui/States';

/** Episode ranges for the two series, as the anime gate data uses them. */
const EPISODES: Record<AnimeSeries, number> = { naruto: 220, shippuden: 500 };
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n)));

export function SettingsScreen() {
  const boruto = useUniverse(s => s.session === 'boruto');
  return (
    <div className="page page--narrow">
      <header className="page-head">
        <EditorialLabel>Settings · 設定</EditorialLabel>
        <h1 className="title">Settings</h1>
        <p className="body secondary page-head__lead">
          Spoiler protection, app updates and this computer. First, tell SHINOBI how far you are. Every screen — records, search, images, suggestions — hides what comes later.
          The same rule as on your phone; this computer keeps its own setting.
        </p>
      </header>
      <SpoilerEditor />
      <section className="settings-card" aria-labelledby="press-settings">
        <div>
          <h2 className="subheading" id="press-settings">{boruto ? 'Boruto Press' : 'SHINOBI Press'}</h2>
          <p className="small secondary">Choose news alerts, release reminders and quiet hours for this computer.</p>
        </div>
        <PreferencesButton />
      </section>
      {import.meta.env.DEV && <StudioConnection />}
      <SavedList />
      <AppUpdatesCard />
      <About />
    </div>
  );
}

function SpoilerEditor() {
  const progress = useUser((s) => s.progress);
  const position = useUser((s) => s.position);
  const setProgress = useUser((s) => s.setProgress);
  // The shared store action (phone: NarutoSpoilerControls): turning protection off keeps the reader's place.
  const choose = useUser((s) => s.chooseSpoilerMode);
  // Each series keeps its own episode, as on the phone.
  const chooseMedium = useUser((s) => s.chooseMedium);
  const on = narutoProtected(progress);

  return (
    <section className="settings-card" aria-labelledby="sp-title">
      <div className="settings-card__head">
        <h2 className="subheading" id="sp-title">How far are you?</h2>
        <span className="spoiler-chip" data-mode={progress.mode}><Icon name={progress.mode === 'full' ? 'eye' : 'lock'} size={15} />{describeProgress(progress)}</span>
      </div>
      <div className="segmented" role="radiogroup" aria-label="Follow the story by">
        {([['manga', 'Manga'], ['anime', 'Anime'], ['full', 'Protection off']] as const).map(([m, label]) => (
          <button key={m} type="button" role="radio" aria-checked={progress.mode === m} className="segmented__item" onClick={() => choose(m)}>{label}</button>
        ))}
      </div>
      {progress.mode === 'manga' ? <MangaPicker chapter={progress.chapter} onCommit={(chapter) => setProgress({ mode: 'manga', chapter })} /> : null}
      {progress.mode === 'anime' ? <AnimePicker series={progress.series} episode={progress.episode} onSeries={chooseMedium} onCommit={(series, episode) => setProgress({ mode: 'anime', series, episode })} /> : null}
      {progress.mode === 'full' ? (
        <>
          <p className="notice notice--warn"><Icon name="eye" size={15} />Everything is visible — including the ending, and facts whose reveal point is not yet verified.</p>
          <p className="caption muted">Your place is kept ({describeProgress(position)}): turning protection back on returns you there. Nothing is marked as read.</p>
        </>
      ) : null}
      {progress.mode === 'anime' ? (
        <p className="caption muted">Anime readers only see facts whose anime placement is known; anything not yet placed stays hidden, as on mobile.</p>
      ) : null}
      <div className="settings-boruto" role="note">
        <span className="label">Boruto universe</span>
        <p className="caption">
          {on
            ? 'Boruto continues after the end of Naruto and reveals how it ends, so it opens only with Naruto protection off. While protection is on, Boruto stays closed; your Boruto progress and the place you left it are kept.'
            : 'Naruto protection is off, so Boruto can open. Boruto keeps its own spoiler settings for its anime, manga and Two Blue Vortex.'}
        </p>
      </div>
    </section>
  );
}

function MangaPicker({ chapter, onCommit }: { chapter: number; onCommit: (n: number) => void }) {
  const [draft, setDraft] = useState(chapter);
  useEffect(() => { setDraft(chapter); }, [chapter]);
  const commit = (n: number) => { const v = clamp(n, 1, TOTAL_CHAPTERS); setDraft(v); if (v !== chapter) onCommit(v); };
  const arc = arcFor(draft);
  const title = titleFor(draft).title;
  const part = arc ? PARTS.find((p) => p.id === arc.part) : undefined;
  return (
    <div className="picker">
      <div className="picker__row">
        <label className="picker__label label muted" htmlFor="sp-chapter">Up to chapter</label>
        <input id="sp-chapter" className="number-input" type="number" min={1} max={TOTAL_CHAPTERS} value={draft}
          onChange={(e) => setDraft(Number(e.target.value) || 1)}
          onBlur={() => commit(draft)} onKeyDown={(e) => { if (e.key === 'Enter') commit(draft); }} />
        <span className="caption muted">{`of ${TOTAL_CHAPTERS}`}</span>
      </div>
      <input className="range" type="range" min={1} max={TOTAL_CHAPTERS} value={draft} aria-label="Chapter"
        onChange={(e) => setDraft(Number(e.target.value))}
        onPointerUp={() => commit(draft)} onKeyUp={() => commit(draft)} />
      <p className="small secondary picker__where">
        {`Chapter ${draft}${title ? ` — ${title}` : ''}`}
        {arc ? <span className="caption muted">{`${arc.title}${part ? ` · ${part.label}` : ''}`}</span> : null}
      </p>
    </div>
  );
}

function AnimePicker({ series, episode, onSeries, onCommit }: { series: AnimeSeries; episode: number; onSeries: (s: AnimeSeries) => void; onCommit: (s: AnimeSeries, e: number) => void }) {
  const [draft, setDraft] = useState(episode);
  useEffect(() => { setDraft(episode); }, [episode]);
  const max = EPISODES[series];
  const commit = (n: number) => { const v = clamp(n, 1, max); setDraft(v); if (v !== episode) onCommit(series, v); };
  return (
    <div className="picker">
      <div className="picker__row">
        <label className="picker__label label muted" htmlFor="sp-series">Series</label>
        <select id="sp-series" className="select" value={series} onChange={(e) => onSeries(e.target.value as AnimeSeries)}>
          <option value="naruto">Naruto</option>
          <option value="shippuden">Naruto Shippūden</option>
        </select>
        <label className="picker__label label muted" htmlFor="sp-episode">Up to episode</label>
        <input id="sp-episode" className="number-input" type="number" min={1} max={max} value={draft}
          onChange={(e) => setDraft(Number(e.target.value) || 1)}
          onBlur={() => commit(draft)} onKeyDown={(e) => { if (e.key === 'Enter') commit(draft); }} />
      </div>
      <input className="range" type="range" min={1} max={max} value={draft} aria-label="Episode"
        onChange={(e) => setDraft(Number(e.target.value))} onPointerUp={() => commit(draft)} onKeyUp={() => commit(draft)} />
    </div>
  );
}

function SavedList() {
  const progress = useUser((s) => s.progress);
  const saved = useUser((s) => s.saved);
  const toggleSaved = useUser((s) => s.toggleSaved);
  const items = saved.map((r) => ({ r, e: getVisibleEntity(r, progress) })).filter((x): x is { r: typeof x.r; e: AnyEntity } => !!x.e);
  const withheld = saved.length - items.length;
  return (
    <section className="settings-section" aria-labelledby="saved-head">
      <SectionHeader kanji="蔵" title="Saved records" id="saved-head"
        caption={withheld ? `${withheld} more ${withheld === 1 ? 'is' : 'are'} hidden at your current setting and will reappear when you reach ${withheld === 1 ? 'it' : 'them'}.` : undefined} />
      {items.length ? (
        <ul className="saved-list">
          {items.map(({ r, e }) => (
            <li key={keyOf(e)} className="saved-list__row">
              <EntityRow entity={e} />
              <Button variant="quiet" icon="trash" onClick={() => toggleSaved(r)} aria-label={`Remove ${e.name} from saved`}>Remove</Button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState kanji="蔵" title={saved.length ? 'Your saved records are hidden right now' : 'Nothing saved yet'}>
          {saved.length ? 'They lie beyond your current spoiler setting.' : 'Use Save on any record or on Today’s discovery to keep it here.'}
        </EmptyState>
      )}
    </section>
  );
}

/** The app's own version and updates (not the archive's content updates, which are below). */
function AppUpdatesCard() {
  const state = useUpdates();
  const [version, setVersion] = useState<string | null>(null);
  useEffect(() => {
    if (!inTauri()) return;
    let live = true;
    void import('@tauri-apps/api/app').then(({ getVersion }) => getVersion()).then((v) => { if (live) setVersion(v); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const busy = state.phase === 'checking' || state.phase === 'downloading' || state.phase === 'installing';
  const pct = state.phase === 'downloading' && state.progress !== null ? Math.round(state.progress * 100) : null;
  return (
    <section className="settings-card" aria-labelledby="app-updates-title">
      <div className="settings-card__head">
        <h2 className="subheading" id="app-updates-title">App updates</h2>
        <span className="caption muted">{version ? `SHINOBI Desktop ${version}` : inTauri() ? 'SHINOBI Desktop' : 'Browser preview'}</span>
      </div>
      <div className="update-card__row">
        <p className="small secondary" role="status" aria-live="polite">{statusLine(state)}</p>
        {state.phase === 'disabled' ? null : (
          <div className="update-card__actions">
            {state.phase === 'available' || ((state.phase === 'failed' || state.phase === 'offline') && state.update) ? (
              <Button onClick={() => void updateActions.download()}>Download and install</Button>
            ) : null}
            {state.phase === 'ready' ? <Button onClick={() => void updateActions.restart()}>Restart to update</Button> : null}
            <Button variant="ghost" disabled={busy} onClick={() => void updateActions.checkNow()}>Check now</Button>
          </div>
        )}
      </div>
      {state.phase === 'downloading' ? (
        <div className="update-card__bar" role="progressbar" aria-label="Download progress" aria-valuemin={0} aria-valuemax={100}
          aria-valuenow={pct ?? undefined} data-indeterminate={pct === null || undefined}>
          <span style={pct === null ? undefined : { width: `${pct}%` }} />
        </div>
      ) : null}
      {state.update?.notes && (state.phase === 'available' || state.phase === 'ready') ? (
        <p className="small secondary update-notice__body">{state.update.notes}</p>
      ) : null}
      <p className="caption muted">Updates come only from SHINOBI’s official releases and are installed only after their digital signature checks out. Your saved data is kept.</p>
    </section>
  );
}

function About() {
  const { version, source, publishedAt } = useContentStore();
  const sourceLabel = source === 'bundled' ? 'Bundled with the app' : source === 'cache' ? 'A downloaded update (saved on this computer)' : 'Latest published update';
  return (
    <section className="settings-section" aria-labelledby="about-head">
      <SectionHeader kanji="計" title="This computer" id="about-head" />
      <dl className="facts facts--wide">
        <div className="facts__row"><dt className="label muted">Archive</dt><dd>{`${sourceLabel} · version ${version}`}<span className="caption muted facts__q">{`Published ${new Date(publishedAt).toLocaleDateString()}`}</span></dd></div>
        <div className="facts__row"><dt className="label muted">Archive updates</dt><dd>{remoteConfigured ? 'Checks for published archive updates in the background' : 'Not configured — this build uses the bundled archive only'}</dd></div>
        <div className="facts__row"><dt className="label muted">Your data</dt><dd>Spoiler setting, saved and recently viewed records and the Journal are stored on this computer. Sign in and turn on sync in Account &amp; sync to keep them in your account and on your phone; until then nothing leaves this computer.</dd></div>
        <div className="facts__row"><dt className="label muted">Runtime</dt><dd>{inTauri() ? 'SHINOBI Desktop (Tauri)' : 'Browser preview (development)'}</dd></div>
      </dl>
      <div className="settings-links">
        <Link to={{ name: 'account' }} className="settings-link">
          <span><span className="bodyStrong">Account &amp; sync</span><span className="caption muted">Sign in, your private profile and cloud sync with your phone (optional)</span></span>
          <Icon name="arrow" size={16} />
        </Link>
        <Link to={{ name: 'journal' }} className="settings-link">
          <span><span className="bodyStrong">Journal</span><span className="caption muted">Your library, collections, investigations, writing and backups</span></span>
          <Icon name="arrow" size={16} />
        </Link>
        <Link to={{ name: 'diagnostics' }} className="settings-link">
          <span><span className="bodyStrong">Device report</span><span className="caption muted">Performance checks and app details for testing on this computer</span></span>
          <Icon name="arrow" size={16} />
        </Link>
      </div>
    </section>
  );
}
