import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { atlasIdOf } from '@/boruto/atlas/model';
import { BORUTO_CATALOGUE, CHRONICLE_INTRO_SLOT, WORLD_FACTIONS_SLOT, WORLD_HISTORY_SLOT } from '@/boruto/content/catalogue';
import { chronicleSections } from '@/boruto/content/chronicle';
import { atlasPlaces, ERA_LABEL, eraEntries, isVisible, KIND_LABEL, membersOf, timeline } from '@/boruto/content/repository';
import type { BorutoEntry } from '@/boruto/content/schema';
import { unlockHint, visible } from '@/boruto/content/spoilers';
import { useBoruto } from '@/boruto/store';

import { Link, navigate } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';
import { MiniAtlas } from '../atlas/MiniAtlas';
import { entryRoute, EntryRow } from '../ui/Cards';
import { LockedCard, PageHead, SectionHeader } from '../ui/Kit';
import { borutoArt, borutoCover, BorutoImage } from '../ui/Picture';

const b = (page: Extract<Route, { name: 'boruto' }>['page']): Route => ({ name: 'boruto', page });

type Section = 'atlas' | 'timeline' | 'factions' | 'history';
const SECTIONS: { key: Section; label: string }[] = [
  { key: 'atlas', label: 'Atlas' },
  { key: 'timeline', label: 'Timeline' },
  { key: 'factions', label: 'Factions' },
  { key: 'history', label: 'History' },
];
const ABOUT: Record<Section, string> = {
  atlas: 'Boruto places on the shared map.',
  timeline: 'The story in order, era by era.',
  factions: 'Clans, teams and organisations.',
  history: 'The five periods of the era.',
};
const isSection = (s: string | undefined): s is Section => SECTIONS.some((x) => x.key === s);

/** The width an element is laid out at, followed as the window resizes (canvas pictures need numbers). */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/**
 * The Boruto world brought together (phone: WorldScreen): four image-led
 * destinations, then the chosen one. The section lives in the route
 * (?section=), replaced rather than pushed, so Back leaves the World.
 */
