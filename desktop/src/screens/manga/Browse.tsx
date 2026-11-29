import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { arcViews, listChapters } from '@/database/manga/archive';
import type { EventType } from '@/database/manga/schema';
import { listArchive, listCharacters } from '@/database/repository';
import { filterChapters, isEmptyFilter, type BrowseFilter, type DepthFilter, type StatusFilter } from '@/features/manga/browse';
import { isBookmarked } from '@/features/manga/progress';
import { selectTrail, useMangaTrail } from '@/features/manga/store';
import { useUser } from '@/store/user';

import { navigate } from '../../router/router';
import type { MangaBrowseParams } from '../../router/routes';
import { useWindowClass } from '../../shell/useWindowClass';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { EmptyState } from '../../ui/States';

import { ChapterRow, Choice } from './kit';

const EVENT_TYPES: { key: EventType; label: string }[] = [
  { key: 'battle', label: 'Battles' }, { key: 'revelation', label: 'Revelations' }, { key: 'death', label: 'Deaths' },
  { key: 'first-meeting', label: 'First meetings' }, { key: 'introduction', label: 'Introductions' }, { key: 'technique', label: 'Techniques' },
  { key: 'conversation', label: 'Conversations' }, { key: 'decision', label: 'Decisions' }, { key: 'training', label: 'Training' },
];
const STATUS: { key: StatusFilter; label: string }[] = [
  { key: 'any', label: 'All' }, { key: 'explored', label: 'Explored' }, { key: 'unexplored', label: 'Not yet explored' }, { key: 'bookmarked', label: 'Bookmarked' },
];
const DEPTH: { key: DepthFilter; label: string }[] = [
  { key: 'any', label: 'Any detail' }, { key: 'breakdown', label: 'Written breakdown' }, { key: 'linked', label: 'Breakdown or linked records' },
];

const fromParams = (p?: MangaBrowseParams): BrowseFilter => ({
  part: p?.part, arcIds: p?.arc ? [p.arc] : undefined, text: p?.text, characterId: p?.character, locationId: p?.location,
});

/**
 * Every visible chapter with combinable filters (mobile BrowseScreen). The
 * desktop keeps the filters in a persistent side panel — a drawer-style
 * toggle on narrow windows — so the list and its filters are seen together.
 * Filtering is the shared, tested `filterChapters`.
 */
