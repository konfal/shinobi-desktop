import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { borutoEntry } from '@/boruto/content/catalogue';
import { dayIndex, DISCOVER_MAX, discoverSection, SPOTLIGHT, type Discovery } from '@/boruto/content/discover';
import { HERO_IDS, heroLabel, START_HERE } from '@/boruto/content/featured';
import { curated, ERA_LABEL, KIND_LABEL, lockedCount, membersOf, openEntry as visibleEntry, timeline, type Lockable } from '@/boruto/content/repository';
import type { BorutoEntry } from '@/boruto/content/schema';
import { describeBorutoProgress, unlockHint } from '@/boruto/content/spoilers';
import { COMPLETE_AT } from '@/boruto/progressModel';
import { useBoruto } from '@/boruto/store';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon, type IconName } from '../../ui/Icon';
import { AbilityCard, BannerCard, CharacterCard, EditorialCard, entryRoute, FeatureCard, GroupCard } from '../ui/Cards';
import { Emblem, StarField } from '../ui/Celestial';
import { BLinkButton, LockedCard, MonoTag, SectionHeader } from '../ui/Kit';
import { borutoCover, BorutoImage } from '../ui/Picture';

/**
 * Boruto Home on the desktop: every section of the phone's Home, in the
 * phone's order, with the same curated ids and the same spoiler rules
 * (src/boruto/screens/HomeScreen.tsx). Rails become grids a window can show
 * at once; the hero becomes a wide split card (art and text side by side,
 * text never on a face). Nothing autoplays.
 */

const FEATURED_CHARACTERS = ['boruto-uzumaki', 'kawaki', 'sarada-uchiha', 'mitsuki', 'himawari-uzumaki', 'shikadai-nara', 'momoshiki-otsutsuki'];
const ABILITIES = ['scientific-ninja-tools', 'sharingan', 'vanishing-rasengan'];
const FACTIONS = ['kara', 'otsutsuki-clan', 'scientific-ninja-tools', 'shinju'];
const EVENTS = ['chunin-exams', 'momoshiki-attack', 'kawaki-arrives', 'battle-with-isshiki', 'borutos-return'];
const KARMA_TAGS = [{ label: 'Ōtsutsuki' }, { label: 'Seal', accent: true }];

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

const WORLD_LINKS: { label: string; hint: string; icon: IconName; to: Route }[] = [
  { label: 'Timeline', hint: 'The story in order', icon: 'history', to: b({ screen: 'chronicle' }) },
  { label: 'Atlas', hint: 'The world map', icon: 'pin', to: b({ screen: 'atlas' }) },
  { label: 'Factions', hint: 'Who stands with whom', icon: 'archives', to: b({ screen: 'world', section: 'factions' }) },
  { label: 'History', hint: 'The eras of the Boruto story', icon: 'explore', to: b({ screen: 'world', section: 'history' }) },
];