export function BorutoWorld({ section: param }: { section?: string }) {
  const section: Section = isSection(param) ? param : 'atlas';
  const content = useRef<HTMLDivElement>(null);
  const choose = (key: Section) => {
    navigate(b({ screen: 'world', section: key }), { replace: true });
    requestAnimationFrame(() => content.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
  };
  return (
    <div className="b-page">
      <PageHead eyebrow="World · 世界" title="World" lead="Where the story happens, when it happened, and who stands with whom." />
      <Gateway section={section} onChoose={choose} />
      <div ref={content} className="b-worldhead" id="b-world-panel" role="tabpanel" aria-label={SECTIONS.find((s) => s.key === section)!.label}>
        <span aria-hidden="true" /><span className="b-label b-accent">{SECTIONS.find((s) => s.key === section)!.label}</span><span aria-hidden="true" />
      </div>
      <div key={section} className="b-appear">
        {section === 'atlas' ? <Atlas /> : section === 'timeline' ? <Timeline /> : section === 'factions' ? <Factions /> : <History />}
      </div>
    </div>
  );
}

/* Gateway */

function Gateway({ section, onChoose }: { section: Section; onChoose: (s: Section) => void }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const [probe, cardW] = useWidth<HTMLButtonElement>();
  const artH = Math.round(cardW * 0.6);
  const places = useMemo(() => atlasPlaces(spoilers), [spoilers]);
  const pins = useMemo(() => places.map(atlasIdOf).filter((id): id is string => !!id), [places]);
  const sections = useMemo(() => chronicleSections(spoilers), [spoilers]);
  const open = sections.reduce((n, s) => n + s.visibleCount, 0);
  const total = sections.reduce((n, s) => n + s.visibleCount + s.lockedCount, 0);
  const groups = BORUTO_CATALOGUE.filter((e) => e.kind === 'organization' || e.kind === 'clan' || e.kind === 'team');
  const factionsOpen = groups.filter((g) => isVisible(g, spoilers));
  const eras = eraEntries();
  const erasOpen = eras.filter((e) => isVisible(e, spoilers)).length;
  const rank = { major: 0, supporting: 1, minor: 2 } as const;
  const factionArt = borutoCover(WORLD_FACTIONS_SLOT, 'environment')
    ? WORLD_FACTIONS_SLOT
    : [...factionsOpen].sort((a, c) => rank[a.importance ?? 'minor'] - rank[c.importance ?? 'minor']).find((g) => borutoCover(g, 'environment')) ?? WORLD_FACTIONS_SLOT;
  const historyArt = borutoCover(WORLD_HISTORY_SLOT, 'environment') ? WORLD_HISTORY_SLOT : eras[0] ?? WORLD_HISTORY_SLOT;
  const counts: Record<Section, string> = {
    atlas: `${places.length} places · ${pins.length} mapped`,
    timeline: `${open} of ${total} events`,
    factions: `${factionsOpen.length} factions${groups.length > factionsOpen.length ? ` · ${groups.length - factionsOpen.length} locked` : ''}`,
    history: `${erasOpen} of ${eras.length} periods`,
  };
  const art = (key: Section) => {
    if (key === 'atlas') return cardW > 0 ? <MiniAtlas width={cardW} height={artH} pins={pins} still /> : null;
    const entry = key === 'timeline' ? CHRONICLE_INTRO_SLOT : key === 'factions' ? factionArt : historyArt;
    return <BorutoImage entry={entry} placement="environment" framed={false} frame={1 / 0.6} decorative />;
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = SECTIONS[(i + d + SECTIONS.length) % SECTIONS.length];
    onChoose(next.key);
    (e.currentTarget.parentElement?.children[(i + d + SECTIONS.length) % SECTIONS.length] as HTMLElement | undefined)?.focus();
  };
  return (
    <div className="b-gateway" role="tablist" aria-label="World sections">
      {SECTIONS.map((s, i) => {
        const on = s.key === section;
        return (
          <button key={s.key} ref={i === 0 ? probe : undefined} type="button" role="tab" aria-selected={on} aria-controls="b-world-panel" tabIndex={on ? 0 : -1}
            className="b-gate-card" data-on={on || undefined} onClick={() => onChoose(s.key)} onKeyDown={(e) => onKey(e, i)}
            aria-label={`${s.label}. ${ABOUT[s.key]} ${counts[s.key]}.`}>
            <span className="b-gate-card__art" style={{ aspectRatio: String(1 / 0.6) }}>{art(s.key)}</span>
            <span className="b-gate-card__text">
              <span className="b-subheading">{s.label}{on ? <i className="b-gate-card__dot" aria-hidden="true" /> : null}</span>
              <span className="b-small b-muted b-clamp2">{ABOUT[s.key]}</span>
              <span className={`b-mono-sm ${on ? 'b-glow' : 'b-faint'}`}>{counts[s.key]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* Atlas */

function Atlas() {
  const spoilers = useBoruto((s) => s.spoilers);
  const [ref, w] = useWidth<HTMLDivElement>();
  const places = useMemo(() => atlasPlaces(spoilers), [spoilers]);
  const pins = useMemo(() => places.map(atlasIdOf).filter((id): id is string => !!id), [places]);
  const regions = useMemo(() => {
    const by = new Map<string, BorutoEntry[]>();
    for (const p of places) by.set(p.place!.region, [...(by.get(p.place!.region) ?? []), p]);
    return [...by.entries()];
  }, [places]);
  return (
    <div className="b-worldatlas">
      <div className="b-worldatlas__map">
        <div ref={ref}>{w > 0 ? <MiniAtlas width={w} height={Math.round(w * 0.62)} pins={pins} caption={`Shared world map · ${pins.length} Boruto places`} /> : null}</div>
        <p className="b-small b-muted">The same map as the Naruto Atlas: one geography, one set of places. Blue marks are places with a Boruto entry.</p>
      </div>
      <div className="b-stack" style={{ gap: 28 }}>
        {regions.map(([region, items]) => (
          <section key={region}>
            <SectionHeader index={String(items.length).padStart(2, '0')} title={region} level={3} />
            <div className="b-stack" style={{ gap: 4 }}>{items.map((p) => <EntryRow key={p.id} entry={p} note={`${KIND_LABEL[p.kind]}${atlasIdOf(p) ? '' : ' · not on the map yet'} · ${p.tagline}`} />)}</div>
          </section>
        ))}
      </div>
    </div>
  );
}

/* Timeline */

function Timeline() {
  const spoilers = useBoruto((s) => s.spoilers);
  const explored = useBoruto((s) => s.explored);
  const sections = useMemo(() => chronicleSections(spoilers), [spoilers]);
  const open = sections.reduce((n, s) => n + s.visibleCount, 0);
  const locked = sections.reduce((n, s) => n + s.lockedCount, 0);
  const read = sections.reduce((n, s) => n + s.events.filter((ev) => !ev.locked && explored.includes(ev.entry.id)).length, 0);
  const doorArt = borutoArt(CHRONICLE_INTRO_SLOT, 'hero', { range: [16 / 9, 2.2] });
  return (
    <div className="b-stack" style={{ gap: 36 }}>
      <Link to={b({ screen: 'chronicle' })} className="b-chrondoor" aria-label={`Open the Chronicle. ${open} events open, ${locked} beyond your progress.`}>
        <span className="b-chrondoor__art" style={{ aspectRatio: String(doorArt.frame) }}><BorutoImage entry={CHRONICLE_INTRO_SLOT} placement="hero" framed={false} frame={doorArt.frame} decorative /></span>
        <span className="b-chrondoor__body">
          <span className="b-mono b-accent">The Chronicle · 史</span>
          <span className="b-title" style={{ fontSize: 32 }}>The Story Unfolds.</span>
          <span className="b-body b-ice">Every event in story order: what happened, who was there, why it mattered, and where to read or watch it.</span>
          <span className="b-stats">
            <DoorStat value={open} label="open" /><DoorStat value={read} label="explored" /><DoorStat value={locked} label="ahead of you" />
          </span>
          <span className="b-tags b-glow"><span className="b-mono-sm">Open</span><Icon name="arrow" size={14} /></span>
        </span>
      </Link>
      <section>
        <SectionHeader index={String(sections.length).padStart(2, '0')} title="Eras" lead="In story order. Each opens the Chronicle at its first event." />
        <ol className="b-grid b-grid--eras">{sections.map((s, i) => <li key={s.key}><EraCard section={s} index={i} total={sections.length} /></li>)}</ol>
      </section>
    </div>
  );
}

function DoorStat({ value, label }: { value: number; label: string }) {
  return <span className="b-stat"><span className="b-subheading">{value}</span><span className="b-mono-sm b-faint">{label}</span></span>;
}

function EraCard({ section: s, index, total }: { section: ReturnType<typeof chronicleSections>[number]; index: number; total: number }) {
  const position = `Era ${index + 1} of ${total}`;
  if (!s.open) {
    return (
      <Link to={b({ screen: 'spoilers' })} className="b-card b-eracard" data-locked aria-label={`${position}, locked. Opens at ${unlockHint(s.era.gate)}.`}>
        <span className="b-eracard__art b-eracard__art--locked" aria-hidden="true"><span className="b-jp b-faint" style={{ fontSize: 34 }}>秘</span></span>
        <span className="b-eracard__body">
          <span className="b-mono-sm b-faint">{position}</span>
          <span className="b-subheading b-muted">A later period</span>
          <span className="b-small b-faint">Opens at {unlockHint(s.era.gate)}</span>
        </span>
      </Link>
    );
  }
  return (
    <Link to={b({ screen: 'chronicle', era: s.key })} className="b-card b-eracard" aria-label={`${position}: ${s.era.name}. ${s.era.tagline} ${s.visibleCount} events open.`}>
      <span className="b-eracard__art"><BorutoImage entry={s.era} placement="environment" framed={false} frame={1.6} decorative /></span>
      <span className="b-eracard__body">
        <span className="b-mono-sm b-accent">{position}</span>
        <span className="b-heading b-clamp1">{s.era.name}</span>
        <span className="b-small b-ice b-clamp2">{s.era.tagline}</span>
        <span className="b-mono-sm b-muted b-clamp2">{s.era.chronology?.when}</span>
        <span className="b-mono-sm b-glow">{`${s.visibleCount} ${s.visibleCount === 1 ? 'event' : 'events'}${s.lockedCount ? ` · ${s.lockedCount} locked` : ''}`}</span>
      </span>
    </Link>
  );
}

/* Factions */

const NETWORK_STARTS = ['boruto-uzumaki', 'kawaki', 'sarada-uchiha', 'naruto-uzumaki', 'sasuke-uchiha'];

function Factions() {
  const spoilers = useBoruto((s) => s.spoilers);
  const groups = BORUTO_CATALOGUE.filter((e) => e.kind === 'organization' || e.kind === 'clan' || e.kind === 'team');
  const open = groups.filter((g) => isVisible(g, spoilers));
  const locked = groups.length - open.length;
  return (
    <div className="b-stack" style={{ gap: 20 }}>
      <NetworkDoor />
      <div className="b-grid b-grid--factions">
        {open.map((g) => <FactionCard key={g.id} group={g} />)}
        {locked > 0 ? <LockedCard compact hint={`${locked} more ${locked === 1 ? 'faction' : 'factions'} beyond your progress`} /> : null}
      </div>
    </div>
  );
}

function NetworkDoor() {
  const spoilers = useBoruto((s) => s.spoilers);
  const starts = NETWORK_STARTS.map((id) => BORUTO_CATALOGUE.find((e) => e.id === id)).filter((e): e is BorutoEntry => !!e && isVisible(e, spoilers));
  return (
    <div className="b-netdoor">
      <span className="b-stack" style={{ gap: 4 }}>
        <span className="b-mono-sm b-accent">Character Network · 絆</span>
        <span className="b-subheading">Who is bound to whom</span>
        <span className="b-small b-muted">Family, teachers, allies, rivals and enemies, with the direction of every bond. Start from:</span>
      </span>
      <ul className="b-netdoor__row">
        {starts.map((e) => (
          <li key={e.id}>
            <Link to={b({ screen: 'network', id: e.id })} className="b-netdoor__chip" aria-label={`Open the network around ${e.name}`}>
              <BorutoImage entry={e} placement="thumbnail" framed={false} className="b-netdoor__art" decorative /><span className="b-small">{e.name.split(' ')[0]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FactionCard({ group }: { group: BorutoEntry }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const members = membersOf(group, spoilers);
  const leaders = members.filter((m) => m.type === 'leader');
  const lead = visible(group.overview, spoilers)[0];
  return (
    <article className="b-card b-faction">
      <Link to={entryRoute(group.id)} className="b-faction__head" aria-label={`Open ${group.name}`}>
        <BorutoImage entry={group} placement="thumbnail" framed={false} className="b-faction__art" decorative />
        <span className="b-stack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
          <span className="b-mono-sm b-accent">{KIND_LABEL[group.kind]}{group.era ? ` · ${ERA_LABEL[group.era]}` : ''}</span>
          <span className="b-heading b-clamp1">{group.name}</span>
        </span>
        <Icon name="arrow" size={16} />
      </Link>
      {lead ? <p className="b-small b-ice b-clamp3">{lead.text}</p> : null}
      {leaders.length ? <p className="b-mono-sm b-muted">Leadership · {leaders.map((l) => l.entry.name).join(', ')}</p> : null}
      {members.length ? (
        <ul className="b-faction__members" aria-label={`Members of ${group.name}`}>
          {members.map((m) => (
            <li key={m.entry.id}>
              <Link to={entryRoute(m.entry.id)} className="b-faction__member" aria-label={`${m.entry.name}, ${m.note}`} title={m.entry.name}>
                <BorutoImage entry={m.entry} placement="thumbnail" framed={false} className="b-faction__memberart" decorative />
                <span className="b-mono-sm b-clamp1">{m.entry.name.split(' ')[0]}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

/* History */

function History() {
  const spoilers = useBoruto((s) => s.spoilers);
  const eras = eraEntries();
  return (
    <div className="b-stack" style={{ gap: 20 }}>
      <p className="b-small b-muted">The Boruto era in five periods. The groupings are editorial; their boundaries follow the published volumes.</p>
      <ol className="b-stack" style={{ gap: 20 }}>
        {eras.map((era, i) => {
          if (!isVisible(era, spoilers)) return <li key={era.id}><LockedCard compact hint={unlockHint(era.gate)} /></li>;
          const text = visible(era.overview, spoilers);
          const events = timeline(spoilers, era.era).filter((t) => !t.locked).length;
          return <li key={era.id}><Period era={era} index={i}><span className="b-small b-ice b-clamp3">{text.map((t) => t.text).join(' ')}</span><span className="b-mono-sm b-faint">{events} {events === 1 ? 'event' : 'events'} unlocked</span></Period></li>;
        })}
      </ol>
    </div>
  );
}

function Period({ era, index, children }: { era: BorutoEntry; index: number; children: ReactNode }) {
  const art = borutoArt(era, 'hero', { range: [16 / 9, 2.2] });
  return (
    <Link to={entryRoute(era.id)} className="b-card b-period" aria-label={`${era.name}. ${era.tagline}`}>
      <span className="b-period__art" style={{ aspectRatio: String(art.frame) }}><BorutoImage entry={era} placement="hero" frame={art.frame} decorative /></span>
      <span className="b-period__text">
        <span className="b-mono b-accent">{`Period ${String(index + 1).padStart(2, '0')} · ${era.chronology?.when ?? ''}`}</span>
        <span className="b-title" style={{ fontSize: 26 }}>{era.name}</span>
        {children}
      </span>
    </Link>
  );
}
