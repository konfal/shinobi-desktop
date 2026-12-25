import { ChapterDiscovery } from '../chapters/Discovery';
import { useEffect, useMemo, useState } from 'react';

import { BORUTO_CATALOGUE } from '@/boruto/content/catalogue';
import { chapterMatches, libraryQuery } from '@/boruto/content/chapters/discovery';
import { archive, CATEGORY_LABEL, CONTENT_CATEGORIES, openEntry as visibleEntry, searchBoruto, SOURCE_LABEL, type ContentCategory } from '@/boruto/content/repository';
import type { BorutoEntry, BorutoSource } from '@/boruto/content/schema';
import { BORUTO_LIMITS, describeBorutoProgress, MANGA_VOLUMES, volumeOf } from '@/boruto/content/spoilers';
import { COMPLETE_AT } from '@/boruto/progressModel';
import { useBoruto, useBorutoQueries } from '@/boruto/store';
import { searchDocs } from '@/database/repository';
import { useAccount } from '@/features/account/auth';
import { useAccountProfile } from '@/features/account/runtime';
import { kindLabels, search as narutoSearch } from '@/features/search/search';
import { musicQuery } from '@/features/soundtracks/library';
import { useUser } from '@/store/user';

import { Link } from '../../router/router';
import { recordRoute, type Route } from '../../router/routes';
import { AccountAvatar } from '../../screens/account/kit';
import { SoundtracksLink } from '../../soundtracks/Soundtracks';
import { Icon } from '../../ui/Icon';
import { ChapterLine } from '../chapters/Peek';
import { switchUniverse } from '../universe';
import { EntryRow } from '../ui/Cards';
import { BEmpty, BLinkButton, Chip, PageHead, Panel, SectionHeader } from '../ui/Kit';
import { SearchField } from '../ui/SearchField';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

const CATEGORIES: readonly ContentCategory[] = ['characters', 'abilities', 'organizations', 'clans', 'places', 'events', 'teams', 'artifacts'];
const SOURCES: BorutoSource[] = ['manga', 'anime', 'tbv'];

/**
 * Search in the Boruto universe (phone: SearchScreen). Boruto records come
 * first under the Boruto spoiler settings; "Both universes" adds the Naruto
 * archive through the app's own search, under the Naruto reader's setting.
 * A shared person appears once, in their Boruto-era record. Results stand
 * in two columns on the desktop: Boruto, then Naruto beside it.
 */
