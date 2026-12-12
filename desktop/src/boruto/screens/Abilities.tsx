import { memo, useMemo, useState } from 'react';

import { borutoEntry } from '@/boruto/content/catalogue';
import { featuredAbilities } from '@/boruto/content/featured';
import { ABILITY_LABEL, ABILITY_ORDER, archive, connections, searchAbilities, usersOf, type AbilityHit, type Connection } from '@/boruto/content/repository';
import type { AbilityType, BorutoEntry } from '@/boruto/content/schema';
import { visible } from '@/boruto/content/spoilers';
import { FAMILY_KANJI } from '@/boruto/explore/familyKanji';
import { useBoruto } from '@/boruto/store';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { entryRoute, EntryRow } from '../ui/Cards';
import { BEmpty, BLinkButton, Chip, PageHead, SectionHeader } from '../ui/Kit';
import { BorutoImage } from '../ui/Picture';
import { SearchField } from '../ui/SearchField';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });
const FEATURE_FRAME = 4 / 3;

/**
 * The Abilities hub (phone: AbilitiesScreen): search, nine family doors, the
 * Power System Explorer and the curated picks. Every ability itself lives
 * in the archive; this page repeats none of its lists.
 */
export function BorutoAbilities() {
  const spoilers = useBoruto((s) => s.spoilers);
  const pushSearch = useBoruto((s) => s.pushSearch);
  const [query, setQuery] = useState('');
  const all = useMemo(() => archive({ category: 'abilities' }, spoilers), [spoilers]);
  const families = useMemo(() => ABILITY_ORDER.map((t) => ({ type: t, count: all.open.filter((e) => e.ability?.type === t).length })), [all]);
  const featured = useMemo(() => featuredAbilities(spoilers), [spoilers]);
  const hits = useMemo(() => (query.trim() ? searchAbilities(query, spoilers) : []), [query, spoilers]);
  const searching = !!query.trim();

  return (
    <div className="b-page">
      <PageHead eyebrow="Power systems · 能力" title="Abilities" lead="Karma, dōjutsu, jutsu and the powers of the Ōtsutsuki: what each one is, who wields it and where it comes from.">
        <div style={{ maxWidth: 640 }}>
          <SearchField value={query} onChange={setQuery} onSubmit={() => pushSearch(query)} placeholder="Search abilities, families or users…" label="Search every ability" />
        </div>
      </PageHead>
      {searching ? <SearchResults hits={hits} locked={all.locked} /> : (
        <>
          <div className="b-abilities">
            <section aria-labelledby="b-families">
              <div className="b-grouphead" style={{ marginBottom: 14 }}>
                <h2 className="b-label b-ice" id="b-families">Power families</h2>
                <span className="b-mono-sm b-faint">{all.open.length} unlocked</span>
              </div>
              <ul className="b-families">{families.map(({ type, count }) => <li key={type}><FamilyTile type={type} count={count} /></li>)}</ul>
              {all.locked > 0 ? (
                <Link to={b({ screen: 'spoilers' })} className="b-lockednote" aria-label={`${all.locked} more abilities beyond your progress. Open spoiler settings.`}>
                  <Icon name="lock" size={13} /><span className="b-mono-sm">{all.locked} more beyond your progress</span>
                </Link>
              ) : null}
            </section>
            <ExplorerFeature />
          </div>
          {featured.length ? (
            <section>
              <SectionHeader title="Featured Abilities" action={{ label: 'See all', to: b({ screen: 'archive', category: 'abilities' }) }} />
              <div className="b-grid b-grid--featured">{featured.map((e) => <FeaturedCard key={e.id} entry={e} />)}</div>
            </section>
          ) : !all.open.length ? <BEmpty kanji="秘" title="Nothing unlocked yet" body="Abilities appear once you reach the point where the story reveals them." /> : null}
        </>
      )}
    </div>
  );
}

