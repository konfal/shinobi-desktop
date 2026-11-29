import { useMemo, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { getVisibleEntity } from '@/database/repository';
import { elements } from '@/design-system/tokens';
import { compare, eventsWithPerspectives, rosterView, type Milestone } from '@/features/chronicle/engine';
import { COVERAGE, type Coverage } from '@/features/chronicle/roster';
import { useChronicle } from '@/features/chronicle/store';
import { isFactRevealed } from '@/features/spoilers/spoilers';
import { ROLE } from '@/features/timeline/engine/history';
import { useUser } from '@/store/user';

import { elementStyle } from '../../design/theme';
import { Link, navigate } from '../../router/router';
import { Art } from '../../ui/Art';
import { LinkButton } from '../../ui/Button';
import { EditorialLabel, SectionHeader } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';
import { EmptyState } from '../../ui/States';
import { CategoryMark } from '../timeline/kit';
import { JourneyCard } from './kit';

/** Featured journeys, in this order, when the reader may see them. */
const FEATURED = ['itachi', 'naruto', 'obito-uchiha', 'sasuke', 'madara-uchiha'];

/**
 * Chronicle Home: a featured journey, where you left off, events seen
 * through several eyes, and the way into the full directory.
 */
export function ChronicleHomeScreen() {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const recentIds = useChronicle((s) => s.recent);
  const roster = rosterView(progress);
  const byId = new Map(roster.map((r) => [r.entry.id, r]));
  const featured = FEATURED.map((id) => byId.get(id)).filter((r): r is NonNullable<typeof r> => !!r);
  const hero = featured[0] ?? roster[0];
  const recent = recentIds.map((id) => byId.get(id)).filter((r): r is NonNullable<typeof r> => !!r);
  const events = eventsWithPerspectives(progress);

  return (
    <div className="page chronicle">
      <section className="chron-hero" style={hero ? elementStyle(hero.character.element) : undefined}>
        {hero ? <Art entity={{ kind: 'character', id: hero.entry.id }} placement="portrait" element={hero.character.element} mark={hero.character.nameJp} className="chron-hero__art" eager /> : null}
        <span className="chron-hero__veil" aria-hidden="true" />
        <div className="chron-hero__copy">
          <EditorialLabel accent="var(--c-paper)">Chronicle · 年代記</EditorialLabel>
          <h1 className="hero-title">The stories that shaped them</h1>
          <p className="body secondary">Follow a life in the order it happened or the order the story reveals it. See one event through several eyes, and what each of them knew at the time.</p>
          {hero ? <div className="row-actions"><LinkButton to={{ name: 'chronicle-character', id: hero.entry.id }} iconAfter="arrow">{`Begin with ${hero.character.name}`}</LinkButton></div> : null}
        </div>
      </section>

      {recent.length ? (
        <section>
          <SectionHeader kanji="続" title="Continue exploring" />
          <div className="journey-grid">{recent.map((r) => <JourneyCard key={r.entry.id} character={r.character} coverage={r.entry.coverage} />)}</div>
        </section>
      ) : null}

      {featured.length ? (
        <section>
          <SectionHeader kanji="道" title="Featured journeys" />
          <div className="journey-grid">{featured.map((r) => <JourneyCard key={r.entry.id} character={r.character} coverage={r.entry.coverage} />)}</div>
        </section>
      ) : null}

      {events.length ? (
        <section>
          <SectionHeader kanji="視" title="One event, several eyes" caption="Events with written character perspectives" />
          <div className="chron-events">
            {events.map((e) => (
              <Link key={e.id} to={{ name: 'chronicle-event', id: e.id }} className="chron-event-row" style={elementStyle(e.element)}>
                {e.history?.category ? <CategoryMark category={e.history.category} tint={elements[e.element].secondary} /> : null}
                <span><span className="subheading">{e.name}</span><span className="caption secondary">{e.tagline}</span></span>
                <Icon name="arrow" size={14} />
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <SectionHeader kanji="探" title="Explore" />
        <div className="chron-doors">
          <Door kanji="人" title="Character Journeys" caption={`All ${roster.length} Chronicles you can open now, by clan, village and coverage`} to={() => navigate({ name: 'chronicle-journeys' })} />
          <Door kanji="較" title="Compare two journeys" caption="Where two lives crossed, and how each saw it" to={() => navigate({ name: 'chronicle-compare' })} />
          <Door kanji="歴史" title="World Timeline" caption="The history around every journey — eras, causes and consequences" to={() => navigate({ name: 'timeline-explore' })} />
        </div>
      </section>
    </div>
  );
}

function Door({ kanji, title, caption, to }: { kanji: string; title: string; caption: string; to: () => void }) {
  return (
    <button type="button" className="chron-door" onClick={to}>
      <span className="chron-door__kanji">{kanji}</span>
      <span><span className="subheading">{title}</span><span className="caption secondary">{caption}</span></span>
    </button>
  );
}

/** Character Journeys: every Chronicle the reader can open, with search, coverage and village filters. */
export function ChronicleJourneysScreen() {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const [query, setQuery] = useState('');
  const [coverage, setCoverage] = useState<Coverage | null>(null);
  const [village, setVillage] = useState<string | null>(null);
  const all = useMemo(() => rosterView(progress).map((r) => {
    const v = getVisibleEntity({ kind: 'character', id: r.character.id }, progress);
    const full = v && 'village' in v ? v : undefined;
    const villageId = full?.village && isFactRevealed(full.village, progress) ? full.village.value : undefined;
    const villageName = villageId ? getVisibleEntity({ kind: 'village', id: villageId }, progress)?.name : undefined;
    const aliases = full ? full.aliases.filter((a) => isFactRevealed(a, progress)).map((a) => a.value) : [];
    return { ...r, villageId: villageName ? villageId : undefined, villageName, aliases };
  }), [progress]);
  const villages = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of all) if (r.villageId && r.villageName) m.set(r.villageId, r.villageName);
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [all]);
  const q = query.trim().toLowerCase();
  const shown = all.filter((r) => (!coverage || r.entry.coverage === coverage) && (!village || r.villageId === village)
    && (!q || r.character.name.toLowerCase().includes(q) || r.aliases.some((a) => a.toLowerCase().includes(q))));

  return (
    <div className="page chronicle">
      <header className="page-head">
        <EditorialLabel accent="var(--c-paper)">Chronicle · 人物</EditorialLabel>
        <h1 className="title">Character Journeys</h1>
        <label className="field field--search chron-search">
          <Icon name="search" size={16} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a character or alias" aria-label="Search Chronicles" autoComplete="off" />
        </label>
        <div className="chips" role="group" aria-label="Coverage">
          <button type="button" className="toggle-chip" aria-pressed={!coverage} onClick={() => setCoverage(null)}>All</button>
          {(Object.keys(COVERAGE) as Coverage[]).map((c) => (
            <button key={c} type="button" className="toggle-chip" aria-pressed={coverage === c} onClick={() => setCoverage(coverage === c ? null : c)}>{COVERAGE[c].label.replace(' Chronicle', '')}</button>
          ))}
        </div>
        {villages.length > 1 ? (
          <div className="chips" role="group" aria-label="Village">
            <button type="button" className="toggle-chip" aria-pressed={!village} onClick={() => setVillage(null)}>Any village</button>
            {villages.map(([id, name]) => <button key={id} type="button" className="toggle-chip" aria-pressed={village === id} onClick={() => setVillage(village === id ? null : id)}>{name}</button>)}
          </div>
        ) : null}
        <p className="caption muted">{`${shown.length} of ${all.length} Chronicles`}</p>
      </header>
      {shown.length ? (
        <div className="journey-grid journey-grid--wrap">{shown.map((r) => <JourneyCard key={r.entry.id} character={r.character} coverage={r.entry.coverage} />)}</div>
      ) : <p className="small muted">No Chronicle matches at your spoiler setting.</p>}
    </div>
  );
}

/** Compare two journeys: shared events side by side, then what only one of them lived. */
export function ChronicleCompareScreen({ a, b }: { a?: string; b?: string }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const roster = rosterView(progress);
  const result = a && b ? compare(a, b, progress) : undefined;
  const pick = (side: 'a' | 'b', id: string) => navigate({ name: 'chronicle-compare', ...(side === 'a' ? { a: id, b } : { a, b: id }) }, { replace: true });
  if (!roster.length) return <div className="page"><EmptyState kanji="較" title="No Chronicles yet">No Chronicle is open at your spoiler setting yet.</EmptyState></div>;
  return (
    <div className="page chronicle">
      <header className="page-head">
        <EditorialLabel accent="var(--c-paper)">Chronicle · 比較</EditorialLabel>
        <h1 className="title">Compare two journeys</h1>
        <p className="small secondary">Where two lives crossed, and what each did there.</p>
      </header>
      <div className="compare-pickers">
        <Picker label="First" roster={roster} selected={a} other={b} onPick={(id) => pick('a', id)} />
        <Picker label="Second" roster={roster} selected={b} other={a} onPick={(id) => pick('b', id)} />
      </div>
      {result ? (
        <>
          <section>
            <SectionHeader kanji="交" title="Shared events" caption={result.shared.length ? `${result.shared.length} events in both Chronicles, in the order they happened` : 'No shared events at your spoiler setting'} />
            <div className="shared-list">
              {result.shared.map((s) => (
                <Link key={s.event.id} to={{ name: 'chronicle-event', id: s.event.id, as: result.a.character.id }} className="shared-card">
                  <span className="subheading">{s.event.name}</span>
                  <span className="shared-card__sides">
                    <Side name={result.a.character.name} m={s.a} />
                    <Side name={result.b.character.name} m={s.b} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
          <div className="only-cols">
            <OnlyList title={`Only ${result.a.character.name}`} items={result.onlyA} as={result.a.character.id} />
            <OnlyList title={`Only ${result.b.character.name}`} items={result.onlyB} as={result.b.character.id} />
          </div>
        </>
      ) : <p className="small secondary">Choose two characters to see where their journeys meet.</p>}
    </div>
  );
}

function Picker({ label, roster, selected, other, onPick }: { label: string; roster: ReturnType<typeof rosterView>; selected?: string; other?: string; onPick: (id: string) => void }) {
  return (
    <div className="picker-row">
      <span className="label muted">{label}</span>
      <div className="picker-row__items" role="radiogroup" aria-label={`${label} character`}>
        {roster.filter((r) => r.entry.id !== other).map((r) => (
          <button key={r.entry.id} type="button" role="radio" aria-checked={r.entry.id === selected} className="pick-tile" onClick={() => onPick(r.entry.id)} style={elementStyle(r.character.element)}>
            <Art entity={{ kind: 'character', id: r.entry.id }} placement="thumbnail" element={r.character.element} mark={r.character.nameJp?.slice(0, 1)} className="pick-tile__art" />
            <span className="caption">{r.character.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Side({ name, m }: { name: string; m: Milestone }) {
  return (
    <span className="shared-side">
      <span className="label chron-gold">{name}</span>
      {m.role ? <span className="caption muted">{ROLE[m.role]}</span> : null}
      {m.note ? <span className="small secondary">{m.note}</span> : null}
    </span>
  );
}

function OnlyList({ title, items, as }: { title: string; items: Milestone[]; as: string }) {
  if (!items.length) return null;
  return (
    <section>
      <SectionHeader title={title} />
      <div className="row-list">
        {items.map((m) => (
          <Link key={m.id} to={{ name: 'chronicle-event', id: m.id, as }} className="only-row">
            <span className="small">{m.event.name}</span>
            {m.role ? <span className="caption muted">{ROLE[m.role]}</span> : null}
          </Link>
        ))}
      </div>
    </section>
  );
}