export function BorutoSearch({ initial }: { initial?: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const recent = useBorutoQueries();
  const pushSearch = useBoruto((s) => s.pushSearch);
  const narutoProgress = useUser((s) => s.progress);
  const [q, setQ] = useState<string>(() => history.state?.borutoSearch?.q ?? initial ?? '');
  const [category, setCategory] = useState<ContentCategory | undefined>(() => history.state?.borutoSearch?.category);
  const [source, setSource] = useState<BorutoSource | undefined>(() => history.state?.borutoSearch?.source);
  const [both, setBoth] = useState<boolean>(() => history.state?.borutoSearch?.both ?? false);

  const hits = useMemo(() => searchBoruto(q, spoilers, { category, source }), [q, spoilers, category, source]);
  const allowChapters = !category && (!source || source === 'manga' || source === 'tbv');
  const music = musicQuery(q);
  const showLibrary = allowChapters && libraryQuery(q);
  const chapters = useMemo(() => allowChapters ? chapterMatches(q, spoilers, source) : [], [q, spoilers, allowChapters, source]);
  const naruto = useMemo(() => {
    if (!both || q.trim().length < 2) return [];
    const shared = new Set(hits.filter((h) => h.entry.canonical).map((h) => `${h.entry.canonical!.kind}:${h.entry.canonical!.id}`));
    return narutoSearch(searchDocs(), q, narutoProgress, 20).filter((h) => !shared.has(`${h.doc.ref.kind}:${h.doc.ref.id}`));
  }, [both, q, hits, narutoProgress]);
  const typed = !!q.trim();

  return (
    <div className="b-page b-page--reading" onClickCapture={e => {
      if (e.target instanceof Element && e.target.closest('a')) {
        history.replaceState({ ...history.state, borutoSearch: { q, category, source, both } }, '');
      }
    }}>
      <PageHead eyebrow="Search · 検索" title="Boruto universe">
        <SearchField value={q} onChange={setQ} onSubmit={() => pushSearch(q)} autoFocus placeholder="Kawaki, Karma, カワキ, chapter 12…" label="Search the Boruto universe" />
        <div className="b-chips" role="group" aria-label="Narrow the search">
          <Chip label="Both universes" selected={both} onClick={() => setBoth((v) => !v)} />
          <span className="b-chips__sep" aria-hidden="true" />
          {SOURCES.map((s) => <Chip key={s} label={SOURCE_LABEL[s]} selected={source === s} onClick={() => setSource(source === s ? undefined : s)} />)}
          <span className="b-chips__sep" aria-hidden="true" />
          {CATEGORIES.map((k) => <Chip key={k} label={CATEGORY_LABEL[k]} selected={category === k} onClick={() => setCategory(category === k ? undefined : k)} />)}
        </div>
      </PageHead>

      {music ? <SoundtracksLink /> : null}
      {!typed ? (
        recent.length ? (
          <section aria-labelledby="b-recent" className="b-stack">
            <h2 className="b-label b-muted" id="b-recent">Recent</h2>
            <div className="b-chips">{recent.map((r) => <Chip key={r} label={r} selected={false} onClick={() => setQ(r)} />)}</div>
          </section>
        ) : <BEmpty kanji="探" title="Search the Boruto archive" body="Names, aliases and Japanese names. Entries beyond your progress are never searched." />
      ) : (
        <div className="b-searchcols" data-both={both || undefined} role="status" aria-live="polite">
          <div className="b-stack" style={{ gap: 28 }}>
            {showLibrary && <ChapterDiscovery compact />}
            {chapters.length ? (
              <section className="b-stack" aria-label={`Manga chapters, ${chapters.length}`}>
                <h2 className="b-label b-muted">Manga chapters · {chapters.length}</h2>
                <ul className="b-chlines">{chapters.map((h) => <li key={h.chapter.id} onClickCapture={() => pushSearch(q)}><ChapterLine chapter={h.chapter} progress={spoilers} /></li>)}</ul>
              </section>
            ) : null}
            {hits.length ? (
              <section className="b-stack" aria-label={`Boruto universe, ${hits.length}`}>
                <h2 className="b-label b-muted">Boruto universe · {hits.length}</h2>
                <div className="b-grid b-grid--rows" onClickCapture={() => pushSearch(q)}>
                  {hits.map((h) => <EntryRow key={h.entry.id} entry={h.entry} note={h.matched !== h.entry.name ? `Matched “${h.matched}”` : undefined} />)}
                </div>
              </section>
            ) : chapters.length || showLibrary || music ? null : (
              <BEmpty kanji="無" title="No Boruto entries match" body={both ? 'Nothing at your progress. See the Naruto results, if any.' : 'Try another spelling, or search both universes.'}
                action={both ? undefined : { label: 'Search both universes', onClick: () => setBoth(true) }} />
            )}
          </div>
          {both ? (
            <section className="b-stack b-searchcols__naruto" aria-label={`Naruto universe, ${naruto.length}`}>
              <h2 className="b-label b-muted">Naruto universe · {naruto.length}</h2>
              {naruto.map((h) => (
                <Link key={`${h.doc.ref.kind}:${h.doc.ref.id}`} to={recordRoute(h.doc.ref)} onClick={() => pushSearch(q)} className="b-cross" aria-label={`${h.doc.title}, Naruto universe`}>
                  <span className="b-cross__kanji" aria-hidden="true" style={{ fontSize: 18 }}>忍</span>
                  <span className="b-stack" style={{ gap: 1, flex: 1, minWidth: 0 }}>
                    <span className="b-mono-sm b-muted">{kindLabels[h.doc.ref.kind]}</span>
                    <span className="b-strong b-clamp1">{h.doc.title}</span>
                    <span className="b-small b-muted b-clamp1">{h.doc.subtitle}</span>
                  </span>
                  <Icon name="arrow" size={14} />
                </Link>
              ))}
              {!naruto.length ? <p className="b-small b-faint">No other Naruto entries at your Naruto spoiler setting.</p> : null}
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

/**
 * Boruto Profile (phone: ProfileScreen). The account is the shared SHINOBI
 * account; spoilers, saved entries, history and completed entries belong
 * to the Boruto universe only and survive switching worlds.
 */
export function BorutoProfile() {
  const spoilers = useBoruto((s) => s.spoilers);
  const saved = useBoruto((s) => s.saved);
  const history = useBoruto((s) => s.history);
  const completed = useBoruto((s) => s.completed);
  const clearHistory = useBoruto((s) => s.clearHistory);
  const savedEntries = useMemo(() => saved.map((id) => visibleEntry(id, spoilers)).filter((e): e is BorutoEntry => !!e), [saved, spoilers]);
  const recent = useMemo(() => history.map((v) => ({ v, e: visibleEntry(v.id, spoilers) })).filter((x) => !!x.e).slice(0, 6) as { v: typeof history[number]; e: BorutoEntry }[], [history, spoilers]);
  const hiddenSaved = saved.length - savedEntries.length;

  return (
    <div className="b-page b-page--reading">
      <PageHead eyebrow="Profile · 記録" title="Your Boruto record" />
      <div className="b-profile__top">
        <AccountCard />
        <button type="button" className="b-switcher" onClick={() => switchUniverse('naruto')} aria-label="Switch to the Naruto universe. Your Boruto progress is kept.">
          <span className="b-switcher__kanji" aria-hidden="true">忍</span>
          <span className="b-stack" style={{ gap: 2, flex: 1 }}>
            <span className="b-mono-sm b-muted">You are in the Boruto universe</span>
            <span className="b-subheading">Switch to Naruto</span>
            <span className="b-small b-muted">Each world keeps its own progress and spoilers.</span>
          </span>
          <span className="b-mono-sm b-faint">Ctrl Shift U</span>
        </button>
      </div>
      <dl className="b-stats">
        <Stat value={history.length} label="Opened" />
        <Stat value={completed.length} label="Completed" />
        <Stat value={saved.length} label="Saved" />
        <Stat value={BORUTO_CATALOGUE.length} label="In archive" />
      </dl>

      <section>
        <SectionHeader index="SPOIL" title="Spoiler protection" kanji="秘" />
        <Link to={b({ screen: 'spoilers' })} className="b-powers" aria-label={`Spoiler protection: ${describeBorutoProgress(spoilers)}. Change`}>
          <Icon name="eye" size={20} className="b-glow" />
          <span className="b-setup__text"><span className="b-strong">{describeBorutoProgress(spoilers)}</span><span className="b-small b-muted">Anime, manga and Two Blue Vortex are tracked separately.</span></span>
          <span className="b-mono-sm b-accent">Change</span>
        </Link>
      </section>

      <div className="b-grid b-grid--two" style={{ gap: 40, alignItems: 'start' }}>
        <section>
          <SectionHeader index="SAVED" title="Saved entries" kanji="栞" />
          {savedEntries.length ? <div className="b-rows">{savedEntries.map((e) => <EntryRow key={e.id} entry={e} />)}</div> : (
            <Panel><BEmpty kanji="栞" title="Nothing saved yet" body="Use Save on any entry to keep it here." /></Panel>
          )}
          {hiddenSaved > 0 ? <p className="b-mono-sm b-faint" style={{ marginTop: 8 }}>{hiddenSaved} saved {hiddenSaved === 1 ? 'entry is' : 'entries are'} hidden at your current spoiler setting</p> : null}
        </section>
        <section>
          <SectionHeader index="TRAIL" title="Reading history" kanji="足跡" action={recent.length ? { label: 'Clear', onClick: clearHistory } : undefined} />
          {recent.length ? <div className="b-rows">{recent.map(({ v, e }) => <EntryRow key={e.id} entry={e} trailing={v.read >= COMPLETE_AT ? 'Read' : `${Math.round(v.read * 100)}%`} />)}</div>
            : <p className="b-small b-muted">Entries you open will appear here.</p>}
        </section>
      </div>
      <div><BLinkButton action={{ label: 'Search the Boruto universe', to: b({ screen: 'search' }) }} variant="ghost" icon="search" /></div>
    </div>
  );
}

function AccountCard() {
  const signedIn = useAccount((s) => s.session != null);
  const username = useAccountProfile((s) => s.profile?.username ?? null);
  return (
    <Link to={signedIn ? { name: 'account' } : { name: 'account-sign-in' }} className="b-account" aria-label={signedIn ? `Account${username ? `, ${username}` : ''}` : 'Sign in or create an account'}>
      <AccountAvatar size={56} />
      <span className="b-stack" style={{ gap: 2, flex: 1 }}>
        <span className="b-heading" style={{ fontSize: 19 }}>{signedIn ? (username ?? 'Your account') : 'Guest reader'}</span>
        <span className="b-small b-muted">{signedIn ? 'One SHINOBI account across both universes' : 'Sign in to keep one account across both universes'}</span>
      </span>
      <Icon name="arrow" size={16} className="b-accent" />
    </Link>
  );
}

const Stat = ({ value, label }: { value: number; label: string }) => <div className="b-stat"><dt className="b-mono-sm b-muted">{label}</dt><dd className="b-title">{value}</dd></div>;

/* ------------------------------------------------------------------ */
/* Spoiler protection                                                  */
/* ------------------------------------------------------------------ */

const ANIME_MARKS = [0, 1, 26, 52, 66, 104, 156, 193, 208, 220, 260, BORUTO_LIMITS.anime];

/**
 * Spoiler protection for the Boruto universe (phone: SpoilerScreen). Anime,
 * manga and Two Blue Vortex are independent; positions are "the last
 * episode/chapter I have finished". The three tracks sit side by side.
 */
export function BorutoSpoilers() {
  const spoilers = useBoruto((s) => s.spoilers);
  const set = useBoruto((s) => s.setSpoilers);
  const seen = useBoruto((s) => s.markSpoilerSetupSeen);
  useEffect(() => { seen(); }, [seen]);
  const counts = useMemo(() => CONTENT_CATEGORIES.reduce((n, k) => { const r = archive({ category: k }, spoilers); return { open: n.open + r.open.length, locked: n.locked + r.locked }; }, { open: 0, locked: 0 }), [spoilers]);

  return (
    <div className="b-page b-page--reading">
      <PageHead eyebrow="Spoiler protection · 秘" title="Your progress" />
      <div className="b-grid b-grid--two" style={{ alignItems: 'stretch' }}>
        <Panel glow>
          <label className="b-switchrow">
            <span className="b-stack" style={{ gap: 2, flex: 1 }}>
              <span className="b-strong">Protect me from spoilers</span>
              <span className="b-small b-muted">{describeBorutoProgress(spoilers)}</span>
            </span>
            <input type="checkbox" role="switch" className="b-switch" checked={spoilers.protection} onChange={(e) => set({ protection: e.target.checked })} aria-label="Spoiler protection" />
          </label>
          <p className="b-mono-sm b-accent">{counts.open} entries visible · {counts.locked} hidden</p>
        </Panel>
        <Link to={{ name: 'settings' }} className="b-dependency" aria-label="Naruto spoiler protection is off, which Boruto requires. Open Naruto spoiler settings.">
          <span className="b-stack" style={{ gap: 2, flex: 1 }}>
            <span className="b-mono-sm b-faint">Naruto spoiler protection · off</span>
            <span className="b-small b-muted">Boruto assumes you know how Naruto ends, so it needs this off. Your Naruto position is kept; these Boruto settings are separate.</span>
          </span>
          <span className="b-mono-sm b-accent">Naruto settings</span>
        </Link>
      </div>
      {spoilers.protection ? (
        <>
          <div className="b-tracks">
            <Track title="Boruto anime" unit="Episode" value={spoilers.anime} max={BORUTO_LIMITS.anime} onChange={(anime) => set({ anime })}
              note="Naruto Next Generations, 293 episodes (2017–2023)."
              marks={ANIME_MARKS.map((n) => ({ label: n === 0 ? 'Not started' : `Ep. ${n}`, value: n }))} />
            <Track title="Boruto manga" unit="Chapter" value={spoilers.tbv > 0 ? BORUTO_LIMITS.manga : spoilers.manga} max={BORUTO_LIMITS.manga} disabled={spoilers.tbv > 0} onChange={(manga) => set({ manga })}
              note={spoilers.tbv > 0 ? 'Finished: you are reading Two Blue Vortex.' : `Naruto Next Generations, 20 volumes, 80 chapters.${spoilers.manga ? ` Chapter ${spoilers.manga} is in volume ${volumeOf(spoilers.manga)}.` : ''}`}
              marks={[{ label: 'Not started', value: 0 }, ...MANGA_VOLUMES.map((end, i) => ({ label: `Vol. ${i + 1}`, value: end }))]} />
            <Track title="Two Blue Vortex" unit="Chapter" value={spoilers.tbv} max={BORUTO_LIMITS.tbv} onChange={(tbv) => set({ tbv })}
              note="The sequel manga. Starting it counts the original manga as finished."
              marks={[0, 4, 8, 12, 16, 20, 24, 28, 32, 36, BORUTO_LIMITS.tbv].map((n) => ({ label: n === 0 ? 'Not started' : `Ch. ${n}`, value: n }))} />
          </div>
          <p className="b-small b-faint" style={{ maxWidth: '80ch' }}>Entries unlock at the end of the volume, or a few episodes after the arc, that reveals them — sometimes a little late, never early. Anime-only viewers do not see material the anime has not been confirmed to cover.</p>
        </>
      ) : <p className="b-small b-muted">Protection is off: every entry, name and picture is visible. Your positions are kept for when you turn it back on.</p>}
    </div>
  );
}

function Track({ title, unit, value, max, onChange, note, marks, disabled }: {
  title: string; unit: string; value: number; max: number; onChange: (n: number) => void; note: string; marks: { label: string; value: number }[]; disabled?: boolean;
}) {
  const clamp = (n: number) => Math.max(0, Math.min(max, n));
  const id = title.replace(/\W+/g, '-').toLowerCase();
  return (
    <Panel className="b-track" data-disabled={disabled || undefined} role="group" aria-labelledby={`${id}-t`}>
      <p className="b-mono-sm b-accent" id={`${id}-t`}>{title}</p>
      <p className="b-title" aria-live="polite">{value === 0 ? 'Not started' : `${unit} ${value}`}</p>
      <p className="b-small b-muted">{note}</p>
      {!disabled ? (
        <>
          <input type="range" className="b-range" min={0} max={max} step={1} value={value} onChange={(e) => onChange(clamp(Number(e.target.value)))}
            aria-label={`${title}: last ${unit.toLowerCase()} finished`} aria-valuetext={value === 0 ? 'Not started' : `${unit} ${value}`}
            style={{ ['--b-range' as string]: `${(value / max) * 100}%` }} />
          <div className="b-stepper">
            {[-10, -1, +1, +10].map((d) => (
              <button key={d} type="button" className="b-stepper__btn" onClick={() => onChange(clamp(value + d))}
                aria-label={`${d > 0 ? 'Forward' : 'Back'} ${Math.abs(d)} ${unit.toLowerCase()}${Math.abs(d) > 1 ? 's' : ''}`}>{d > 0 ? `+${d}` : `${d}`}</button>
            ))}
          </div>
          <div className="b-chips b-track__marks">{marks.map((m) => <Chip key={m.label} label={m.label} selected={value === m.value} onClick={() => onChange(m.value)} />)}</div>
        </>
      ) : null}
    </Panel>
  );
}