const REASON: Record<NonNullable<AbilityHit['reason']>, (h: AbilityHit) => string | undefined> = {
  alias: (h) => `Also called ${h.matched}`,
  classification: (h) => (h.entry.ability && ABILITY_LABEL[h.entry.ability.type] === h.matched ? undefined : `${h.matched} · ${h.entry.tagline}`),
  user: (h) => `Used by ${h.matched}`,
};

function SearchResults({ hits, locked }: { hits: AbilityHit[]; locked: number }) {
  return (
    <section className="b-stack" aria-label="Search results">
      <p className="b-mono-sm b-muted" role="status">{hits.length} {hits.length === 1 ? 'ability' : 'abilities'} · by relevance</p>
      {hits.length ? <div className="b-grid b-grid--rows">{hits.map((h) => <EntryRow key={h.entry.id} entry={h.entry} note={h.reason ? REASON[h.reason](h) : undefined} />)}</div>
        : <p className="b-small b-faint">No ability you have unlocked matches.{locked > 0 ? ' Some are still beyond your progress.' : ''}</p>}
    </section>
  );
}

const FamilyTile = memo(function FamilyTile({ type, count }: { type: AbilityType; count: number }) {
  const label = ABILITY_LABEL[type];
  return (
    <Link to={b({ screen: 'archive', category: 'abilities', type })} className="b-family" data-empty={!count || undefined} aria-label={`${label}, ${count} unlocked. Opens this family's archive.`}>
      <span className="b-family__top"><span className="b-family__seal" aria-hidden="true">{FAMILY_KANJI[type]}</span><span className="b-mono b-accent">{count}</span></span>
      <span className="b-small b-family__name">{label}</span>
    </Link>
  );
});

function ExplorerFeature() {
  return (
    <Link to={b({ screen: 'powers' })} className="b-explorer" aria-label="Power System Explorer. How powers connect: origins, bearers, derived techniques, costs and limits.">
      <Constellation />
      <span className="b-stack" style={{ gap: 4, flex: 1, minWidth: 0 }}>
        <span className="b-mono-sm b-accent">Explorer · 系譜</span>
        <span className="b-heading">Power System Explorer</span>
        <span className="b-small b-muted">How powers connect: their origins, bearers, derived techniques and costs.</span>
      </span>
      <Icon name="arrow" size={18} className="b-glow" />
    </Link>
  );
}

function Constellation() {
  const nodes = [[16, 20], [60, 14], [66, 52], [22, 62]] as const;
  return (
    <svg width={96} height={92} viewBox="0 0 80 76" aria-hidden="true" style={{ flex: 'none' }}>
      <circle cx="40" cy="38" r="30" stroke="var(--b-light-blue)" strokeOpacity={0.22} strokeWidth={1} strokeDasharray="2 4" fill="none" />
      {nodes.map(([x, y], i) => <line key={i} x1="40" y1="38" x2={x} y2={y} stroke="var(--b-light-blue)" strokeOpacity={0.45} strokeWidth={1} />)}
      <line x1={nodes[1][0]} y1={nodes[1][1]} x2={nodes[2][0]} y2={nodes[2][1]} stroke="var(--b-light-blue)" strokeOpacity={0.25} strokeWidth={1} />
      {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 0 ? 4 : 3} fill="var(--b-bg)" stroke="var(--b-light-blue)" strokeWidth={1.4} />)}
      <circle cx="40" cy="38" r="7" fill="var(--b-deep-blue)" stroke="var(--b-glow)" strokeWidth={1.4} />
      <circle cx="40" cy="38" r="2.4" fill="var(--b-glow)" />
    </svg>
  );
}

