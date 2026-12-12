import { useMemo, useState } from 'react';

import type { BattleType } from '@/database/battles/schema';
import {
  arcTitle, browseIndex, catalogue, filterOptions, searchBattles, SERIES_LABEL, TYPE_LABEL, type BattleFilters, type BrowseBy,
} from '@/features/battles/model';
import { lookup, useBattles } from '@/features/battles/useBattles';

import { Link, navigate } from '../../router/router';
import type { BattleCatalogueParams } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { BattleRow, Kicker } from './kit';

const clean = (p: BattleCatalogueParams): BattleFilters => ({
  q: p.q || undefined,
  series: p.series === 'naruto' || p.series === 'shippuden' ? p.series : undefined,
  arc: p.arc || undefined,
  type: p.type && p.type in TYPE_LABEL ? (p.type as BattleType) : undefined,
  character: p.character || undefined,
  ability: p.ability || undefined,
});

const toParams = (f: BattleFilters): BattleCatalogueParams =>
  Object.fromEntries(Object.entries(f).filter(([, v]) => v)) as BattleCatalogueParams;

/**
 * Every battle the reader can see (mobile /battles/catalogue), with live
 * search and combinable filters kept in the URL, so Back and shared links
 * keep the same view. On the desktop the filters are a side column.
 */
