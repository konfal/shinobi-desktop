import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { getVisibleEntity, searchDocs, type AnyEntity } from '@/database/repository';
import { elements } from '@/design-system/tokens';
import { getFeature } from '@/features/directory/registry';
import { narutoQueries } from '@/features/search/narutoHistory';
import { useUser } from '@/store/user';

import { useUi } from '../app/uiStore';
import { KIND_SINGULAR, keyOf, markOf } from '../lib/entities';
import { paletteResults, selectable, type PaletteItem } from '../lib/palette';
import { navigate } from '../router/router';
import { recordRoute } from '../router/routes';
import { openRelated } from '../screens/recordExtras';
import { Art } from '../ui/Art';
import { Icon } from '../ui/Icon';
import { EntityRow } from '../ui/EntityCard';

import { ALL_NAV } from './nav';

const SUGGESTIONS = ['Rasengan', 'Uchiha', 'Konoha', 'Kakashi', 'Land of Fire'];
/** Search finds features and intents too; these show how (as on mobile). */
// The mobile search suggestions (app/search.tsx).
const FEATURE_SUGGESTIONS = ['World Atlas', 'Chapter Finder', 'Write an essay', 'Kakashi’s history', 'Investigations'];

/**
 * Global search (Ctrl+K or "/"): records, desktop screens and SHINOBI's
 * features in one place. Spoiler-aware through the shared search. Features
 * that are not on the desktop yet are listed for orientation, marked, and
 * cannot be activated.
 */
export function CommandPalette() {
  const open = useUi((s) => s.paletteOpen);
  if (!open) return null;
  return <PaletteDialog />;
}

