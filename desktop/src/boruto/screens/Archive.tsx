import { useEffect, useMemo, useState } from 'react';

import { CATEGORY_META, type ArchiveFilter } from '@/boruto/explore/categoryMeta';
import {
  ABILITY_LABEL, ABILITY_ORDER, archive, ERA_LABEL, ERA_ORDER, eraEntries, isVisible, parseCategory, placeRegions, searchBoruto, SOURCE_LABEL,
  type ArchiveCategory, type SortKey,
} from '@/boruto/content/repository';
import type { AbilityType, BorutoEntry, BorutoEra, BorutoSource } from '@/boruto/content/schema';
import { useBoruto } from '@/boruto/store';

import { navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { ArchiveTile, CharacterCard } from '../ui/Cards';
import { BEmpty, BLinkButton, Chip, PageHead } from '../ui/Kit';
import { SearchField } from '../ui/SearchField';

const SOURCES: BorutoSource[] = ['manga', 'anime', 'tbv', 'anime-only', 'novel', 'movie'];
const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

/**
 * One category's archive (phone: ArchiveScreen). The category decides the
 * layout (portraits, technical cards, rosters, places by land) and which
 * filters exist. On the desktop every choice stays visible at once, in one
 * compact bar above the results rather than a sheet or a side column, so
 * the results take the window's width: pictures are shown large enough to
 * recognise who and what they show (ArchiveTile), not as row thumbnails.
 * There is no Events archive: old links land in the Chronicle.
 */
export function BorutoArchive({ category: raw, type, placeKind, q }: { category: string; type?: string; placeKind?: string; q?: string }) {
  useEffect(() => {
    if (raw === 'events') navigate(b({ screen: 'chronicle', ...(q ? { q } : {}) }), { replace: true });
  }, [raw, q]);
  if (raw === 'events') return null;
  const parsed = parseCategory(raw);
  if (!parsed) {
    return (
      <div className="b-page b-page--narrow">
        <BEmpty kanji="無" title="No such archive" body="This link points to a category the Boruto encyclopedia does not have." action={{ label: 'Open Explore', to: b({ screen: 'explore' }) }} />
      </div>
    );
  }
  return <Archive key={parsed.category} category={parsed.category} initial={{ type, q, placeKind: parsed.placeKind ?? placeKind }} />;
}

function Archive({ category, initial }: { category: ArchiveCategory; initial: { type?: string; placeKind?: string; q?: string } }) {
  const meta = CATEGORY_META[category];
  const spoilers = useBoruto((s) => s.spoilers);
  const pushSearch = useBoruto((s) => s.pushSearch);

  const [query, setQuery] = useState(initial.q ?? '');
  const [era, setEra] = useState<BorutoEra | undefined>();
  const [source, setSource] = useState<BorutoSource | undefined>();
  const [ability, setAbility] = useState<AbilityType | undefined>(() => (initial.type && initial.type in ABILITY_LABEL ? initial.type as AbilityType : undefined));
  const [placeKind, setPlaceKind] = useState<'village' | 'location' | undefined>(() => (initial.placeKind === 'village' || initial.placeKind === 'location' ? initial.placeKind : undefined));
  const [region, setRegion] = useState<string | undefined>();
  const [sort, setSort] = useState<SortKey>(meta.defaultSort);

  const has = (f: ArchiveFilter) => meta.filters.includes(f);
  // Only eras the reader may know are offered (an era's name can be a spoiler).
  const eras = useMemo(() => {
    const open = new Set(eraEntries().filter((e) => isVisible(e, spoilers)).map((e) => e.era));
    return ERA_ORDER.filter((e) => open.has(e));
  }, [spoilers]);
  const regions = useMemo(() => (meta.filters.includes('region') ? placeRegions(spoilers) : []), [meta.filters, spoilers]);
  const sources = useMemo(() => SOURCES.filter((s) => archive({ category }, spoilers).open.some((e) => e.sources.includes(s))), [category, spoilers]);

  const result = useMemo(() => {
    const base = archive({ category, era, source, ability, placeKind, region, sort }, spoilers);
    if (!query.trim()) return base;
    const allowed = new Set(base.open.map((e) => e.id));
    return { open: searchBoruto(query, spoilers, { category, limit: 500 }).map((h) => h.entry).filter((e) => allowed.has(e.id)), locked: 0 };
  }, [category, era, source, ability, placeKind, region, sort, query, spoilers]);

  const clear = () => { setQuery(''); setEra(undefined); setSource(undefined); setAbility(undefined); setPlaceKind(undefined); setRegion(undefined); setSort(meta.defaultSort); };
  const changed = !!(era || source || ability || placeKind || region || sort !== meta.defaultSort);
  const searching = !!query.trim();

  const filters = (
    <>
      {has('ability') ? (
        <FilterLine label="Family" any="All families" options={ABILITY_ORDER.map((t) => ({ key: t, label: ABILITY_LABEL[t] }))} value={ability} onChange={(v) => setAbility(v as AbilityType | undefined)} />
      ) : null}
      {has('placeKind') ? (
        <FilterLine label="Kind" any="Villages and locations" options={[{ key: 'village', label: 'Hidden villages' }, { key: 'location', label: 'Lands & landmarks' }]} value={placeKind} onChange={(v) => setPlaceKind(v as 'village' | 'location' | undefined)} />
      ) : null}
      {has('era') && eras.length ? <FilterLine label="Era" any="Every era" options={eras.map((e) => ({ key: e, label: ERA_LABEL[e] }))} value={era} onChange={(v) => setEra(v as BorutoEra | undefined)} /> : null}
      {has('source') && sources.length > 1 ? <FilterLine label="Source" any="Any source" options={sources.map((s) => ({ key: s, label: SOURCE_LABEL[s] }))} value={source} onChange={(v) => setSource(v as BorutoSource | undefined)} /> : null}
      {has('region') && regions.length > 1 ? <FilterLine label="Land" any="Every land" options={regions.map((r) => ({ key: r, label: r }))} value={region} onChange={setRegion} /> : null}
      {meta.sorts.length > 1 ? (
        <fieldset className="b-filter">
          <legend className="b-label b-muted">Sort</legend>
          <div className="b-chips">{meta.sorts.map((s) => <Chip key={s.key} label={s.label} selected={sort === s.key} onClick={() => setSort(s.key)} />)}</div>
        </fieldset>
      ) : null}
      {changed ? <button type="button" className="b-action" onClick={clear}><span>Reset filters</span><Icon name="undo" size={14} /></button> : null}
    </>
  );

  return (
    <div className="b-page b-page--wide b-archive-page">
      <PageHead eyebrow={`Archive · ${meta.kanji}`} title={meta.title} lead={meta.description}>
        <div className="b-archive__tools">
          <SearchField value={query} onChange={setQuery} onSubmit={() => pushSearch(query)} placeholder={`Search ${meta.title.toLowerCase()}…`} label={`Search ${meta.title} only`} />
          {category === 'places' ? <BLinkButton action={{ label: 'Open the Atlas', to: b({ screen: 'atlas' }) }} variant="ghost" /> : null}
        </div>
      </PageHead>

      <div className="b-archive">
        <div className="b-archive__filters" role="group" aria-label="Filter and sort">{filters}</div>
        <section className="b-archive__list" aria-label={meta.title}>
          <div className="b-archive__count">
            <span className="b-mono-sm b-muted" role="status">{result.open.length} {result.open.length === 1 ? 'entry' : 'entries'}{searching ? ' · by relevance' : ''}</span>
            {result.locked > 0 ? (
              <a className="b-lockednote" href="#/boruto/spoilers" aria-label={`${result.locked} more hidden by spoiler protection. Open spoiler settings.`}>
                <Icon name="lock" size={12} /><span className="b-mono-sm">{result.locked} beyond your progress</span>
              </a>
            ) : null}
          </div>
          {result.open.length ? <Entries layout={meta.layout} list={result.open} searching={searching} /> : (
            <BEmpty kanji={searching ? '探' : '空'} title={searching ? 'Nothing matches' : 'Nothing here yet'}
              body={searching
                ? `No ${meta.title.toLowerCase()} match. Try another spelling, a nickname or the Japanese name — or search the whole encyclopedia from Explore.`
                : result.locked ? 'Everything here is beyond your current progress.' : 'No entries match these filters.'}
              action={result.locked && !searching ? { label: 'Spoiler settings', to: b({ screen: 'spoilers' }) } : { label: 'Clear filters', onClick: clear }} />
          )}
        </section>
      </div>
    </div>
  );
}

/** Lays entries out for the category: people as portraits, abilities as technical cards, groups as rosters, places under their land. */
function Entries({ layout, list, searching }: { layout: (typeof CATEGORY_META)[ArchiveCategory]['layout']; list: BorutoEntry[]; searching: boolean }) {
  if (layout === 'portraits') return <div className="b-grid b-grid--portraits b-grid--archive">{list.map((e) => <CharacterCard key={e.id} entry={e} />)}</div>;
  if (layout === 'technical' || layout === 'roster') return <div className="b-grid b-grid--tiles" data-layout={layout}>{list.map((e) => <ArchiveTile key={e.id} entry={e} />)}</div>;
  if (layout === 'places' && !searching) {
    const byRegion = new Map<string, BorutoEntry[]>();
    for (const e of list) {
      const r = e.place?.region ?? 'Not on the Atlas';
      byRegion.set(r, [...(byRegion.get(r) ?? []), e]);
    }
    return (
      <div className="b-stack" style={{ gap: 40 }}>
        {[...byRegion.entries()].map(([r, items]) => (
          <section key={r} aria-label={r} className="b-stack" style={{ gap: 16 }}>
            <div className="b-grouphead b-grouphead--land"><h3 className="b-subheading">{r}</h3><span className="b-mono-sm b-muted">{items.length} {items.length === 1 ? 'place' : 'places'}</span></div>
            <div className="b-grid b-grid--tiles" data-layout="environment">{items.map((e) => <ArchiveTile key={e.id} entry={e} />)}</div>
          </section>
        ))}
      </div>
    );
  }
  return <div className="b-grid b-grid--tiles">{list.map((e) => <ArchiveTile key={e.id} entry={e} note={layout === 'places' && e.place ? `${e.place.region} · ${e.tagline}` : undefined} />)}</div>;
}

function FilterLine({ label, any, options, value, onChange }: { label: string; any: string; options: { key: string; label: string }[]; value?: string; onChange: (v: string | undefined) => void }) {
  return (
    <fieldset className="b-filter">
      <legend className="b-label b-muted">{label}</legend>
      <div className="b-chips">
        <Chip label={any} selected={!value} onClick={() => onChange(undefined)} />
        {options.map((o) => <Chip key={o.key} label={o.label} selected={value === o.key} onClick={() => onChange(value === o.key ? undefined : o.key)} />)}
      </div>
    </fieldset>
  );
}