export function BattleCatalogueScreen({ params }: { params: BattleCatalogueParams }) {
  const { battles, progress } = useBattles();
  const filters = clean(params);
  const [q, setQ] = useState(filters.q ?? '');

  // Replace, not push: refining a filter is one place in history.
  const set = (patch: Partial<BattleFilters>) => navigate({ name: 'battles-catalogue', params: toParams({ ...filters, ...patch }) }, { replace: true });

  const options = useMemo(() => filterOptions(battles, progress), [battles, progress]);
  const term = q.trim();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- filters is rebuilt from params each render
  const results = useMemo(() => catalogue(battles, { ...filters, q: term || undefined }, progress, lookup), [battles, JSON.stringify(filters), term, progress]);
  const matched = useMemo(() => (term ? new Map(searchBattles(battles, term, progress, lookup).map((h) => [h.card.id, h.matched])) : new Map<string, string>()), [battles, term, progress]);

  // Facet filters arrive from Browse; their label is found the same way Browse shows it.
  const facetLabel = (by: BrowseBy, id?: string) => (id ? browseIndex(battles, by, progress, lookup).find((f) => f.id === id)?.label : undefined);
  const character = facetLabel('character', filters.character);
  const ability = facetLabel('ability', filters.ability);
  const offArc = filters.arc && !options.arcs.some((a) => a.id === filters.arc);
  const active = !!(filters.series || filters.arc || filters.type || filters.character || filters.ability || term);

  return (
    <div className="page bi">
      <header className="page-head">
        <Kicker kanji="戦">Battle Intelligence</Kicker>
        <h1 className="title">All battles</h1>
      </header>

      <div className="bi-catalogue">
        <aside className="bi-tools" aria-label="Filters">
          <form role="search" onSubmit={(e) => { e.preventDefault(); set({ q: term || undefined }); }}>
            <label className="field field--search bi-search">
              <Icon name="search" size={16} />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => { if ((filters.q ?? '') !== term) set({ q: term || undefined }); }}
                placeholder="Battles, fighters, arcs, techniques" aria-label="Search battles" autoComplete="off" />
            </label>
          </form>
          <Group label="Series">
            <Toggle label="All" on={!filters.series} onClick={() => set({ series: undefined })} />
            {options.series.map((s) => <Toggle key={s} label={SERIES_LABEL[s]} on={filters.series === s} onClick={() => set({ series: filters.series === s ? undefined : s })} />)}
          </Group>
          <Group label="Type">
            <Toggle label="Any" on={!filters.type} onClick={() => set({ type: undefined })} />
            {options.types.map((t) => <Toggle key={t} label={TYPE_LABEL[t]} on={filters.type === t} onClick={() => set({ type: filters.type === t ? undefined : t })} />)}
          </Group>
          <Group label="Arc">
            <Toggle label="Any" on={!filters.arc} onClick={() => set({ arc: undefined })} />
            {options.arcs.map((a) => <Toggle key={a.id} label={a.label} on={filters.arc === a.id} onClick={() => set({ arc: filters.arc === a.id ? undefined : a.id })} />)}
          </Group>
          {active ? <button type="button" className="text-btn" onClick={() => { setQ(''); navigate({ name: 'battles-catalogue', params: {} }, { replace: true }); }}>Clear all filters</button> : null}
        </aside>

        <section className="bi-results" aria-label="Battles">
          {character || ability || offArc ? (
            <div className="chips">
              {character ? <Toggle label={`Fighter: ${character} ×`} on onClick={() => set({ character: undefined })} /> : null}
              {ability ? <Toggle label={`Technique: ${ability} ×`} on onClick={() => set({ ability: undefined })} /> : null}
              {offArc ? <Toggle label={`Arc: ${arcTitle(filters.arc!)} ×`} on onClick={() => set({ arc: undefined })} /> : null}
            </div>
          ) : null}
          <p className="caption muted" aria-live="polite">{`${results.length} ${results.length === 1 ? 'battle' : 'battles'}${active ? ' match' : ''}`}</p>
          <div className="bi-rows bi-rows--grid">
            {results.map((c) => {
              const m = matched.get(c.id);
              return <BattleRow key={c.id} card={c} note={m && m !== c.title ? `Matched: ${m}` : undefined} />;
            })}
          </div>
          {!results.length ? (
            <div className="panel">
              <h2 className="subheading">No battles match</h2>
              <p className="small secondary">Nothing at your spoiler setting fits these filters. Battles appear as you read further, and more analyses are being researched.</p>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bi-group" role="group" aria-label={label}>
      <span className="label muted">{label}</span>
      <div className="chips">{children}</div>
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return <button type="button" className="toggle-chip" aria-pressed={on} onClick={onClick}>{label}</button>;
}

const BROWSE_TITLE: Record<BrowseBy, { title: string; tab: string; caption: string; param: 'character' | 'arc' | 'ability' | 'type' }> = {
  character: { title: 'By character', tab: 'Character', caption: 'Fighters you can find in the analyses so far.', param: 'character' },
  arc: { title: 'By arc', tab: 'Arc', caption: 'Where in the story each battle takes place.', param: 'arc' },
  ability: { title: 'By ability', tab: 'Ability', caption: 'Techniques the analyses examine — not every technique used.', param: 'ability' },
  type: { title: 'By battle type', tab: 'Type', caption: 'A battle can be more than one type.', param: 'type' },
};

/** Browse the visible battles by one facet (mobile /battles/browse); each entry opens the filtered catalogue. */
export function BattleBrowseScreen({ by: raw }: { by?: string }) {
  const { battles, progress } = useBattles();
  const by: BrowseBy = raw === 'arc' || raw === 'ability' || raw === 'type' ? raw : 'character';
  const facets = useMemo(() => browseIndex(battles, by, progress, lookup), [battles, by, progress]);
  const meta = BROWSE_TITLE[by];

  return (
    <div className="page bi">
      <header className="page-head">
        <Kicker kanji="戦">Battle Intelligence</Kicker>
        <h1 className="title">{meta.title}</h1>
        <p className="body secondary">{meta.caption}</p>
      </header>
      <nav className="tabs" aria-label="Browse by">
        {(Object.keys(BROWSE_TITLE) as BrowseBy[]).map((k) => (
          <Link key={k} to={{ name: 'battles-browse', by: k }} className="tab" aria-current={k === by ? 'page' : undefined}
            onClick={(e) => { e.preventDefault(); navigate({ name: 'battles-browse', by: k }, { replace: true }); }}>{BROWSE_TITLE[k].tab}</Link>
        ))}
      </nav>
      <div className="bi-facets">
        {facets.map((f) => (
          <Link key={f.id} to={{ name: 'battles-catalogue', params: { [meta.param]: f.id } }} className="bi-facet">
            <span className="subheading">{f.label}</span>
            <span className="caption muted">{`${f.count} ${f.count === 1 ? 'battle' : 'battles'}`}</span>
            <Icon name="arrow" size={16} />
          </Link>
        ))}
        {!facets.length ? <p className="small muted">Nothing to browse at your spoiler setting yet.</p> : null}
      </div>
    </div>
  );
}