const FeaturedCard = memo(function FeaturedCard({ entry }: { entry: BorutoEntry }) {
  const family = entry.ability ? ABILITY_LABEL[entry.ability.type] : 'Ability';
  const animeOnly = entry.sources.includes('anime-only');
  return (
    <Link to={entryRoute(entry.id)} className="b-card b-featability" aria-label={`${entry.name}, ${family}${animeOnly ? ', anime only' : ''}. ${entry.tagline}`}>
      <span className="b-featability__art" style={{ aspectRatio: String(FEATURE_FRAME) }}><BorutoImage entry={entry} placement="hero" frame={FEATURE_FRAME} framed={false} decorative /></span>
      <span className="b-stack" style={{ gap: 4, padding: 16 }}>
        <span className="b-tags"><span className="b-jp-sm b-faint" aria-hidden="true">{entry.ability ? FAMILY_KANJI[entry.ability.type] : ''}</span><span className="b-mono-sm b-accent">{family}{animeOnly ? ' · Anime only' : ''}</span></span>
        <span className="b-heading b-clamp1">{entry.name}</span>
        <span className="b-small b-muted b-clamp2">{entry.tagline}</span>
      </span>
    </Link>
  );
});

/* ------------------------------------------------------------------ */
/* Power System Explorer                                               */
/* ------------------------------------------------------------------ */

/**
 * The Power System Explorer (phone: PowerSystemScreen): one ability at a
 * time, where it comes from, who bears it, what derives from it, how it
 * works and what it costs. Only recorded links, filtered by progress. On
 * the desktop the family and ability choice stands beside the map.
 */
