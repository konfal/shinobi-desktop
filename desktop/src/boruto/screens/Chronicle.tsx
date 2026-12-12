import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { chronicleRows, filterOptions, pruneView, viewCount, type ChronicleView, type FilterOption } from '@/boruto/chronicle/rows';
import { CHRONICLE_INTRO_SLOT } from '@/boruto/content/catalogue';
import { chronology, continuityLabel, referenceLine, VIA_LABEL, type ChronicleEvent, type ChronicleHit, type EraSection } from '@/boruto/content/chronicle';
import { VORTEX_COVERED_THROUGH } from '@/boruto/content/chronicle/articles/vortex';
import { CATEGORY_LABEL } from '@/boruto/content/chronicle/schema';
import { LATEST_KNOWN } from '@/boruto/content/chronicle/sources';
import type { BorutoEra } from '@/boruto/content/schema';
import { isBorutoRevealed, unlockHint, visible, type BorutoProgress } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { entryRoute } from '../ui/Cards';
import { StarField } from '../ui/Celestial';
import { BEmpty, Chip, MonoTag } from '../ui/Kit';
import { borutoArt, BorutoImage } from '../ui/Picture';
import { SearchField } from '../ui/SearchField';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/** Where the reader was in the Chronicle this session (as on the phone): coming back restores it. */
let lastScroll = 0;

/**
 * The Celestial Chronicle (phone: chronicle/ChronicleScreen): the Boruto
 * story in order, era by era, from the shared rows model (chronicle/rows).
 * On the desktop the era index, search and filters stand in a sticky column
 * beside the rail instead of a sticky bar and a sheet; the index follows
 * the era under the reading line and jumps between eras.
 */
