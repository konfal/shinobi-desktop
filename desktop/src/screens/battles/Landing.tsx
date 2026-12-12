import { useMemo, useState, type KeyboardEvent } from 'react';

import { battleById } from '@/database/battles/catalog';
import { elements } from '@/design-system/tokens';
import {
  battleView, browseIndex, cardOf, featuredBattle, filterOptions, isBattleVisible, searchBattles, SERIES_LABEL, TYPE_LABEL, type BattleCard, type BrowseBy,
} from '@/features/battles/model';
import { useBattleHistory, type BattleSection } from '@/features/battles/store';
import { chapterTitle, lookup, useBattles } from '@/features/battles/useBattles';

import { Link, navigate } from '../../router/router';
import type { BattleCatalogueParams as BattleCatalogueParamsLike, Route } from '../../router/routes';
import { LinkButton } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { BattleRow, BattleTile, Kicker, ReviewState, Stage } from './kit';

export const SECTION_LABEL: Record<BattleSection, string> = {
  overview: 'Overview', progression: 'Progression', tactics: 'Tactics', abilities: 'Abilities', impact: 'Impact', sources: 'Sources', related: 'Related',
};

export const BROWSE: { by: BrowseBy; title: string; kanji: string; blurb: string }[] = [
  { by: 'character', title: 'Character', kanji: '人', blurb: 'Every fight a shinobi took part in' },
  { by: 'arc', title: 'Arc', kanji: '章', blurb: 'Battles in story order' },
  { by: 'ability', title: 'Ability', kanji: '術', blurb: 'Where a technique decided things' },
  { by: 'type', title: 'Battle type', kanji: '型', blurb: 'Duels, team fights, wars of ideas' },
];

const catalogue = (params: BattleCatalogueParamsLike = {}): Route => ({ name: 'battles-catalogue', params });

/**
 * Battle Intelligence (mobile /battles): chapter-sourced analyses of
 * Naruto's battles. Same view model, gates and editorial order as the phone;
 * the desktop composes it as a destination: a featured confrontation, the
 * analyses as cards, and the ways in (filters, browse) grouped by purpose.
 */