export function MangaBrowseScreen({ params }: { params?: MangaBrowseParams }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const trail = selectTrail(useMangaTrail());
  const cls = useWindowClass();
  const [f, setF] = useState<BrowseFilter>(() => fromParams(params));
  // Narrow windows fold the filters away so the list leads (as on mobile), unless a link arrived with one.
  const [panel, setPanel] = useState(!!(params?.character || params?.location));
  // A new link into Browse (e.g. "Part II" from the archive) starts from its own filter.
  const key = JSON.stringify(params ?? {});
  useEffect(() => { setF(fromParams(params)); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const patch = (p: Partial<BrowseFilter>) => setF((x) => ({ ...x, ...p }));

  const visible = useMemo(() => listChapters(progress), [progress]);
  const arcs = arcViews(progress).filter((a) => !f.part || a.part === f.part);
  const result = useMemo(() => filterChapters(visible, f, trail, progress), [visible, f, trail, progress]);
  const characters = useMemo(() => listCharacters(progress), [progress]);
  const places = useMemo(() => [...listArchive('location', progress), ...listArchive('village', progress)], [progress]);
  const charName = f.characterId ? characters.find((c) => c.id === f.characterId)?.name ?? f.characterId : null;
  const placeName = f.locationId ? places.find((c) => c.id === f.locationId)?.name ?? f.locationId : null;
  const factual = !!(f.characterId || f.locationId || f.eventTypes?.length);
  const narrow = cls === 'compact' || cls === 'medium';
  const showPanel = !narrow || panel;

  return (
    <div className="page manga">
      <header className="page-head">
        <h1 className="title">All chapters</h1>
        <div className="toolbar">
          <label className="field">
            <Icon name="search" size={16} />
            <input value={f.text ?? ''} onChange={(e) => patch({ text: e.target.value })} placeholder="Number, title or arc" aria-label="Filter by chapter number, title or arc" />
          </label>
          <div className="chips">
            <Choice label="Both parts" on={!f.part} onClick={() => patch({ part: undefined, arcIds: undefined })} />
            <Choice label="Part I" on={f.part === 'part-1'} onClick={() => patch({ part: 'part-1', arcIds: undefined })} />
            <Choice label="Part II" on={f.part === 'part-2'} onClick={() => patch({ part: 'part-2', arcIds: undefined })} />
          </div>
          {narrow ? <Button variant="ghost" icon="outline" aria-expanded={panel} onClick={() => setPanel((o) => !o)}>{panel ? 'Hide filters' : 'More filters'}</Button> : null}
        </div>
      </header>

      <div className="browse" data-panel={showPanel || undefined}>
        {showPanel ? (
          <aside className="browse__filters" aria-label="Filters">
            <Group label="Arc">
              <div className="chips">
                {arcs.map((a) => {
                  const on = !!f.arcIds?.includes(a.id);
                  return <Choice key={a.id} label={a.title} on={on} onClick={() => patch({ arcIds: on ? f.arcIds!.filter((x) => x !== a.id) : [...(f.arcIds ?? []), a.id] })} />;
                })}
              </div>
            </Group>
            <Group label="Your trail"><div className="chips">{STATUS.map((s) => <Choice key={s.key} label={s.label} on={(f.status ?? 'any') === s.key} onClick={() => patch({ status: s.key })} />)}</div></Group>
            <Group label="Detail available"><div className="chips">{DEPTH.map((s) => <Choice key={s.key} label={s.label} on={(f.depth ?? 'any') === s.key} onClick={() => patch({ depth: s.key })} />)}</div></Group>
            <Group label="What happens">
              <div className="chips">
                {EVENT_TYPES.map((t) => {
                  const on = !!f.eventTypes?.includes(t.key);
                  return <Choice key={t.key} label={t.label} on={on} onClick={() => patch({ eventTypes: on ? f.eventTypes!.filter((x) => x !== t.key) : [...(f.eventTypes ?? []), t.key] })} />;
                })}
              </div>
            </Group>
            <Group label="Character">
              {charName ? <Choice label={`${charName} — remove`} on onClick={() => patch({ characterId: undefined })} />
                : <Picker placeholder="Type a name" options={characters.map((c) => ({ id: c.id, label: c.name }))} onPick={(id) => patch({ characterId: id })} />}
            </Group>
            <Group label="Location">
              {placeName ? <Choice label={`${placeName} — remove`} on onClick={() => patch({ locationId: undefined })} />
                : <Picker placeholder="Type a place" options={places.map((c) => ({ id: c.id, label: c.name }))} onPick={(id) => patch({ locationId: id })} />}
            </Group>
            {factual ? <p className="caption muted">Character, location and event filters can only match chapters with a written breakdown or linked records.</p> : null}
          </aside>
        ) : null}

        <section className="browse__results" aria-label="Chapters">
          <div className="browse__summary">
            <p className="small secondary" aria-live="polite">{result.length === visible.length ? `${visible.length} chapters` : `${result.length} of ${visible.length} chapters`}</p>
            {!isEmptyFilter(f) ? <button type="button" className="text-btn accent" onClick={() => { setF({}); navigate({ name: 'manga-browse' }, { replace: true }); }}>Clear filters</button> : null}
          </div>
          {result.length ? <ChapterList items={result} trail={trail} /> : (
            <EmptyState kanji="無" title="No chapters match these filters">Remove a filter, or clear them all to see every chapter you can open.</EmptyState>
          )}
        </section>
      </div>
    </div>
  );
}

const PAGE = 80;
function ChapterList({ items, trail }: { items: ReturnType<typeof listChapters>; trail: ReturnType<typeof selectTrail> }) {
  const [count, setCount] = useState(PAGE);
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => { setCount(PAGE); }, [items]);
  const more = count < items.length;
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !more) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setCount((c) => c + PAGE); }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [more, count]);
  return (
    <div className="chapter-list">
      {items.slice(0, count).map((s) => <ChapterRow key={s.number} s={s} explored={!!trail.explored[s.number]} bookmarked={isBookmarked(trail, { kind: 'chapter', chapter: s.number })} />)}
      {more ? <div ref={sentinel} className="archive-group__more caption muted">{`Showing ${count} of ${items.length}`}</div> : null}
    </div>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return <div className="filter-group"><span className="label muted">{label}</span>{children}</div>;
}

/** Type-to-pick (mobile Picker): shows matches from two letters, like mobile. */
function Picker({ placeholder, options, onPick }: { placeholder: string; options: { id: string; label: string }[]; onPick: (id: string) => void }) {
  const [v, setV] = useState('');
  const q = v.trim().toLowerCase();
  const matches = q.length >= 2 ? options.filter((o) => o.label.toLowerCase().includes(q)).slice(0, 6) : [];
  return (
    <div className="picker-field">
      <label className="field"><input value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        onKeyDown={(e) => { if (e.key === 'Enter' && matches[0]) { onPick(matches[0].id); setV(''); } }} /></label>
      {matches.length ? (
        <div className="picker-field__options">
          {matches.map((m) => <button type="button" key={m.id} className="choice" aria-pressed={false} onClick={() => { onPick(m.id); setV(''); }}>{m.label}</button>)}
        </div>
      ) : q.length >= 2 ? <p className="caption muted">No match at your spoiler setting.</p> : null}
    </div>
  );
}
