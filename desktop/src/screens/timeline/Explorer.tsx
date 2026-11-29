import { useEffect, useMemo, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import type { EntityRef } from '@/database/types';
import { CATEGORY, explorer, explorerFacets, visibleEntity, type ExplorerRow, type HistoryCategory } from '@/features/timeline/engine/history';
import { useHistory } from '@/features/timeline/store/history';
import { useUser } from '@/store/user';
import { markFor } from '@/utils/mark';
import { elements } from '@/design-system/tokens';

import { elementStyle } from '../../design/theme';
import { Link, navigate } from '../../router/router';
import { Art } from '../../ui/Art';
import { Button } from '../../ui/Button';
import { EditorialLabel } from '../../ui/Editorial';
import { SidePanel } from '../../ui/Dialog';
import { Icon } from '../../ui/Icon';
import { useRememberedScroll } from './Atlas';
import { CategoryMark, CertaintyNode, DatingChip, Withheld } from './kit';

/**
 * The Timeline Explorer: every visible event, in order, grouped by era.
 * Filterable by category, person or place, by text, and to major events.
 * The node's shape says how firmly an event is placed; events that
 * happened during another event hang off it rather than pretending to a date.
 */
export function TimelineExplorerScreen({ era, entity: linkEntity }: { era?: string; entity?: EntityRef }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const state = useHistory((s) => s.explorer);
  const setExplorer = useHistory((s) => s.setExplorer);
  const records = useHistory((s) => s.records);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const entity = linkEntity ?? state.entity;
  const entityName = entity ? visibleEntity(entity, progress)?.name : undefined;
  const scale = state.majorOnly ? 'major' as const : undefined;
  const { sections, total, hiddenEras } = useMemo(
    () => explorer(progress, { categories: state.categories, entity: entityName ? entity : undefined, query: state.query, scale }),
    [progress, state.categories, entityName, entity, state.query, scale],
  );
  const facets = useMemo(() => explorerFacets(progress), [progress]);
  const active = state.categories.length + (entityName ? 1 : 0) + (state.majorOnly ? 1 : 0);
  const filtered = active > 0 || !!state.query.trim();
  useRememberedScroll('explorer', !era && !filtered);

  // A link from an era opens on that era.
  useEffect(() => {
    if (!era) return;
    const t = window.setTimeout(() => document.getElementById(`tl-era-${era}`)?.scrollIntoView({ block: 'start' }), 60);
    return () => window.clearTimeout(t);
  }, [era]);

  const toggle = (id: string) => setExplorer({ collapsed: state.collapsed.includes(id) ? state.collapsed.filter((x) => x !== id) : [...state.collapsed, id] });
  const clear = () => {
    setExplorer({ categories: [], entity: undefined, query: '', majorOnly: false });
    if (linkEntity) navigate({ name: 'timeline-explore' }, { replace: true });
  };

  return (
    <div className="page tl-explorer">
      <header className="page-head">
        <EditorialLabel>Timeline · 年表</EditorialLabel>
        <h1 className="title">Every event, in order</h1>
        <p className="small secondary page-head__lead">Order comes from the story’s own evidence — what caused what, what came before what. Where it gives no date, neither do we.</p>
        <div className="legend" aria-label="Legend: filled node, established order; ring, approximate; dashed ring, uncertain.">
          <span><CertaintyNode certainty="established" /> Established</span>
          <span><CertaintyNode certainty="approximate" /> Approximate</span>
          <span><CertaintyNode certainty="uncertain" /> Uncertain</span>
        </div>
      </header>

      <div className="tl-explorer__body">
        <div className="tl-explorer__main">
          <div className="tl-search">
            <label className="field field--search">
              <Icon name="search" size={16} />
              <input type="search" value={state.query} onChange={(e) => setExplorer({ query: e.target.value })} placeholder="Search events, people, places" aria-label="Search the timeline" />
            </label>
            <Button variant={active ? 'ghost' : 'quiet'} className="tl-search__filters" onClick={() => setFiltersOpen(true)} aria-label={`Filters${active ? `, ${active} active` : ''}`}>
              {active ? `Filters · ${active}` : 'Filters'}
            </Button>
          </div>
          {filtered ? (
            <p className="active-filters caption secondary">
              {`${total} event${total === 1 ? '' : 's'} match`}
              {entityName ? <span className="accent-2">{` · involving ${entityName}`}</span> : null}
              <button type="button" className="link-btn accent-link" onClick={clear}>Clear</button>
            </p>
          ) : null}

          {sections.length ? sections.map((s) => {
            const collapsed = state.collapsed.includes(s.era.id);
            return (
              <section key={s.era.id} className="tl-era" id={`tl-era-${s.era.id}`} style={elementStyle(s.era.element)}>
                <header className="tl-era__head">
                  <button type="button" className="tl-era__toggle" aria-expanded={!collapsed} onClick={() => toggle(s.era.id)}>
                    <span className="tl-era__seal">{s.era.period?.kanji}</span>
                    <span className="tl-era__text">
                      <span className="subheading">{s.era.name}</span>
                      <span className="caption muted">{`${s.rows.length} event${s.rows.length === 1 ? '' : 's'}${s.hidden ? ` · ${s.hidden} hidden` : ''} · ${s.era.period?.span ?? ''}`}</span>
                    </span>
                    <span className="tl-era__chev" aria-hidden="true">›</span>
                  </button>
                  <Link to={{ name: 'timeline-era', id: s.era.id }} className="icon-btn" aria-label={`About ${s.era.name}`}><Icon name="info" size={18} /></Link>
                </header>
                {collapsed ? null : (
                  <div className="tl-spine">
                    {s.rows.map((r) => <EventRow key={r.event.id} row={r} studied={!!records[r.event.id]?.readAt} />)}
                    {s.hidden && !filtered ? <Withheld count={s.hidden} what="event" /> : null}
                  </div>
                )}
              </section>
            );
          }) : (
            <div className="empty-inline">
              <span className="subheading">Nothing matches</span>
              <span className="small secondary">Try fewer filters. Events beyond your spoiler setting are never shown or counted in results.</span>
            </div>
          )}
          {hiddenEras && !filtered ? <Withheld count={hiddenEras} what="era" /> : null}
        </div>

        <aside className="tl-explorer__filters" aria-label="Filter the timeline">
          <Filters facets={facets} />
        </aside>
      </div>

      <SidePanel open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filter the timeline">
        <Filters facets={facets} />
        <Button onClick={() => setFiltersOpen(false)}>Show results</Button>
      </SidePanel>
    </div>
  );
}

function EventRow({ row, studied }: { row: ExplorerRow; studied: boolean }) {
  const { event: e, within, people } = row;
  const major = e.history?.scale === 'major';
  return (
    <div className="tl-row" data-nested={within ? true : undefined}>
      <span className="tl-row__node"><CertaintyNode certainty={e.chronology?.certainty ?? 'uncertain'} major={major} /></span>
      <Link to={{ name: 'timeline-event', id: e.id }} className="tl-card" style={elementStyle(e.element)}>
        <span className="tl-card__top">
          <CategoryMark category={e.history?.category} tint={elements[e.element].secondary} />
          {studied ? <span className="caption muted">Read</span> : null}
        </span>
        <span className="tl-card__main">
          <span className="tl-card__text">
            <span className="subheading">{e.name}</span>
            <span className="small secondary">{row.summary ?? e.tagline}</span>
            {row.reason ? <span className="caption accent-2">{row.reason}</span> : null}
            {within ? <span className="caption muted">{`During: ${within.name}`}</span> : null}
          </span>
          {major ? <Art entity={{ kind: 'event', id: e.id }} placement="thumbnail" element={e.element} className="tl-card__thumb" /> : null}
        </span>
        <span className="tl-card__foot">
          <DatingChip event={e} />
          <span className="tl-card__people">
            {people.slice(0, 3).map((p) => (
              <span key={p.id} className="person-chip" style={elementStyle(p.element)}>
                <span className="jp-small">{markFor(p.nameJp, elements[p.element].kanji, 1)}</span>
                <span className="caption secondary">{p.name.split(' ')[0]}</span>
              </span>
            ))}
          </span>
        </span>
      </Link>
    </div>
  );
}

function Filters({ facets }: { facets: ReturnType<typeof explorerFacets> }) {
  const state = useHistory((s) => s.explorer);
  const set = useHistory((s) => s.setExplorer);
  const toggleCat = (c: HistoryCategory) => set({ categories: state.categories.includes(c) ? state.categories.filter((x) => x !== c) : [...state.categories, c] });
  const pick = (r: EntityRef) => set({ entity: state.entity?.id === r.id && state.entity.kind === r.kind ? undefined : r });
  return (
    <div className="filters">
      <label className="switch-row">
        <span><span className="bodyStrong">Major events only</span><span className="caption secondary">Turning points with a full historical dossier.</span></span>
        <input type="checkbox" className="switch" checked={state.majorOnly} onChange={(e) => set({ majorOnly: e.target.checked })} />
      </label>
      <FilterGroup title="Category">
        {facets.categories.map(({ category, count }) => (
          <FilterChip key={category} selected={state.categories.includes(category)} onClick={() => toggleCat(category)}>
            <span className="jp-small">{CATEGORY[category].mark}</span>{`${CATEGORY[category].plural} · ${count}`}
          </FilterChip>
        ))}
      </FilterGroup>
      <FilterGroup title="People">
        {facets.people.map(({ entity, count }) => (
          <FilterChip key={entity.id} selected={state.entity?.kind === 'character' && state.entity.id === entity.id} onClick={() => pick({ kind: 'character', id: entity.id })}>{`${entity.name} · ${count}`}</FilterChip>
        ))}
      </FilterGroup>
      <FilterGroup title="Villages, clans and places">
        {facets.places.map(({ entity, count }) => {
          const kind = 'kind' in entity ? entity.kind : 'village';
          return <FilterChip key={entity.id} selected={state.entity?.id === entity.id} onClick={() => pick({ kind, id: entity.id } as EntityRef)}>{`${entity.name} · ${count}`}</FilterChip>;
        })}
      </FilterGroup>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="filter-group"><span className="label muted">{title}</span><div className="chips">{children}</div></div>;
}

function FilterChip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className="filter-chip" role="checkbox" aria-checked={selected} onClick={onClick}>{children}</button>;
}