export function BorutoHome() {
  const spoilers = useBoruto((s) => s.spoilers);
  const setupSeen = useBoruto((s) => s.spoilerSetupSeen);

  const hero = useMemo(() => HERO_IDS.map((id) => visibleEntry(id, spoilers)).filter((e): e is BorutoEntry => !!e), [spoilers]);
  const featured = useMemo(() => curated(FEATURED_CHARACTERS, spoilers), [spoilers]);
  const abilities = useMemo(() => curated(ABILITIES, spoilers), [spoilers]);
  const factions = useMemo(() => curated(FACTIONS, spoilers), [spoilers]);
  const events = useMemo(() => curated(EVENTS, spoilers), [spoilers]);
  const karma = visibleEntry('karma', spoilers);
  const nextGen = [visibleEntry('team-7', spoilers), visibleEntry('ino-shika-cho', spoilers)].filter((e): e is BorutoEntry => !!e);
  const konoha = visibleEntry('konoha', spoilers);
  const lockedTotal = useMemo(() => lockedCount(spoilers), [spoilers]);
  const showSetup = !setupSeen || (spoilers.protection && lockedTotal > 0 && spoilers.anime === 0 && spoilers.manga === 0);

  return (
    <div className="b-page b-home">
      <header className="b-home__head">
        <StarField className="b-home__sky" seed={3} density={0.0007} width={1400} height={120} />
        <div>
          <span className="b-wordmark">SHINOBI</span>
          <span className="b-universe-tag"><i aria-hidden="true" /><span className="b-mono b-accent">Boruto Universe</span></span>
        </div>
        <Link to={b({ screen: 'search' })} className="b-iconbtn" aria-label="Search the Boruto universe" title="Search the Boruto universe (Ctrl+K)">
          <Icon name="search" size={19} />
        </Link>
      </header>

      <Hero entries={hero} />

      {showSetup ? (
        <Link to={b({ screen: 'spoilers' })} className="b-setup" aria-description={`${lockedTotal} entries are hidden until you say how far you are`}>
          <Icon name="eye" size={20} className="b-glow" />
          <span className="b-setup__text">
            <span className="b-strong">Set your progress</span>
            <span className="b-small b-muted">{describeBorutoProgress(spoilers)} · {lockedTotal} entries waiting</span>
          </span>
          <Icon name="arrow" size={16} className="b-accent" />
        </Link>
      ) : null}

      <DiscoverSomethingNew />

      <ContinueExploring />

      <Section index="03" title="Important Characters" kanji="人物" action={{ label: 'View all', to: b({ screen: 'archive', category: 'characters' }) }}>
        <div className="b-grid b-grid--portraits">
          {featured.map((it) => (it.kind === 'open'
            ? <CharacterCard key={it.entry.id} entry={it.entry} />
            : <div key={it.entry.id} className="b-portrait-locked"><LockedCard hint={unlockHint(it.entry.gate)} /></div>))}
        </div>
      </Section>

      <Section index="04" title="Abilities & Power Systems" kanji="力" action={{ label: 'All abilities', to: b({ screen: 'abilities' }) }}>
        <div className="b-home__abilities">
          {karma ? <FeatureCard entry={karma} eyebrow="Power system · 楔" tags={KARMA_TAGS} /> : <div className="b-locked-box"><LockedCard hint={unlockHint(borutoEntry('karma')?.gate)} /></div>}
          <div className="b-stack">
            <Link to={b({ screen: 'powers', ...(karma ? { id: 'karma' } : {}) })} className="b-powers" aria-description="Where each power comes from, who uses it and how they connect">
              <Icon name="link" size={22} className="b-glow" />
              <span className="b-setup__text">
                <span className="b-strong">Power System Explorer</span>
                <span className="b-small b-muted">Origins, bearers and connections between powers.</span>
              </span>
              <Icon name="arrow" size={16} className="b-accent" />
            </Link>
            {abilities.map((a) => (a.kind === 'open' ? <AbilityCard key={a.entry.id} entry={a.entry} /> : <div key={a.entry.id} className="b-locked-row"><LockedCard compact hint={unlockHint(a.entry.gate)} /></div>))}
          </div>
        </div>
      </Section>

      {nextGen.length ? (
        <Section index="05" title="The Next Generation" kanji="新世代">
          <div className="b-grid b-grid--two">
            {nextGen.map((e, i) => <TeamCard key={e.id} entry={e} eyebrow={i === 0 ? 'Team · The new Team 7' : 'Team · Inherited formation'} />)}
          </div>
        </Section>
      ) : null}

      <Section index="06" title="Organizations & Factions" kanji="勢力" action={{ label: 'View all', to: b({ screen: 'world', section: 'factions' }) }}>
        <div className="b-grid b-grid--groups">
          {factions.map((it) => (it.kind === 'open'
            ? <GroupCard key={it.entry.id} entry={it.entry} />
            : <div key={it.entry.id} className="b-group-locked"><LockedCard hint={unlockHint(it.entry.gate)} /></div>))}
        </div>
      </Section>

      {konoha ? (
        <Section index="07" title="Discover the World" kanji="世界" action={{ label: 'World', to: b({ screen: 'world' }) }}>
          <div className="b-home__world">
            <EditorialCard entry={konoha} eyebrow="Village · Land of Fire" />
            <nav className="b-worldlinks" aria-label="The Boruto world">
              {WORLD_LINKS.map((l) => (
                <Link key={l.label} to={l.to} className="b-worldlink" aria-description={l.hint}>
                  <Icon name={l.icon} size={18} className="b-accent" />
                  <span className="b-worldlink__text"><span className="b-strong">{l.label}</span><span className="b-small b-muted">{l.hint}</span></span>
                  <Icon name="arrow" size={15} className="b-faint" />
                </Link>
              ))}
            </nav>
          </div>
        </Section>
      ) : null}

      <Section index="08" title="Important Events" kanji="事件" action={{ label: 'Chronicle', to: b({ screen: 'chronicle' }) }}>
        <EventsAxis items={events} />
      </Section>

      <ChronologyCta />
    </div>
  );
}