export function BorutoChronicle({ era: openEra, q }: { era?: string; q?: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const saved = useBoruto((s) => s.saved);
  const explored = useBoruto((s) => s.explored);
  const [view, setView] = useState<ChronicleView>({});
  const [collapsed, setCollapsed] = useState<ReadonlySet<BorutoEra>>(new Set());
  const [query, setQuery] = useState(q ?? '');
  const [current, setCurrent] = useState<BorutoEra | undefined>();
  const safeView = useMemo(() => pruneView(view, spoilers), [view, spoilers]);
  const { rows, sections } = useMemo(() => chronicleRows(spoilers, safeView, collapsed, query), [spoilers, safeView, collapsed, query]);
  const all = useMemo(() => chronology(spoilers), [spoilers]);
  const openCount = all.filter((e) => !e.locked).length;
  const exploredCount = all.filter((e) => !e.locked && explored.includes(e.entry.id)).length;
  const savedSet = useMemo(() => new Set(saved), [saved]);
  const exploredSet = useMemo(() => new Set(explored), [explored]);
  const filters = viewCount(safeView);
  const tbvOpen = isBorutoRevealed(sections.find((s) => s.key === 'two-blue-vortex')?.era.gate, spoilers);
  const allCollapsed = sections.filter((s) => s.open).every((s) => collapsed.has(s.key));
  const root = useRef<HTMLDivElement>(null);

  const jump = useCallback((era: BorutoEra) => {
    setCollapsed((s) => { if (!s.has(era)) return s; const n = new Set(s); n.delete(era); return n; });
    setCurrent(era);
    requestAnimationFrame(() => document.getElementById(`era-${era}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, []);

  // Opened on an era (from an era page, Home or World); otherwise where the reader left it.
  useEffect(() => {
    const main = document.getElementById('main');
    if (openEra) { const t = window.setTimeout(() => jump(openEra as BorutoEra), 150); return () => window.clearTimeout(t); }
    if (main && !q) main.scrollTop = lastScroll;
    return undefined;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Follow the era under the reading line.
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    const onScroll = () => {
      lastScroll = main.scrollTop;
      const line = main.getBoundingClientRect().top + 140;
      let era: BorutoEra | undefined;
      root.current?.querySelectorAll<HTMLElement>('[data-era]').forEach((el) => { if (el.getBoundingClientRect().top <= line) era = el.dataset.era as BorutoEra; });
      setCurrent((c) => (c === era ? c : era));
    };
    main.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => main.removeEventListener('scroll', onScroll);
  }, [rows]);

  const toggleEra = useCallback((era: BorutoEra) => setCollapsed((s) => { const n = new Set(s); if (n.has(era)) n.delete(era); else n.add(era); return n; }), []);

  return (
    <div className="b-page b-chron" ref={root}>
      <Intro openCount={openCount} total={all.length} explored={exploredCount} coverage={tbvOpen ? coverageNote(spoilers.protection ? spoilers.tbv : LATEST_KNOWN.tbvChapter) : undefined} />

      <div className="b-chron__body">
        <aside className="b-chron__side" aria-label="Chronicle tools">
          <SearchField value={query} onChange={setQuery} placeholder="Events, people, groups, places, ideas…" label="Search the Chronicle" />
          <nav aria-label="Eras" className="b-eras">
            <p className="b-label b-muted">Eras</p>
            <ol>
              {sections.map((s) => {
                if (safeView.eras?.length && !safeView.eras.includes(s.key)) return null;
                const on = current === s.key;
                return (
                  <li key={s.key}>
                    <button type="button" className="b-era-pill" aria-current={on ? 'true' : undefined} data-locked={!s.open || undefined}
                      onClick={() => { setQuery(''); jump(s.key); }} aria-label={s.open ? `${s.era.name}, ${s.visibleCount} events` : 'A later period, locked'}>
                      <span className="b-era-pill__kanji" aria-hidden="true">{s.open ? s.era.kanji : '秘'}</span>
                      <span className="b-era-pill__name">{s.open ? s.era.name.replace(/^The /, '') : 'Later'}</span>
                      {s.open ? <span className="b-mono-sm">{s.visibleCount}</span> : <Icon name="lock" size={11} />}
                    </button>
                  </li>
                );
              })}
            </ol>
            <button type="button" className="b-action" onClick={() => setCollapsed(allCollapsed ? new Set() : new Set(sections.filter((s) => s.open).map((s) => s.key)))}>
              <span className="b-mono-sm">{allCollapsed ? 'Expand all' : 'Collapse all'}</span>
            </button>
          </nav>
          <Filters view={safeView} progress={spoilers} onChange={setView} />
        </aside>

        <div className="b-chron__rail" role="feed" aria-busy="false" aria-label={query ? 'Search results' : 'The story in order'}>
          {rows.map((r) => {
            switch (r.type) {
              case 'intro': case 'bar': return null;
              case 'era': return <EraHeader key={r.key} section={r.section} collapsed={r.collapsed} shown={r.shown} progress={spoilers} onToggle={() => toggleEra(r.section.key)} />;
              case 'event': return <EventCard key={r.key} ev={r.ev} first={r.first} last={r.last} progress={spoilers} saved={savedSet.has(r.ev.entry.id)} explored={exploredSet.has(r.ev.entry.id)} />;
              case 'note': return <div key={r.key} className="b-evrow b-evrow--note"><p className="b-small b-faint">{r.text}</p></div>;
              case 'hit': return <HitRow key={r.key} hit={r.hit} ev={r.ev} progress={spoilers} />;
              case 'empty': return <BEmpty key={r.key} kanji="史" title={r.title} body={r.body} action={filters ? { label: 'Clear filters', onClick: () => setView({}) } : undefined} />;
              case 'end': return (
                <div key={r.key} className="b-chron__end">
                  <span className="b-mono-sm b-faint">{query ? 'End of results' : 'The story continues'}</span>
                  {!query ? <Link to={b({ screen: 'spoilers' })} className="b-action"><span>Update your progress to open more</span></Link> : null}
                </div>
              );
            }
            return null;
          })}
        </div>
      </div>
    </div>
  );
}

function coverageNote(reached: number): string {
  if (reached < 25) return `Two Blue Vortex is written up chapter by chapter, checked against the published chapter list.`;
  const through = Math.min(reached, VORTEX_COVERED_THROUGH);
  const latest = VORTEX_COVERED_THROUGH >= LATEST_KNOWN.tbvChapter && reached >= VORTEX_COVERED_THROUGH ? ', the latest published' : '';
  return `Written up through Two Blue Vortex chapter ${through}${latest}. Chapters 25 onward rest on published reviews, not yet on a chapter summary.`;
}

function Intro({ openCount, total, explored, coverage }: { openCount: number; total: number; explored: number; coverage?: string }) {
  const art = borutoArt(CHRONICLE_INTRO_SLOT, 'hero', { range: [16 / 9, 2.4] });
  return (
    <header className="b-chron__intro">
      <div className="b-chron__art" style={{ aspectRatio: String(art.frame) }}>
        <StarField className="b-chron__stars" seed={41} density={0.0002} />
        <BorutoImage entry={CHRONICLE_INTRO_SLOT} placement="hero" framed={false} eager frame={art.frame} />
      </div>
      <div className="b-chron__introtext">
        <p className="b-mono b-accent">The World Archive · Chronology</p>
        <h1 className="b-hero-title">The Story Unfolds.</h1>
        <p className="b-body b-ice">Explore the defining moments that shaped the shinobi world and the next generation.</p>
        <dl className="b-chron__stats">
          <div><dd className="b-heading b-glow">{openCount}</dd><dt className="b-mono-sm b-muted">{openCount === 1 ? 'event open' : 'events open'}</dt></div>
          <div><dd className="b-heading b-glow">{total - openCount}</dd><dt className="b-mono-sm b-muted">beyond your progress</dt></div>
          <div><dd className="b-heading b-glow">{explored}</dd><dt className="b-mono-sm b-muted">explored</dt></div>
        </dl>
        {coverage ? <p className="b-chron__coverage b-small b-muted">{coverage}</p> : null}
      </div>
    </header>
  );
}

function Filters({ view, progress, onChange }: { view: ChronicleView; progress: BorutoProgress; onChange: (v: ChronicleView) => void }) {
  const o = filterOptions(progress);
  const toggle = <K extends string>(field: keyof ChronicleView, key: K) => {
    const list = (view[field] ?? []) as readonly K[];
    const next = list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
    onChange({ ...view, [field]: next.length ? next : undefined });
  };
  const n = viewCount(view);
  return (
    <section className="b-stack" aria-label="Filter the Chronicle" style={{ gap: 18 }}>
      <div className="b-grouphead"><h2 className="b-label b-muted">Filters</h2>{n ? <button type="button" className="b-action" onClick={() => onChange({})}><span className="b-mono-sm">Clear {n}</span></button> : null}</div>
      <Group title="Era" options={o.eras} selected={view.eras} onToggle={(k) => toggle('eras', k)} />
      <Group title="Importance" options={o.tiers} selected={view.tiers} onToggle={(k) => toggle('tiers', k)} />
      <Group title="Source" note="Manga, anime and anime-original stories" options={o.media} selected={view.media} onToggle={(k) => toggle('media', k)} />
      <Group title="Kind of event" options={o.categories} selected={view.categories} onToggle={(k) => toggle('categories', k)} />
      <p className="b-small b-faint">Events beyond your progress are left out while a filter is on, so filtering never reveals what they are.</p>
    </section>
  );
}

function Group<K extends string>({ title, note, options, selected, onToggle }: { title: string; note?: string; options: FilterOption<K>[]; selected?: readonly K[]; onToggle: (k: K) => void }) {
  if (!options.length) return null;
  return (
    <fieldset className="b-filter">
      <legend className="b-label b-muted">{title}</legend>
      {note ? <p className="b-small b-faint" style={{ marginTop: -6 }}>{note}</p> : null}
      <div className="b-chips">{options.map((op) => <Chip key={op.key} label={op.label} count={op.count} selected={!!selected?.includes(op.key)} onClick={() => onToggle(op.key)} />)}</div>
    </fieldset>
  );
}

const EraHeader = memo(function EraHeader({ section, collapsed, shown, progress, onToggle }: { section: EraSection; collapsed: boolean; shown: number; progress: BorutoProgress; onToggle: () => void }) {
  const { era, open } = section;
  const n = String(section.index + 1).padStart(2, '0');
  if (!open) {
    return (
      <section id={`era-${section.key}`} data-era={section.key} className="b-eracard b-eracard--locked" aria-label={`A later period, locked by spoiler protection. Unlocks at ${unlockHint(era.gate)}.`}>
        <span className="b-eracard__kanji b-faint" aria-hidden="true">秘</span>
        <div className="b-stack" style={{ gap: 2 }}>
          <span className="b-mono-sm b-muted">Era {n} · Sealed</span>
          <h2 className="b-heading b-muted">A later period</h2>
          <span className="b-mono-sm b-faint"><Icon name="lock" size={11} /> Opens at {unlockHint(era.gate)}</span>
        </div>
      </section>
    );
  }
  const intro = visible(era.overview, progress);
  const art = borutoArt(era, 'hero', { range: [2, 2.6] });
  return (
    <section id={`era-${section.key}`} data-era={section.key} className="b-eracard" aria-labelledby={`era-${section.key}-h`}>
      <div className="b-eracard__art" style={{ aspectRatio: String(art.frame) }}><BorutoImage entry={era} placement="hero" framed={false} frame={art.frame} /></div>
      <div className="b-eracard__body">
        <div className="b-eracard__title">
          <span className="b-eracard__kanji b-glow" aria-hidden="true">{era.kanji}</span>
          <div className="b-stack" style={{ gap: 2 }}>
            <span className="b-mono-sm b-accent">Era {n} · {era.chronology?.when}</span>
            <h2 className="b-heading" id={`era-${section.key}-h`}>{era.name}</h2>
          </div>
        </div>
        {intro[0] ? <p className={`b-body b-ice${collapsed ? ' b-clamp3' : ''}`}>{intro[0].text}</p> : null}
        <div className="b-eracard__foot">
          <span className="b-tags">
            <MonoTag tone="accent">{`${section.visibleCount} ${section.visibleCount === 1 ? 'event' : 'events'}`}</MonoTag>
            {section.lockedCount ? <MonoTag>{`${section.lockedCount} locked`}</MonoTag> : null}
            {shown < section.visibleCount ? <MonoTag tone="warning">{`${shown} match filters`}</MonoTag> : null}
          </span>
          <span className="b-tags">
            <Link to={entryRoute(era.id)} className="b-action" aria-label={`Read about ${era.name}`}><span>About this era</span><Icon name="arrow" size={13} /></Link>
            <button type="button" className="b-btn" data-variant="ghost" aria-expanded={!collapsed} onClick={onToggle} aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${era.name}`}>
              {collapsed ? 'Expand' : 'Collapse'}<Icon name={collapsed ? 'plus' : 'up'} size={14} />
            </button>
          </span>
        </div>
      </div>
    </section>
  );
});

interface CardProps { ev: ChronicleEvent; first: boolean; last: boolean; progress: BorutoProgress; saved: boolean; explored: boolean }

const EventCard = memo(function EventCard(props: CardProps) {
  const { ev, first, last } = props;
  const tier = ev.locked ? 'supporting' : ev.tier;
  const node = ev.locked ? 'locked' : ev.entry.chronology?.dating === 'flash-forward' ? 'future' : props.explored ? 'explored' : tier === 'turning-point' ? 'major' : 'on';
  return (
    <article className="b-evrow" data-tier={tier} data-first={first || undefined} data-last={last || undefined}>
      <span className="b-evrow__node" data-node={node} aria-hidden="true" />
      <div className="b-evrow__body">
        {ev.locked ? <LockedEvent ev={ev} /> : ev.tier === 'turning-point' ? <TurningPoint {...props} /> : ev.tier === 'important' ? <Important {...props} /> : <Supporting {...props} />}
      </div>
    </article>
  );
});

function Meta({ ev, progress }: { ev: ChronicleEvent; progress: BorutoProgress }) {
  const refs = referenceLine(ev.entry, progress);
  const future = ev.entry.chronology?.dating === 'flash-forward';
  return <span className={`b-mono-sm ${future ? 'b-glow' : 'b-accent'} b-clamp2`}>{future ? 'The future · ' : ''}{ev.article ? CATEGORY_LABEL[ev.article.category] : 'Event'}{refs ? ` · ${refs}` : ''}</span>;
}

function Marks({ saved, explored }: { saved: boolean; explored: boolean }) {
  if (!saved && !explored) return null;
  return <span className="b-tags">{explored ? <Icon name="check" size={13} className="b-success" /> : null}{saved ? <Icon name="bookmarkFilled" size={13} className="b-glow" /> : null}</span>;
}

const label = (ev: ChronicleEvent, saved: boolean, explored: boolean) => `${ev.entry.name}. ${ev.tier === 'turning-point' ? 'Turning point. ' : ''}${ev.entry.tagline}${explored ? ' Explored.' : ''}${saved ? ' Saved.' : ''}`;

/** Tier 1: a turning point. Wide artwork beside the account's opening lines. */
function TurningPoint({ ev, progress, saved, explored }: CardProps) {
  const art = borutoArt(ev.entry, 'hero', { range: [16 / 9, 2.1] });
  const lead = ev.article ? visible(ev.article.summary, progress)[0]?.text : undefined;
  return (
    <Link to={entryRoute(ev.entry.id)} className="b-evcard b-evcard--major" aria-label={label(ev, saved, explored)}>
      <div className="b-evcard__art" style={{ aspectRatio: String(art.frame) }}><BorutoImage entry={ev.entry} placement="hero" framed={false} frame={art.frame} /></div>
      <div className="b-evcard__text">
        <span className="b-tags"><span className="b-badge">Turning point</span><Marks saved={saved} explored={explored} /></span>
        <Meta ev={ev} progress={progress} />
        <h3 className="b-heading">{ev.entry.name}</h3>
        <p className="b-small b-ice b-clamp3">{lead ?? ev.entry.tagline}</p>
        <span className="b-evcard__foot"><span className="b-mono-sm b-muted">{continuityLabel(ev.entry)}</span><span className="b-mono-sm b-ice">Read <Icon name="arrow" size={13} /></span></span>
      </div>
    </Link>
  );
}

/** Tier 2: important. A square picture beside the text. */
function Important({ ev, progress, saved, explored }: CardProps) {
  return (
    <Link to={entryRoute(ev.entry.id)} className="b-evcard b-evcard--row" aria-label={label(ev, saved, explored)}>
      <BorutoImage entry={ev.entry} placement="thumbnail" className="b-evcard__thumb" decorative />
      <span className="b-stack" style={{ gap: 3, flex: 1, minWidth: 0 }}>
        <Meta ev={ev} progress={progress} />
        <span className="b-subheading b-clamp2">{ev.entry.name}</span>
        <span className="b-small b-muted b-clamp2">{ev.entry.tagline}</span>
        <span className="b-evcard__foot"><span className="b-mono-sm b-faint">{continuityLabel(ev.entry)}</span><Marks saved={saved} explored={explored} /></span>
      </span>
    </Link>
  );
}

/** Tier 3: supporting. A compact line, no picture. */
function Supporting({ ev, progress, saved, explored }: CardProps) {
  return (
    <Link to={entryRoute(ev.entry.id)} className="b-evcompact" aria-label={label(ev, saved, explored)}>
      <span className="b-stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
        <Meta ev={ev} progress={progress} />
        <span className="b-strong b-clamp2">{ev.entry.name}</span>
        <span className="b-small b-muted b-clamp1">{continuityLabel(ev.entry)} · {ev.entry.tagline}</span>
      </span>
      <Marks saved={saved} explored={explored} />
      <Icon name="arrow" size={14} className="b-row__go" />
    </Link>
  );
}

/** A locked event: its place in the story and where it opens. Never its name, picture, tier or source. */
function LockedEvent({ ev }: { ev: ChronicleEvent }) {
  const hint = unlockHint(ev.entry.gate);
  return (
    <div className="b-evlocked" role="note" aria-label={`An event beyond your progress. Opens at ${hint}.`}>
      <span className="b-jp-sm b-faint" aria-hidden="true">秘</span>
      <span className="b-stack" style={{ gap: 2, flex: 1 }}>
        <span className="b-small b-muted">An event beyond your progress</span>
        <span className="b-mono-sm b-faint"><Icon name="lock" size={11} /> Opens at {hint}</span>
      </span>
      <Link to={b({ screen: 'spoilers' })} className="b-action" aria-label="Open spoiler settings"><span className="b-mono-sm">Progress</span></Link>
    </div>
  );
}

const HitRow = memo(function HitRow({ hit, ev, progress }: { hit: ChronicleHit; ev: ChronicleEvent; progress: BorutoProgress }) {
  const why = hit.via === 'event' ? (hit.matched !== hit.entry.name ? `Also known as ${hit.matched}` : undefined) : `${VIA_LABEL[hit.via]} ${hit.matched}`;
  return (
    <Link to={entryRoute(hit.entry.id)} className="b-evcard b-evcard--row b-evcard--hit" aria-label={`${hit.entry.name}. ${why ?? ''}`}>
      <BorutoImage entry={hit.entry} placement="thumbnail" className="b-evcard__thumb" decorative />
      <span className="b-stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
        <Meta ev={ev} progress={progress} />
        <span className="b-subheading b-clamp2">{hit.entry.name}</span>
        {why ? <span className="b-small b-ice b-clamp1">{why}</span> : null}
      </span>
    </Link>
  );
});