function PaletteDialog() {
  const setPalette = useUi((s) => s.setPalette);
  const progress = useUser((s) => s.progress);
  const searchHistory = useUser((s) => s.searchHistory);
  const recentSearches = useMemo(() => narutoQueries(searchHistory, progress), [searchHistory, progress]);
  const recent = useUser((s) => s.recent);
  const pushSearch = useUser((s) => s.pushSearch);
  const clearSearches = useUser((s) => s.clearSearches);
  const version = useContentVersion();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // Built once per content snapshot (cached in the shared repository).
  const docs = useMemo(() => searchDocs(), [version]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = useMemo(() => paletteResults(query, progress, docs, ALL_NAV), [query, progress, docs]);
  const items = useMemo(() => selectable(groups), [groups]);
  const recentEntities = recent.map((r) => getVisibleEntity(r, progress)).filter((e): e is AnyEntity => !!e).slice(0, 5);

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => {
    list.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const close = () => setPalette(false);
  const activate = (item: PaletteItem) => {
    if (query.trim().length >= 2) pushSearch(query);
    if (item.type === 'route') navigate(item.to);
    else if (item.type === 'record') navigate(recordRoute(item.ref));
    else if (item.type === 'related') openRelated(item.link);
    else if (item.to) navigate(item.to);
    else return;
    close();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (!items.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => (i + 1) % items.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => (i - 1 + items.length) % items.length); }
    else if (e.key === 'Enter') { e.preventDefault(); const it = items[active]; if (it) activate(it); }
  };

  const activeId = items[active]?.id;
  const trimmed = query.trim();

  return (
    <div className="overlay" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search SHINOBI" onKeyDown={onKey}>
        <div className="palette__field">
          <Icon name="search" size={18} />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search characters, jutsu, clans, places, events and features"
            aria-label="Search"
            aria-controls="palette-results"
            aria-activedescendant={activeId ? `pi-${activeId}` : undefined}
            role="combobox"
            aria-expanded={items.length > 0}
            spellCheck={false}
            autoComplete="off"
          />
          <kbd>Esc</kbd>
        </div>

        <div className="palette__results" id="palette-results" role="listbox" ref={list}>
          {!trimmed ? (
            <div className="palette__idle">
              {recentSearches.length ? (
                <div className="palette__group">
                  <div className="palette__group-head">
                    <span className="label muted">Recent searches</span>
                    <button type="button" className="text-btn" onClick={clearSearches}>Clear</button>
                  </div>
                  <div className="palette__recents">
                    {recentSearches.map((s) => (
                      <button type="button" key={s} className="chip chip--button" onClick={() => setQuery(s)}>{s}</button>
                    ))}
                  </div>
                </div>
              ) : null}
              {recentEntities.length ? (
                <div className="palette__group">
                  <span className="label muted palette__group-label">Recently viewed</span>
                  <div className="row-list" onClick={close}>
                    {recentEntities.map((e) => <EntityRow key={keyOf(e)} entity={e} />)}
                  </div>
                </div>
              ) : null}
              <div className="palette__group">
                <span className="label muted palette__group-label">Find a feature</span>
                <div className="palette__recents">
                  {FEATURE_SUGGESTIONS.map((x) => <button type="button" key={x} className="chip chip--button" data-tone="accent" onClick={() => setQuery(x)}>{x}</button>)}
                </div>
              </div>
              <div className="palette__group">
                <span className="label muted palette__group-label">Try</span>
                <div className="palette__recents">
                  {SUGGESTIONS.map((x) => <button type="button" key={x} className="chip chip--button" onClick={() => setQuery(x)}>{x}</button>)}
                </div>
              </div>
              <button type="button" className="palette__discover" onClick={() => { navigate({ name: 'discover' }); close(); }}>
                <Icon name="explore" size={16} />Or browse every experience in Discover
              </button>
              <p className="caption muted palette__hint">
                Search is spoiler-safe: only what you have reached appears, aliases included. Use ↑ ↓ to move and Enter to open.
              </p>
            </div>
          ) : groups.length === 0 ? (
            <div className="palette__empty">
              <p className="subheading">Nothing matches “{trimmed}”</p>
              <p className="caption secondary">Try another spelling or a shorter name. Records beyond your spoiler setting are never listed.</p>
              <button type="button" className="palette__discover" onClick={() => { navigate({ name: 'discover' }); close(); }}>
                <Icon name="explore" size={16} />Browse every experience in Discover
              </button>
            </div>
          ) : groups.map((g) => (
            <div className="palette__group" key={g.label} role="group" aria-label={g.label}>
              <span className="label muted palette__group-label">{g.label}</span>
              {g.items.map((item) => <Row key={item.id} item={item} active={item.id === activeId}
                onActivate={() => activate(item)} onHover={() => { const i = items.findIndex((x) => x.id === item.id); if (i >= 0) setActive(i); }} />)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({ item, active, onActivate, onHover }: { item: PaletteItem; active: boolean; onActivate: () => void; onHover: () => void }) {
  const progress = useUser((s) => s.progress);
  const disabled = item.type === 'feature' && !item.to;
  let lead: ReactNode;
  let meta: string | undefined;
  if (item.type === 'record') {
    const e = getVisibleEntity(item.ref, progress);
    // The record's picture through the shared `Art` (spoiler-gated; kanji fallback while loading or when there is none),
    // as mobile search shows `EntityThumb`.
    lead = e
      ? <Art entity={item.ref} placement="thumbnail" element={e.element} mark={markOf(e).slice(0, 2)} className="palette__art" />
      : <span className="palette__kanji" />;
    meta = item.matched ? `Matched “${item.matched}”` : KIND_SINGULAR[item.ref.kind];
  } else if (item.type === 'feature') {
    lead = <span className="palette__kanji" style={{ color: elements[item.feature.element].secondary }}>{item.feature.kanji.slice(0, 2)}</span>;
    meta = item.to ? 'On desktop' : 'On SHINOBI mobile — coming to desktop';
  } else if (item.type === 'related') {
    const f = getFeature(item.link.featureId);
    lead = <span className="palette__kanji" style={{ color: f ? elements[f.element].secondary : undefined }}>{f?.kanji.slice(0, 2)}</span>;
    meta = 'Go to';
  } else {
    lead = <span className="palette__kanji"><Icon name="arrow" size={16} /></span>;
  }
  return (
    <div
      id={`pi-${item.id}`}
      role="option"
      aria-selected={active}
      aria-disabled={disabled || undefined}
      data-active={active}
      className="palette__row"
      onMouseMove={disabled ? undefined : onHover}
      onClick={disabled ? undefined : onActivate}
    >
      {lead}
      <span className="palette__text">
        <span className="palette__title">{item.title}</span>
        {item.subtitle ? <span className="palette__sub">{item.subtitle}</span> : null}
      </span>
      {meta ? <span className="palette__meta" data-off={disabled || undefined}>{meta}</span> : null}
      {!disabled ? <Icon name="arrow" size={15} className="palette__go" /> : null}
    </div>
  );
}
