import { useMemo, useState } from 'react';

import {
  browseIndex, cardOf, featuredBattle, filterOptions, isBattleVisible, searchBattles, SERIES_LABEL, TYPE_LABEL, type BrowseBy,
} from '@/features/battles/model';
import { useBattleHistory } from '@/features/battles/store';
import { lookup, useBattles } from '@/features/battles/useBattles';

import { Link, navigate } from '../../router/router';
import type { BattleCatalogueParams as BattleCatalogueParamsLike } from '../../router/routes';
import { LinkButton } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { BattleRow, Kicker, ReviewState, Versus } from './kit';

const SECTION_LABEL = {
  overview: 'Overview', progression: 'Progression', tactics: 'Tactics', abilities: 'Abilities', impact: 'Impact', sources: 'Sources', related: 'Related',
} as const;

export const BROWSE: { by: BrowseBy; title: string; kanji: string }[] = [
  { by: 'character', title: 'Character', kanji: '人' },
  { by: 'arc', title: 'Arc', kanji: '章' },
  { by: 'ability', title: 'Ability', kanji: '術' },
  { by: 'type', title: 'Battle type', kanji: '型' },
];

/**
 * Battle Intelligence (mobile /battles): chapter-sourced analyses of
 * Naruto's battles. Same view model, gates and editorial order as the phone;
 * on the desktop the analyses and the ways in sit side by side.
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
  const recent = useMemo(
    () => opened.flatMap((o) => { const c = cards.find((x) => x.id === o.id); return c ? [{ card: c, section: o.section }] : []; }).slice(0, 3),
    [opened, cards],
  );
  const catalogue = (params: BattleCatalogueParamsLike = {}) => ({ name: 'battles-catalogue' as const, params });

  return (
    <div className="page bi">
      <header className="page-head bi-head">
        <Kicker kanji="戦術記録">SHINOBI · Battle Intelligence</Kicker>
        <h1 className="title">How the fights were fought</h1>
        <p className="body secondary page-head__lead">
          Battle analyses built from the manga: how each fight unfolded, the tactics and techniques that decided it, and what it changed — every line tied to its chapter and kept behind your spoiler setting.
        </p>
        <form className="bi-searchform" role="search" onSubmit={(e) => { e.preventDefault(); navigate(catalogue(q.trim() ? { q: q.trim() } : {})); }}>
          <label className="field field--search bi-search">
            <Icon name="search" size={16} />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Battles, fighters, arcs, techniques" aria-label="Search battles" autoComplete="off" />
          </label>
        </form>
        {q.trim() ? (
          <div className="bi-hits" aria-live="polite">
            {hits.length ? (
              <>
                {hits.map((h) => <BattleRow key={h.card.id} card={h.card} note={h.matched !== h.card.title ? `Matched: ${h.matched}` : undefined} />)}
                <Link to={catalogue({ q: q.trim() })} className="text-btn bi-more">See all results</Link>
              </>
            ) : <p className="small muted">{`No battle matches “${q.trim()}” at your spoiler setting.`}</p>}
          </div>
        ) : null}
      </header>

      {!cards.length ? (
        <section className="panel bi-empty">
          <h2 className="subheading">Nothing to analyse yet</h2>
          <p className="small secondary">Every battle opens at the chapter where it begins. Read further, or change how far you are in your spoiler settings, and battles will appear here.</p>
          <LinkButton to={{ name: 'settings' }} variant="ghost" icon="lock">Spoiler settings</LinkButton>
        </section>
      ) : (
        <>
          <nav className="chips bi-filters" aria-label="Open the catalogue filtered by">
            <Link to={catalogue()} className="filter-chip">{`All ${cards.length}`}</Link>
            {options.series.map((s) => <Link key={s} to={catalogue({ series: s })} className="filter-chip">{SERIES_LABEL[s]}</Link>)}
            {options.arcs.map((a) => <Link key={a.id} to={catalogue({ arc: a.id })} className="filter-chip">{a.label}</Link>)}
            {options.types.map((t) => <Link key={t} to={catalogue({ type: t })} className="filter-chip">{TYPE_LABEL[t]}</Link>)}
          </nav>

          <div className="bi-columns">
            <div className="bi-main">
              {/* Featured: chosen by editors in the dashboard, never hard-coded */}
              {featured ? (
                <Link to={{ name: 'battle', id: featured.id }} className="bi-featured" aria-label={`Featured analysis: ${featured.title}`}>
                  <Kicker>Featured analysis</Kicker>
                  <Versus card={featured} size={120} />
                  <span className="bi-featured__text">
                    <span className="heading">{featured.title}</span>
                    <span className="caption muted">{`${featured.series} · ${featured.arc}`}</span>
                    <span className="small secondary">{featured.teaser}</span>
                    <ReviewState reviewed={featured.reviewed} label={featured.reviewLabel} />
                  </span>
                  <span className="bi-cta caption">Read the analysis <Icon name="arrow" size={14} /></span>
                </Link>
              ) : null}

              {/* The analyses: editorial priority order — there is no popularity data, so none is claimed */}
              <section className="bi-block" aria-labelledby="bi-analyses">
                <Kicker>Battle analyses</Kicker>
                <p className="caption muted" id="bi-analyses">In the order editors recommend reading them.</p>
                <div className="bi-rows">{cards.slice(0, 8).map((c) => <BattleRow key={c.id} card={c} />)}</div>
                {cards.length > 8 ? <Link to={catalogue()} className="text-btn bi-more">{`See all ${cards.length}`}</Link> : null}
              </section>
            </div>

            <aside className="bi-aside">
              {/* Continue exploring: only what this reader genuinely opened */}
              {recent.length ? (
                <section className="bi-block">
                  <Kicker>Continue exploring</Kicker>
                  <div className="bi-rows">
                    {recent.map(({ card, section }) => <BattleRow key={card.id} card={card} section={section} note={`Last open: ${SECTION_LABEL[section]}`} />)}
                  </div>
                </section>
              ) : null}
              <section className="bi-block">
                <Kicker>Browse by</Kicker>
                <div className="bi-tiles">
                  {BROWSE.map((x) => (
                    <Link key={x.by} to={{ name: 'battles-browse', by: x.by }} className="bi-tile" aria-label={`Browse by ${x.title}, ${counts[x.by]} entries`}>
                      <span className="jp-small bi-seal">{x.kanji}</span>
                      <span className="subheading">{x.title}</span>
                      <span className="caption muted">{`${counts[x.by]} ${counts[x.by] === 1 ? 'entry' : 'entries'}`}</span>
                    </Link>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