export function BattlesScreen() {
  const { battles, progress } = useBattles();
  const opened = useBattleHistory((s) => s.opened);
  const [q, setQ] = useState('');

  const cards = useMemo(
    () => battles.filter((b) => isBattleVisible(b, progress)).map((b) => cardOf(b, progress, lookup)).sort((x, y) => x.priority - y.priority),
    [battles, progress],
  );
  const featured = useMemo(() => featuredBattle(battles, progress, lookup), [battles, progress]);
  const options = useMemo(() => filterOptions(battles, progress), [battles, progress]);
  const counts = useMemo(() => Object.fromEntries(BROWSE.map((x) => [x.by, browseIndex(battles, x.by, progress, lookup).length])), [battles, progress]);
  const hits = useMemo(() => (q.trim() ? searchBattles(battles, q, progress, lookup).slice(0, 5) : []), [battles, q, progress]);
  // Genuine opens only. The featured battle has its own "continue" action, so it is not repeated here.
  const recent = useMemo(
    () => opened.flatMap((o) => { const c = cards.find((x) => x.id === o.id); return c && c.id !== featured?.id ? [{ card: c, section: o.section }] : []; }).slice(0, 3),
    [opened, cards, featured],
  );
  const rest = featured ? cards.filter((c) => c.id !== featured.id) : cards;
  const term = q.trim();

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape' && q) { e.preventDefault(); setQ(''); }
    if (e.key === 'ArrowDown' && hits.length) { e.preventDefault(); (document.querySelector('.bi-hits a') as HTMLElement | null)?.focus(); }
  };

  return (
    <div className="page bi bi-landing">
      <header className="bi-hero">
        <div className="bi-hero__text">
          <Kicker kanji="戦術記録">SHINOBI · Battle Intelligence</Kicker>
          <h1 className="bi-hero__title">How the fights were fought</h1>
          <p className="bi-lead">
            Battle analyses built from the manga: how each fight unfolded, the tactics and techniques that decided it, and what it changed — every line tied to its chapter and kept behind your spoiler setting.
          </p>
          {cards.length ? (
            <p className="bi-hero__facts">
              <span><b>{cards.length}</b>{cards.length === 1 ? ' analysis' : ' analyses'}</span>
              <span><b>{options.arcs.length}</b>{options.arcs.length === 1 ? ' arc' : ' arcs'}</span>
              <span>Every line cited to its chapter</span>
            </p>
          ) : null}
        </div>
        <div className="bi-hero__search">
          <form role="search" onSubmit={(e) => { e.preventDefault(); navigate(catalogue(term ? { q: term } : {})); }}>
            <label className="bi-bigsearch">
              <Icon name="search" size={20} />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onSearchKey}
                placeholder="Search battles, fighters, arcs, techniques" aria-label="Search battles" autoComplete="off"
                aria-describedby="bi-search-help" />
              {q ? <button type="button" className="bi-bigsearch__clear" onClick={() => setQ('')} aria-label="Clear search"><Icon name="close" size={16} /></button> : null}
            </label>
          </form>
          <p id="bi-search-help" className="bi-meta">Enter opens every match in the catalogue · ↓ moves into the results · Esc clears</p>
          {term ? (
            <div className="bi-hits" aria-live="polite">
              {hits.length ? (
                <>
                  {hits.map((h) => <BattleRow key={h.card.id} card={h.card} note={h.matched !== h.card.title ? `Matched: ${h.matched}` : undefined} />)}
                  <Link to={catalogue({ q: term })} className="bi-textlink">See all results <Icon name="arrow" size={14} /></Link>
                </>
              ) : <p className="bi-meta">{`No battle matches “${term}” at your spoiler setting.`}</p>}
            </div>
          ) : null}
        </div>
      </header>

      {!cards.length ? (
        <section className="panel bi-empty">
          <h2 className="subheading">Nothing to analyse yet</h2>
          <p className="small secondary">Every battle opens at the chapter where it begins. Read further, or change how far you are in your spoiler settings, and battles will appear here.</p>
          <LinkButton to={{ name: 'settings' }} variant="ghost" icon="lock">Spoiler settings</LinkButton>
        </section>
      ) : (
        <>
          {/* Featured: chosen by editors in the dashboard, never hard-coded */}
          {featured ? <Featured card={featured} lastSection={opened.find((o) => o.id === featured.id)?.section} /> : null}

          {recent.length ? (
            <section className="bi-block" aria-labelledby="bi-recent">
              <header className="bi-block__head"><h2 className="bi-block__title" id="bi-recent">Continue exploring</h2><p className="bi-meta">Analyses you opened, at the section you left them.</p></header>
              <div className="bi-recent">
                {recent.map(({ card, section }) => <BattleRow key={card.id} card={card} section={section} note={`Last open: ${SECTION_LABEL[section]}`} />)}
              </div>
            </section>
          ) : null}

          {/* The analyses: editorial priority order — there is no popularity data, so none is claimed */}
          <section className="bi-block" aria-labelledby="bi-analyses">
            <header className="bi-block__head bi-block__head--row">
              <div>
                <h2 className="bi-block__title" id="bi-analyses">{featured ? 'More battle analyses' : 'Battle analyses'}</h2>
                <p className="bi-meta">In the order editors recommend reading them.</p>
              </div>
              <LinkButton to={catalogue()} variant="ghost" iconAfter="arrow">{`Full catalogue · ${cards.length}`}</LinkButton>
            </header>
            <nav className="bi-filterbar" aria-label="Open the catalogue filtered by">
              <FilterGroup label="Series" items={options.series.map((s) => ({ key: s, label: SERIES_LABEL[s], to: catalogue({ series: s }) }))} />
              <FilterGroup label="Type" items={options.types.map((t) => ({ key: t, label: TYPE_LABEL[t], to: catalogue({ type: t }) }))} />
              <FilterGroup label="Arc" items={options.arcs.map((a) => ({ key: a.id, label: a.label, to: catalogue({ arc: a.id }) }))} />
            </nav>
            <div className="bi-tilegrid">{rest.slice(0, 8).map((c) => <BattleTile key={c.id} card={c} />)}</div>
            {rest.length > 8 ? <Link to={catalogue()} className="bi-textlink">{`See all ${cards.length}`} <Icon name="arrow" size={14} /></Link> : null}
          </section>

          <section className="bi-block" aria-labelledby="bi-browse">
            <header className="bi-block__head"><h2 className="bi-block__title" id="bi-browse">Browse by</h2></header>
            <div className="bi-tiles">
              {BROWSE.map((x) => (
                <Link key={x.by} to={{ name: 'battles-browse', by: x.by }} className="bi-tile" aria-label={`Browse by ${x.title}, ${counts[x.by]} entries`}>
                  <span className="jp-small bi-seal bi-tile__kanji" aria-hidden="true">{x.kanji}</span>
                  <span className="bi-tile__text">
                    <span className="bi-tile__title">{x.title}</span>
                    <span className="bi-meta">{x.blurb}</span>
                  </span>
                  <span className="bi-tile__count">{`${counts[x.by]} ${counts[x.by] === 1 ? 'entry' : 'entries'}`}</span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function FilterGroup({ label, items }: { label: string; items: { key: string; label: string; to: Route }[] }) {
  if (!items.length) return null;
  return (
    <div className="bi-filtergroup" role="group" aria-label={label}>
      <span className="bi-filtergroup__label">{label}</span>
      <div className="bi-filtergroup__chips">{items.map((x) => <Link key={x.key} to={x.to} className="bi-filter">{x.label}</Link>)}</div>
    </div>
  );
}

/**
 * The featured confrontation: portraits composed around one axis on the
 * battle's element colour, the editorial text beside them in reading order —
 * title, who, where, why — and one primary action. The card is not itself a
 * link: it holds several actions, each its own control.
 */
function Featured({ card, lastSection }: { card: BattleCard; lastSection?: BattleSection }) {
  const { progress } = useBattles();
  const battle = battleById(card.id);
  const v = useMemo(() => (battle ? battleView(battle, progress, lookup, chapterTitle) : null), [battle, progress]);
  const tint = elements[card.element];
  const a = card.sides.a.map((p) => p.name).join(' & ');
  const b = card.sides.b.map((p) => p.name).join(' & ');
  const inside: { n: number; one: string; many: string; section: BattleSection }[] = v ? [
    { n: v.phases.length, one: 'phase', many: 'phases', section: 'progression' as const },
    { n: v.progression.items.length, one: 'moment', many: 'moments', section: 'progression' as const },
    { n: v.tactics.items.length, one: 'tactical read', many: 'tactical reads', section: 'tactics' as const },
    { n: v.interactions.items.length, one: 'technique clash', many: 'technique clashes', section: 'abilities' as const },
  ].filter((x) => x.n > 0) : [];
  return (
    <section className="bi-featured" aria-labelledby="bi-featured-title" style={{ ['--bi-tint' as string]: tint.secondary, ['--bi-glow' as string]: tint.glow, ['--bi-atmo' as string]: tint.atmosphere[0] }}>
      <div className="bi-featured__stage">
        <Stage card={card} size={176} />
      </div>
      <div className="bi-featured__text">
        <Kicker kanji={card.kanji}>Featured analysis</Kicker>
        <h2 className="bi-featured__title" id="bi-featured-title">
          <Link to={{ name: 'battle', id: card.id }}>{card.title}</Link>
        </h2>
        <p className="bi-featured__who">{a && b ? <>{a}<span className="bi-vs" aria-label="versus">vs</span>{b}</> : card.title}</p>
        <p className="bi-meta">{`${card.series} · ${card.arc} · from Ch. ${card.firstChapter}`}</p>
        <p className="bi-featured__teaser">{card.teaser}</p>
        {inside.length ? (
          <ul className="bi-inside" aria-label="Inside this analysis">
            {inside.map((x) => (
              <li key={x.one}>
                <Link to={{ name: 'battle', id: card.id, section: x.section }} className="bi-inside__item">
                  <b>{x.n}</b><span>{x.n === 1 ? x.one : x.many}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="bi-featured__actions">
          <LinkButton to={{ name: 'battle', id: card.id }} iconAfter="arrow" className="bi-cta">Read the analysis</LinkButton>
          {lastSection && lastSection !== 'overview'
            ? <LinkButton to={{ name: 'battle', id: card.id, section: lastSection }} variant="quiet" iconAfter="arrow">{`Continue: ${SECTION_LABEL[lastSection]}`}</LinkButton>
            : <LinkButton to={{ name: 'battle', id: card.id, section: 'progression' }} variant="quiet" iconAfter="arrow">Follow the fight move by move</LinkButton>}
        </div>
        <ReviewState reviewed={card.reviewed} label={card.reviewLabel} />
      </div>
    </section>
  );
}