export function BorutoPowers({ id }: { id?: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const all = useMemo(() => archive({ category: 'abilities' }, spoilers), [spoilers]);
  const families = useMemo(() => ABILITY_ORDER.filter((t) => all.open.some((e) => e.ability?.type === t)), [all]);
  const start = (id && all.open.find((e) => e.id === id)) || all.open.find((e) => e.ability?.type === 'karma') || all.open[0];
  const [family, setFamily] = useState<AbilityType | undefined>(start?.ability?.type);
  const [focus, setFocus] = useState<string | undefined>(start?.id);
  const inFamily = all.open.filter((e) => e.ability?.type === family);
  const focused = inFamily.find((e) => e.id === focus) ?? inFamily[0];
  const mechanism = visible(focused?.ability?.mechanism, spoilers);
  const limits = visible(focused?.ability?.limits, spoilers);
  const hiddenLinks = (focused?.links ?? []).filter((l) => !borutoEntry(l.to)).length;

  return (
    <div className="b-page">
      <PageHead eyebrow="Power systems · 系譜" title="Power System Explorer" lead="Origins, bearers and descendants of each power, as the story records them." />
      {!all.open.length ? <BEmpty kanji="秘" title="Nothing unlocked yet" body="Powers appear here once you reach the point where the story reveals them." /> : (
        <div className="b-powersys">
          <aside className="b-powersys__side" aria-label="Choose a power">
            <fieldset className="b-filter">
              <legend className="b-label b-muted">Family</legend>
              <div className="b-chips">{families.map((t) => <Chip key={t} label={`${FAMILY_KANJI[t]}  ${ABILITY_LABEL[t]}`} selected={t === family} onClick={() => { setFamily(t); setFocus(undefined); }} />)}</div>
            </fieldset>
            {inFamily.length > 1 ? (
              <fieldset className="b-filter">
                <legend className="b-label b-muted">Ability</legend>
                <div className="b-chips">{inFamily.map((e) => <Chip key={e.id} label={e.name} selected={e.id === focused?.id} onClick={() => setFocus(e.id)} />)}</div>
              </fieldset>
            ) : null}
          </aside>
          {focused ? (
            <div className="b-powersys__main b-appear" key={focused.id}>
              <PowerMap entry={focused} />
              <div className="b-grid b-grid--two" style={{ gap: 32, alignItems: 'start' }}>
                {mechanism.length ? (
                  <section>
                    <SectionHeader index="MECH" title="How it works" />
                    <ol className="b-steps">{mechanism.map((m, i) => <li key={i}><span className="b-steps__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><p className="b-small b-ice">{m.text}</p></li>)}</ol>
                  </section>
                ) : null}
                <section>
                  <SectionHeader index="COST" title="Costs and limits" />
                  {limits.length ? <ul className="b-limits">{limits.map((l, i) => <li key={i} className="b-small b-ice">{l.text}</li>)}</ul>
                    : <p className="b-small b-faint">No costs or limits are recorded for {focused.name} at your progress.</p>}
                </section>
              </div>
              {hiddenLinks > 0 ? <p className="b-mono-sm b-faint">{hiddenLinks} linked {hiddenLinks === 1 ? 'entry is' : 'entries are'} not in the archive yet</p> : null}
              <div className="b-tags" style={{ gap: 10 }}>
                <BLinkButton action={{ label: `Open ${focused.name}`, to: entryRoute(focused.id) }} />
                {family ? <BLinkButton action={{ label: `All ${ABILITY_LABEL[family]}`, to: b({ screen: 'archive', category: 'abilities', type: family }) }} variant="ghost" /> : null}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

/** Origin → ability → users, plus its known costs (phone: explore/PowerMap). Every line is a recorded link. */
function PowerMap({ entry }: { entry: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const links = connections(entry, spoilers);
  const origins = links.filter((l) => l.type === 'origin' && !l.inverse);
  const users = usersOf(entry, spoilers);
  const related = links.filter((l) => l.entry.kind === 'ability' && (l.type === 'related' || (l.type === 'origin' && l.inverse)));
  const limits = visible(entry.ability?.limits, spoilers).length;
  const lockedTarget = (entry.links ?? []).filter((l) => !borutoEntry(l.to) || !links.some((x) => x.entry.id === l.to)).length;
  return (
    <figure className="b-powermap" aria-label={`How ${entry.name} connects`}>
      <Tier label="Origin" items={origins} empty="No recorded origin" />
      <span className="b-powermap__spine" aria-hidden="true" />
      <Link to={entryRoute(entry.id)} className="b-powermap__core" aria-label={`Open ${entry.name}`}>
        <BorutoImage entry={entry} placement="thumbnail" framed={false} className="b-powermap__coreart" decorative />
        <span className="b-stack" style={{ gap: 2, flex: 1 }}>
          <span className="b-mono-sm b-accent">{entry.ability ? ABILITY_LABEL[entry.ability.type] : 'Ability'}</span>
          <span className="b-heading">{entry.name}</span>
          {limits ? <span className="b-mono-sm b-warning">{limits} known {limits === 1 ? 'limit' : 'limits'}</span> : null}
        </span>
        <Icon name="arrow" size={16} />
      </Link>
      <span className="b-powermap__spine" aria-hidden="true" />
      <Tier label={entry.ability?.type === 'karma' ? 'Bearers' : 'Users'} items={users} empty="No users recorded at your progress" />
      {related.length ? <><span className="b-powermap__spine" aria-hidden="true" /><Tier label="Related and derived" items={related} /></> : null}
      {lockedTarget > 0 ? <p className="b-mono-sm b-faint">{lockedTarget} more {lockedTarget === 1 ? 'link' : 'links'} hidden by spoiler protection</p> : null}
      <figcaption className="b-small b-faint">Only connections the story establishes are drawn.</figcaption>
    </figure>
  );
}

function Tier({ label, items, empty }: { label: string; items: Connection[]; empty?: string }) {
  return (
    <div className="b-stack" style={{ gap: 8 }}>
      <span className="b-mono-sm b-muted">{label}</span>
      {items.length ? (
        <ul className="b-powermap__tier">
          {items.map((i) => (
            <li key={i.entry.id}>
              <Link to={entryRoute(i.entry.id)} className="b-powermap__node" aria-label={`${i.entry.name}: ${i.note}`}>
                <BorutoImage entry={i.entry} placement="thumbnail" framed={false} className="b-powermap__nodeart" decorative />
                <span className="b-stack" style={{ gap: 0, minWidth: 0 }}><span className="b-small b-clamp1">{i.entry.name}</span><span className="b-mono-sm b-faint b-clamp1">{i.note}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      ) : empty ? <p className="b-small b-faint">{empty}</p> : null}
    </div>
  );
}
