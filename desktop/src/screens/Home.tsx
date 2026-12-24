import { useMemo } from 'react';

import { content, useContentVersion } from '@/database/contentStore';
import { discoveryOfTheDay, getVisibleEntity, listArchive, listCharacters, listJutsu, refOf, type AnyEntity } from '@/database/repository';
import type { EntityRef } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { CATEGORIES, childrenOf, experiences, featuresIn, getFeature, type Feature } from '@/features/directory/registry';
import { suggestions } from '@/features/home/discover';
import { useUser } from '@/store/user';

import { HomeSoundtracks } from '../soundtracks/HomeSoundtracks';

import { HomeNews } from './News';
import { useDesktopDiscovery } from '../app/discoveryStore';
import { elementStyle } from '../design/theme';
import { blurbOf, KIND_SINGULAR, keyOf, markOf } from '../lib/entities';
import { desktopFeatures, desktopRouteFor } from '../lib/features';
import { showsContextColumn } from '../lib/layout';
import { Link } from '../router/router';
import { recordRoute, type ArchiveSection } from '../router/routes';
import { ContextPanel } from '../shell/ContextPanel';
import { SECTION_META } from '../shell/meta';
import { useWindowClass } from '../shell/useWindowClass';
import { Art } from '../ui/Art';
import { Button, LinkButton } from '../ui/Button';
import { EditorialLabel, SectionHeader } from '../ui/Editorial';
import { EntityCard } from '../ui/EntityCard';
import { FitRow } from '../ui/FitRow';
import { EmptyState } from '../ui/States';

/** The same first records the mobile Home offers a new reader. */
const STARTERS: EntityRef[] = [
  { kind: 'character', id: 'naruto' },
  { kind: 'jutsu', id: 'rasengan' },
  { kind: 'clan', id: 'uchiha' },
  { kind: 'village', id: 'konoha' },
];

/**
 * Desktop Home. Everything on it is real: today's discovery and the counts
 * come from the bundled (or synced) archive at the reader's spoiler setting;
 * "Continue", "Picked for you" and "Saved" come from the reader's own history
 * on this computer, with designed empty states until there is some.
 */
export function HomeScreen() {
  useContentVersion();
  const cls = useWindowClass();
  return (
    <div className="page page--home">
      <Hero />
      <div className="home-grid" data-aside={!showsContextColumn(cls) || undefined}>
        <div className="home-main">
          <HomeNews world="naruto" />
          <HomeSoundtracks world="naruto" />
          <ArchiveOverview />
          <Continue />
          <PickedForYou />
          <Saved />
          <Experiences />
        </div>
        {!showsContextColumn(cls) ? <aside className="home-aside" aria-label="Your context"><ContextPanel /></aside> : null}
      </div>
    </div>
  );
}

/* Hero — today's discovery --------------------------------------------- */

function Hero() {
  const progress = useUser((s) => s.progress);
  const toggleSaved = useUser((s) => s.toggleSaved);
  const saved = useUser((s) => s.saved);
  const e = discoveryOfTheDay(progress);
  const ref = refOf(e);
  const isSaved = saved.some((s) => s.kind === ref.kind && s.id === ref.id);
  const blurb = blurbOf(e, progress) ?? e.tagline;
  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  return (
    <section className="hero" style={elementStyle(e.element)} aria-labelledby="hero-title">
      <Art entity={ref} placement="hero" element={e.element} mark={markOf(e)} className="hero__art" eager credit />
      <div className="hero__veil" aria-hidden="true" />
      <div className="hero__content">
        <div className="hero__top">
          <span className="label hero__date">{today}</span>
        </div>
        <div className="hero__body">
          <EditorialLabel accent={elements[e.element].secondary}>{`Today’s discovery · ${KIND_SINGULAR[ref.kind]}`}</EditorialLabel>
          <h1 className="hero-title" id="hero-title">{e.name}</h1>
          {e.nameJp ? <p className="jp-small hero__jp">{e.nameJp}</p> : null}
          <p className="body secondary hero__blurb">{blurb}</p>
          <div className="hero__actions">
            <LinkButton to={recordRoute(ref)} iconAfter="arrow">Open record</LinkButton>
            <Button variant="ghost" icon={isSaved ? 'bookmarkFilled' : 'bookmark'} aria-pressed={isSaved} onClick={() => toggleSaved(ref)}>
              {isSaved ? 'Saved' : 'Save'}
            </Button>
          </div>
          <p className="caption muted">A new record every day, chosen only from what you have reached.</p>
        </div>
      </div>
    </section>
  );
}

/* The archive at a glance ----------------------------------------------- */