function Section({ index, title, kanji, action, children }: { index: string; title: string; kanji?: string; action?: { label: string; to: Route }; children: ReactNode }) {
  const id = `b-home-${index}`;
  return (
    <section className="b-home__section" aria-labelledby={id}>
      <SectionHeader index={index} title={title} kanji={kanji} action={action} id={id} />
      {children}
    </section>
  );
}

/**
 * The cinematic hero: the featured characters the reader may see, one at a
 * time. Portrait art in its own region (cropped by the shared presentation
 * contract around the dashboard's focal point), name and copy beside it on
 * plain ground. The reader moves it (buttons, dots, ←/→ when focused); it
 * never autoplays.
 */
function Hero({ entries }: { entries: BorutoEntry[] }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const [page, setPage] = useState(0);
  const i = Math.min(page, Math.max(0, entries.length - 1));
  const entry = entries[i];
  if (!entry) return null;
  const label = heroLabel(entry.id, spoilers);
  const go = (n: number) => setPage((n + entries.length) % entries.length);
  return (
    <section className="b-hero" aria-roledescription="carousel" aria-label="Featured characters"
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.heroNav) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      }}>
      <Link to={entryRoute(entry.id)} className="b-hero__art" aria-label={`${entry.name}. ${entry.tagline}`} tabIndex={-1}>
        <StarField seed={11 + i} density={0.00045} width={900} height={560} />
        <BorutoImage key={entry.id} entry={entry} placement="portrait" framed={false} eager frame={16 / 10} decorative />
        <span className="b-hero__fade" aria-hidden="true" />
        <span className="b-hero__top" aria-hidden="true"><MonoTag tone="accent">{`Featured · ${String(i + 1).padStart(2, '0')}/${String(entries.length).padStart(2, '0')}`}</MonoTag></span>
        {entry.nameJp ? <span className="b-hero__jp" aria-hidden="true">{entry.nameJp}</span> : null}
      </Link>
      <div className="b-hero__text" aria-live="polite">
        {label ? <span className="b-mono b-accent">{label}</span> : null}
        <h1 className="b-hero-title">{entry.name}</h1>
        <p className="b-body b-ice b-clamp3">{entry.tagline}</p>
        <BLinkButton action={{ label: 'Explore Profile', to: entryRoute(entry.id) }} />
        {entries.length > 1 ? (
          <div className="b-hero__nav">
            <button type="button" className="b-iconbtn" data-hero-nav="1" aria-label="Previous featured character" onClick={() => go(i - 1)}><Icon name="back" size={17} /></button>
            <div className="b-dots" role="group" aria-label="Featured characters">
              {entries.map((e, n) => (
                <button key={e.id} type="button" data-hero-nav="1" className="b-dot" aria-pressed={n === i} aria-label={`Show ${e.name}`} onClick={() => setPage(n)} />
              ))}
            </div>
            <button type="button" className="b-iconbtn" data-hero-nav="1" aria-label="Next featured character" onClick={() => go(i + 1)}><Icon name="arrow" size={17} /></button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function readSnapshot() {
  return { day: dayIndex(), history: useBoruto.getState().history.map((v) => v.id) };
}

/**
 * Discover Something New: two curated, image-led spotlights a day
 * (content/discover.ts); "See more" adds two more after them, the first two
 * never changing. The history snapshot is taken when Home opens and
 * refreshed only when the day changes (checked when the window regains
 * focus) or progress changes, so cards never shuffle while reading.
 */
function DiscoverSomethingNew() {
  const spoilers = useBoruto((s) => s.spoilers);
  const [snapshot, setSnapshot] = useState(readSnapshot);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const onFocus = () => setSnapshot((prev) => (prev.day === dayIndex() ? prev : readSnapshot()));
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);
  const all = useMemo(() => discoverSection({ progress: spoilers, history: snapshot.history, day: snapshot.day }, DISCOVER_MAX), [spoilers, snapshot]);
  if (!all.length) return null;
  const shown = more ? all : all.slice(0, 2);
  return (
    <section className="b-home__section" aria-labelledby="b-discover">
      <div className="b-discover__head">
        <Icon name="spark" size={22} className="b-accent" />
        <h2 className="b-heading" id="b-discover">Discover Something New</h2>
        {all.length > 2 ? (
          <button type="button" className="b-action" aria-expanded={more} onClick={() => setMore((m) => !m)}>
            <span>{more ? 'Show less' : 'See more'}</span><Icon name="arrow" size={14} />
          </button>
        ) : null}
      </div>
      <div className="b-grid b-grid--spot" data-count={shown.length}>
        {shown.map((d) => <SpotlightCard key={d.entry.id} item={d} />)}
      </div>
    </section>
  );
}

/** One spotlight: the picture fills the card around its focal point; the spotlight and the name sit on a rising fade. */
function SpotlightCard({ item }: { item: Discovery }) {
  const { entry, via } = item;
  const title = via ? `Via ${via.entry.name}` : SPOTLIGHT[entry.kind];
  return (
    <Link to={entryRoute(entry.id)} className="b-spot" aria-label={`${via ? `Linked to ${via.entry.name}` : SPOTLIGHT[entry.kind]}: ${entry.name}. ${entry.tagline}`}>
      <BorutoImage entry={entry} placement="hero" framed={false} frame={16 / 10} fit="cover" decorative />
      <span className="b-spot__fade" aria-hidden="true" />
      <span className="b-spot__text" aria-hidden="true">
        <span className="b-strong b-spot__title">{title}</span>
        <span className="b-small b-ice b-clamp1">{entry.name}</span>
      </span>
    </Link>
  );
}

/** Recently opened entries with how far each was read; with no history, a few real places to begin. */
function ContinueExploring() {
  const history = useBoruto((s) => s.history);
  const spoilers = useBoruto((s) => s.spoilers);
  const items = useMemo(() => history.map((v) => ({ v, e: visibleEntry(v.id, spoilers) })).filter((x): x is { v: (typeof history)[number]; e: BorutoEntry } => !!x.e).slice(0, 8), [history, spoilers]);
  const starts = useMemo(() => START_HERE.map((id) => visibleEntry(id, spoilers)).filter((e): e is BorutoEntry => !!e), [spoilers]);
  if (!items.length) {
    if (!starts.length) return null;
    return (
      <Section index="02" title="Where to Begin" kanji="入門">
        <div className="b-grid b-grid--continue">
          {starts.map((e) => (
            <Link key={e.id} to={entryRoute(e.id)} className="b-continue" aria-label={`${KIND_LABEL[e.kind]}: ${e.name}. ${e.tagline}`}>
              <BorutoImage entry={e} placement="thumbnail" framed={false} className="b-continue__art" decorative />
              <span className="b-continue__text">
                <span className="b-mono-sm b-accent">{KIND_LABEL[e.kind]}</span>
                <span className="b-strong b-clamp1">{e.name}</span>
                <span className="b-small b-muted b-clamp2">{e.tagline}</span>
              </span>
            </Link>
          ))}
        </div>
      </Section>
    );
  }
  return (
    <Section index="02" title="Continue Exploring" kanji="続き" action={{ label: 'Profile', to: b({ screen: 'profile' }) }}>
      <div className="b-grid b-grid--continue">
        {items.map(({ v, e }) => (
          <Link key={e.id} to={entryRoute(e.id)} className="b-continue" aria-label={`${e.name}, ${Math.round(v.read * 100)} percent read`}>
            <BorutoImage entry={e} placement="thumbnail" framed={false} className="b-continue__art" decorative />
            <span className="b-continue__text">
              <span className="b-mono-sm b-accent">{KIND_LABEL[e.kind]}</span>
              <span className="b-strong b-clamp1">{e.name}</span>
              <span className="b-small b-muted b-clamp1">{e.tagline}</span>
              <span className="b-meter" aria-hidden="true"><i style={{ width: `${Math.max(4, v.read * 100)}%` }} /></span>
              <span className="b-mono-sm b-faint">{v.read >= COMPLETE_AT ? 'Completed' : `${Math.round(v.read * 100)}% read`}</span>
            </span>
          </Link>
        ))}
      </div>
    </Section>
  );
}

/**
 * Important Events: the phone's five curated events, in story order, as a
 * chronology a desktop reader can scan: one row per event on a lit timeline,
 * the event's own approved hero picture beside its title when it has one
 * (nothing is drawn in place of a picture it does not have), when it
 * happens, what it is, and the era. Locked events keep their place in the
 * order with an unlock hint, never their name.
 */
function EventsAxis({ items }: { items: Lockable[] }) {
  const ordered = [...items].sort((a, b) => (a.entry.chronology?.order ?? 0) - (b.entry.chronology?.order ?? 0));
  return (
    <ol className="b-events">
      {ordered.map((it, i) => {
        const open = it.kind === 'open';
        const art = open && borutoCover(it.entry, 'hero');
        return (
          <li key={it.entry.id} className="b-events__item" data-open={open || undefined}>
            <span className="b-events__rail" aria-hidden="true">
              <span className="b-mono b-events__n">{String(i + 1).padStart(2, '0')}</span>
              <i className="b-events__node" />
            </span>
            {open ? (
              <Link to={entryRoute(it.entry.id)} className="b-events__card" data-art={art ? true : undefined}
                aria-label={`Event ${i + 1}: ${it.entry.name}. ${it.entry.chronology?.when ?? ''}. ${it.entry.tagline}`}>
                {art ? <BorutoImage entry={it.entry} placement="hero" frame={16 / 9} framed={false} className="b-events__art" decorative /> : null}
                <span className="b-events__text">
                  <span className="b-mono b-accent b-clamp1">{it.entry.chronology?.when ?? (it.entry.era ? ERA_LABEL[it.entry.era] : 'Event')}</span>
                  <span className="b-heading b-clamp2">{it.entry.name}</span>
                  <span className="b-body b-ice b-clamp2">{it.entry.tagline}</span>
                  {it.entry.era ? <span className="b-mono-sm b-muted">{ERA_LABEL[it.entry.era]}</span> : null}
                </span>
                <Icon name="arrow" size={18} className="b-events__go" />
              </Link>
            ) : (
              <div className="b-events__card b-events__card--locked"><LockedCard compact hint={unlockHint(it.entry.gate)} /></div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** The closing call to the Chronicle. Its progress line is the reader's own: events opened, never what settings unlock. */
function ChronologyCta() {
  const spoilers = useBoruto((s) => s.spoilers);
  const history = useBoruto((s) => s.history);
  const completed = useBoruto((s) => s.completed);
  const open = timeline(spoilers).filter((x) => !x.locked);
  const seen = new Set([...history.map((v) => v.id), ...completed]);
  const read = open.filter((x) => seen.has(x.entry.id)).length;
  const line = !open.length ? 'Set your progress to start the chronology.'
    : read === 0 ? 'From the Chūnin Exams to Two Blue Vortex, in story order.'
    : `You have opened ${read} of the ${open.length} events you can see.`;
  return (
    <section className="b-cta" aria-labelledby="b-cta-title">
      <Emblem shape="orbit" opacity={0.85} className="b-cta__emblem" />
      <span className="b-mono b-accent">World · 年表</span>
      <h2 className="b-title" id="b-cta-title">Explore the Chronology</h2>
      <p className="b-small b-ice">{line}</p>
      {read > 0 && open.length ? <span className="b-meter b-cta__meter" aria-hidden="true"><i style={{ width: `${Math.round((read / open.length) * 100)}%` }} /></span> : null}
      <BLinkButton action={{ label: 'Open the Chronicle', to: b({ screen: 'chronicle' }) }} />
    </section>
  );
}

/** A team as a banner card, with the members the reader may see. */
function TeamCard({ entry, eyebrow }: { entry: BorutoEntry; eyebrow: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const members = membersOf(entry, spoilers).map((m) => m.entry.name.split(' ')[0]);
  return <BannerCard entry={entry} eyebrow={eyebrow} footer={members.length ? members.join(' · ') : undefined} />;
}