function ArchiveOverview() {
  const progress = useUser((s) => s.progress);
  const version = useContentVersion();
  const stats = useMemo(() => {
    const s = content().snapshot;
    const count = (kinds: string[]) => s.archive.filter((a) => kinds.includes(a.kind)).length;
    const visibleArchive = (kinds: ('clan' | 'organization' | 'village' | 'location' | 'event' | 'era')[]) => kinds.reduce((n, k) => n + listArchive(k, progress).length, 0);
    const rows: { section: ArchiveSection; visible: number; total: number }[] = [
      { section: 'characters', visible: listCharacters(progress).length, total: s.characters.length },
      { section: 'jutsu', visible: listJutsu(progress).length, total: s.jutsu.length },
      { section: 'clans', visible: visibleArchive(['clan', 'organization']), total: count(['clan', 'organization']) },
      { section: 'history', visible: visibleArchive(['village', 'location', 'era']), total: count(['village', 'location', 'era']) },
    ];
    return rows;
  }, [progress, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const hidden = stats.reduce((n, r) => n + (r.total - r.visible), 0);
  return (
    <section className="home-section" aria-labelledby="overview-title">
      <SectionHeader index="01" kanji="記録" title="The archive" id="overview-title"
        caption={hidden > 0 ? `${hidden} records are beyond your spoiler setting and stay hidden until you reach them.` : 'Every record is visible at your current setting.'} />
      <div className="stat-grid">
        {stats.map((r) => (
          <Link key={r.section} to={{ name: 'archives', section: r.section }} className="stat">
            <span className="stat__kanji" aria-hidden="true">{SECTION_META[r.section].kanji}</span>
            <span className="stat__value">{r.visible.toLocaleString()}</span>
            <span className="stat__label">{SECTION_META[r.section].label}</span>
            <span className="caption muted">{r.visible < r.total ? `of ${r.total.toLocaleString()} on record` : 'on record'}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* Continue --------------------------------------------------------------- */

function Continue() {
  const progress = useUser((s) => s.progress);
  const recent = useUser((s) => s.recent);
  const recentFeatures = useDesktopDiscovery((s) => s.recent)
    .map(getFeature).filter((f): f is Feature => !!f && !!desktopRouteFor(f)).slice(0, 4);
  const returning = recent.length > 0;
  const items = (returning ? recent : STARTERS).map((r) => getVisibleEntity(r, progress)).filter((e): e is AnyEntity => !!e).slice(0, 12);
  return (
    <section className="home-section" aria-labelledby="continue-title">
      <SectionHeader index="02" kanji="続" id="continue-title" title={returning ? 'Continue' : 'Begin your journey'}
        caption={returning ? 'Pick up where you left off on this computer.' : 'A few records to start from. What you open next appears here.'} />
      {recentFeatures.length ? (
        <div className="pill-row">
          {recentFeatures.map((f) => (
            <Link key={f.id} to={desktopRouteFor(f)!} className="pill" style={elementStyle(f.element)}>
              <span className="jp-small pill__kanji">{f.kanji.slice(0, 2)}</span>{f.name}
            </Link>
          ))}
        </div>
      ) : null}
      <FitRow items={items} render={(e) => <EntityCard key={keyOf(e)} entity={e} />} />
    </section>
  );
}

/* Picked for you --------------------------------------------------------- */

function PickedForYou() {
  const version = useContentVersion();
  const progress = useUser((s) => s.progress);
  const saved = useUser((s) => s.saved);
  const recent = useUser((s) => s.recent);
  const discovered = useUser((s) => s.discovered);
  const identity = useUser((s) => s.identity);
  const cards = useMemo(
    () => suggestions(content().snapshot, progress, { saved, recent, discovered, identity })
      .map((s) => ({ s, e: getVisibleEntity(s.ref, progress) }))
      .filter((x): x is { s: (typeof x)['s']; e: AnyEntity } => !!x.e),
    [progress, saved, recent, discovered, identity, version], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <section className="home-section" aria-labelledby="foryou-title">
      <SectionHeader index="03" kanji="薦" title="Picked for you" id="foryou-title" caption="Connected to what you saved and opened. Each card says why it is here." />
      {cards.length ? (
        <FitRow items={cards} render={({ s, e }) => <EntityCard key={keyOf(e)} entity={e} note={s.reason} />} />
      ) : (
        <EmptyState kanji="縁" title="Nothing to suggest yet">
          Open or save a few records and SHINOBI will suggest the people, techniques and places connected to them — never anything past your spoiler setting.
        </EmptyState>
      )}
    </section>
  );
}

/* Saved ------------------------------------------------------------------ */

function Saved() {
  const progress = useUser((s) => s.progress);
  const saved = useUser((s) => s.saved);
  const items = saved.map((r) => getVisibleEntity(r, progress)).filter((e): e is AnyEntity => !!e);
  const withheld = saved.length - items.length;
  if (!saved.length) return null;
  return (
    <section className="home-section" aria-labelledby="saved-title">
      <SectionHeader index="04" kanji="蔵" title="Saved" id="saved-title"
        caption={withheld ? `${withheld} saved ${withheld === 1 ? 'record is' : 'records are'} hidden at your current spoiler setting.` : 'Records you saved on this computer.'}
        action={<LinkButton to={{ name: 'settings' }} variant="quiet" iconAfter="arrow">Manage</LinkButton>} />
      {items.length ? (
        <FitRow items={items} rows={2} render={(e) => <EntityCard key={keyOf(e)} entity={e} />} />
      ) : (
        <EmptyState kanji="護" title="Hidden by spoiler protection">Everything you saved lies beyond your current setting.</EmptyState>
      )}
    </section>
  );
}

/* Experiences — the shape of SHINOBI ------------------------------------ */

function Experiences() {
  const total = experiences().length;
  const onDesk = desktopFeatures().length;
  return (
    <section className="home-section" aria-labelledby="exp-title">
      <SectionHeader index="05" kanji="全" title="Inside SHINOBI" id="exp-title"
        caption={`${total} experiences in six areas. ${onDesk} are on the desktop so far; the rest are in SHINOBI on your phone and are coming here.`}
        action={<LinkButton to={{ name: 'discover' }} variant="quiet" iconAfter="arrow">See all</LinkButton>} />
      <div className="category-grid">
        {CATEGORIES.map((c) => {
          const n = featuresIn(c.id).reduce((sum, f) => sum + 1 + childrenOf(f.id).length, 0);
          return (
            <Link key={c.id} to={{ name: 'discover', category: c.id }} className="category" style={elementStyle(c.element)}>
              <span className="category__kanji" aria-hidden="true">{c.kanji}</span>
              <span className="category__title">{c.title}</span>
              <span className="caption secondary category__purpose">{c.purpose}</span>
              <span className="caption muted">{`${n} inside`}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
