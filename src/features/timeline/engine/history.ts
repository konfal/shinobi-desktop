/**
 * The Living Timeline's query layer. Every screen reads history through
 * these functions, and every one of them takes the reader's progress:
 * spoiler protection is enforced here, at the data-access layer, not in
 * the components. Nothing returned contains a hidden fact, a hidden
 * entity's name, or a link to a hidden event.
 *
 * Derived structures (chronology, reverse links, entity → events) are
 * built once per content snapshot and cached; filtering by progress
 * happens per query, so a cached index can never leak past the reader.
 */
import { buildChronology, type Chronology } from '../../../database/historical/chronology.ts';
import { content } from '../../../database/contentStore.ts';
import type {
  AnyEntityLike, ArchiveEntry, Citation, EntityRef, EventLinkType, Gated, History, HistoryCategory, ParticipantRole, ReaderProgress,
} from './types.ts';
import { hiddenCount, isFactRevealed, reveal } from '../../spoilers/spoilers.ts';
import { compareText } from '../../../utils/compare.ts';

export type { HistoryCategory, ParticipantRole };

/* ------------------------------------------------------------------ */
/* Index (per snapshot)                                                */
/* ------------------------------------------------------------------ */

export interface HistoryIndex {
  eras: ArchiveEntry[];
  events: ArchiveEntry[];
  eraById: Map<string, ArchiveEntry>;
  eventById: Map<string, ArchiveEntry>;
  chronology: Chronology;
  /** Links other events define toward an event: target id → source + link. */
  incoming: Map<string, { source: ArchiveEntry; link: Gated<HistoryLink> }[]>;
  /** "kind:id" → events where the entity takes part, is related, or is suggested. */
  byEntity: Map<string, { event: ArchiveEntry; how: 'participant' | 'related'; role?: ParticipantRole; note?: string; fact: Gated<unknown> }[]>;
}

export type HistoryLink = NonNullable<History['links']>[number]['value'];

const cache = new WeakMap<object, HistoryIndex>();
const key = (r: EntityRef) => `${r.kind}:${r.id}`;

export function historyIndex(): HistoryIndex {
  const snap = content().snapshot;
  const hit = cache.get(snap);
  if (hit) return hit;
  const eras = snap.archive.filter((a) => a.kind === 'era' && a.period)
    .sort((a, b) => a.period!.order - b.period!.order);
  const rawEvents = snap.archive.filter((a) => a.kind === 'event' && a.chronology);
  const chronology = buildChronology(
    rawEvents.map((e) => ({ id: e.id, era: e.era, order: e.chronology!.order, links: (e.history?.links ?? []).map((l) => ({ target: l.value.target, type: l.value.type })) })),
    eras.map((e) => ({ id: e.id, order: e.period!.order, parent: e.period!.parent })),
  );
  const events = [...rawEvents].sort((a, b) => (chronology.rank.get(a.id) ?? 0) - (chronology.rank.get(b.id) ?? 0));
  const incoming = new Map<string, { source: ArchiveEntry; link: Gated<HistoryLink> }[]>();
  const byEntity: HistoryIndex['byEntity'] = new Map();
  const push = <T>(m: Map<string, T[]>, k: string, v: T) => { const l = m.get(k); if (l) l.push(v); else m.set(k, [v]); };
  for (const e of events) {
    for (const l of e.history?.links ?? []) push(incoming, l.value.target, { source: e, link: l });
    for (const p of e.history?.participants ?? []) push(byEntity, key(p.value.ref), { event: e, how: 'participant' as const, role: p.value.role, note: p.value.note, fact: p });
    for (const r of e.related) {
      const k = key(r.value);
      if (!(byEntity.get(k) ?? []).some((x) => x.event === e)) push(byEntity, k, { event: e, how: 'related' as const, fact: r });
    }
  }
  const eventById = new Map(events.map((e) => [e.id, e]));
  // Characters list the events they took part in; those count too.
  for (const c of snap.characters) {
    for (const ev of c.events) {
      const e = eventById.get(ev.value);
      const k = `character:${c.id}`;
      if (e && !(byEntity.get(k) ?? []).some((x) => x.event === e)) push(byEntity, k, { event: e, how: 'participant' as const, fact: ev });
    }
  }
  const out: HistoryIndex = {
    eras, events, chronology, incoming, byEntity,
    eraById: new Map(eras.map((e) => [e.id, e])),
    eventById,
  };
  cache.set(snap, out);
  return out;
}

/* ------------------------------------------------------------------ */
/* Visibility helpers                                                  */
/* ------------------------------------------------------------------ */

const shells = new WeakMap<object, AnyEntityLike>();

/**
 * The public face of a record: name, kind, element, placement — with every
 * gated field emptied. Everything this module returns goes through here, so
 * a component can never read a hidden paragraph off a record by accident.
 * Category, scale and canon are kept: they describe the event, not the plot.
 */
export function shell<T extends AnyEntityLike>(e: T): T {
  const hit = shells.get(e);
  if (hit) return hit as T;
  let out: AnyEntityLike;
  if ('debut' in e) {
    out = { ...e, aliases: [], clan: undefined, village: undefined, affiliations: [], occupations: [], natures: [], intro: [], sections: [], techniques: [], relationships: [], events: [], facts: undefined, milestones: undefined, ranks: undefined, cites: undefined };
  } else if ('classification' in e) {
    out = { ...e, description: [], rank: undefined, cites: undefined, aliases: undefined, facts: undefined, sections: undefined, related: undefined };
  } else {
    out = {
      ...e, overview: [], facts: [], related: [], cites: undefined, aliases: undefined, sections: undefined,
      history: e.history ? { category: e.history.category, scale: e.history.scale, canon: e.history.canon } : undefined,
    };
  }
  shells.set(e, out);
  return out as T;
}
const shellOpt = <T extends AnyEntityLike>(e: T | undefined) => (e ? shell(e) : undefined);

function entityOf(ref: EntityRef): AnyEntityLike | undefined {
  const c = content();
  if (ref.kind === 'character') return c.characters.get(ref.id);
  if (ref.kind === 'jutsu') return c.jutsu.get(ref.id);
  const a = c.archive.get(ref.id);
  return a?.kind === ref.kind ? a : undefined;
}

/** An entity the reader may know exists. */
export function visibleEntity(ref: EntityRef, progress: ReaderProgress): AnyEntityLike | undefined {
  const e = entityOf(ref);
  return e && isFactRevealed(e, progress) ? shell(e) : undefined;
}

export const isVisible = (a: { gate?: ArchiveEntry['gate']; gateStatus?: ArchiveEntry['gateStatus'] }, p: ReaderProgress) => isFactRevealed(a, p);

/* ------------------------------------------------------------------ */
/* Labels                                                              */
/* ------------------------------------------------------------------ */

export const CATEGORY: Record<HistoryCategory, { label: string; plural: string; mark: string }> = {
  war: { label: 'War', plural: 'Wars', mark: '戦' },
  battle: { label: 'Battle', plural: 'Battles', mark: '闘' },
  political: { label: 'Political', plural: 'Political developments', mark: '政' },
  founding: { label: 'Founding', plural: 'Foundings', mark: '創' },
  clan: { label: 'Clan', plural: 'Clan history', mark: '族' },
  assassination: { label: 'Assassination', plural: 'Assassinations', mark: '殺' },
  incident: { label: 'Incident', plural: 'Major incidents', mark: '変' },
  discovery: { label: 'Discovery', plural: 'Discoveries', mark: '発' },
  milestone: { label: 'Milestone', plural: 'Character milestones', mark: '節' },
  organization: { label: 'Organisation', plural: 'Organisations', mark: '組' },
  'turning-point': { label: 'Turning point', plural: 'Turning points', mark: '転' },
  origin: { label: 'Origin', plural: 'Origins', mark: '源' },
};

export const ROLE: Record<ParticipantRole, string> = {
  leader: 'Leader', initiator: 'Initiator', participant: 'Participant', opponent: 'Opponent',
  witness: 'Witness', victim: 'Victim', supporter: 'Supporting', mediator: 'Mediator',
};

/** How a link reads from each side. */
export const LINK: Record<EventLinkType, { out: string; in: string }> = {
  caused: { out: 'Caused', in: 'Caused by' },
  triggered: { out: 'Triggered', in: 'Triggered by' },
  'contributed-to': { out: 'Contributed to', in: 'Shaped by' },
  preceded: { out: 'Came before', in: 'Came after' },
  during: { out: 'Happened during', in: 'Includes' },
  related: { out: 'Related to', in: 'Related to' },
};

export const DATING: Record<NonNullable<NonNullable<ArchiveEntry['chronology']>['dating']>, string> = {
  exact: 'Dated',
  approximate: 'Approximate date',
  relative: 'Relative order',
  'within-period': 'Within its period',
  unknown: 'Date unknown',
};

export const CERTAINTY = {
  established: { label: 'Established order', short: 'Established' },
  approximate: { label: 'Approximate placement', short: 'Approximate' },
  uncertain: { label: 'Uncertain placement', short: 'Uncertain' },
} as const;

/* ------------------------------------------------------------------ */
/* Atlas                                                               */
/* ------------------------------------------------------------------ */

export interface EraSummary {
  era: ArchiveEntry;
  intro?: string;
  events: ArchiveEntry[];
  /** Events in this era the reader has not reached yet. */
  hidden: number;
  categories: HistoryCategory[];
  children: ArchiveEntry[];
}

export function eraSummaries(progress: ReaderProgress): { eras: EraSummary[]; hiddenEras: number } {
  const idx = historyIndex();
  const visible = idx.eras.filter((e) => isFactRevealed(e, progress));
  const out = visible.filter((e) => !e.period?.parent || !visible.some((p) => p.id === e.period!.parent)).map((era) => {
    const all = idx.events.filter((e) => e.era === era.id);
    const events = all.filter((e) => isFactRevealed(e, progress));
    return {
      era: shell(era),
      intro: reveal(era.overview, progress)[0],
      events: events.map(shell),
      hidden: all.length - events.length,
      categories: [...new Set(events.map((e) => e.history?.category).filter((c): c is HistoryCategory => !!c))],
      children: visible.filter((c) => c.period?.parent === era.id).map(shell),
    };
  });
  return { eras: out, hiddenEras: idx.eras.length - visible.length };
}

/* ------------------------------------------------------------------ */
/* Era                                                                 */
/* ------------------------------------------------------------------ */

export interface EraView {
  era: ArchiveEntry;
  overview: string[];
  when: string[];
  context: string[];
  developments: string[];
  significance: string[];
  events: ArchiveEntry[];
  hiddenEvents: number;
  hiddenPassages: number;
  people: { entity: AnyEntityLike; count: number }[];
  groups: { entity: AnyEntityLike; count: number }[];
  explore: { entity: AnyEntityLike; reason: string }[];
  prev?: ArchiveEntry;
  next?: ArchiveEntry;
  parent?: ArchiveEntry;
  children: ArchiveEntry[];
}

export function eraView(id: string, progress: ReaderProgress): EraView | undefined {
  const idx = historyIndex();
  const era = idx.eraById.get(id);
  if (!era || !isFactRevealed(era, progress)) return undefined;
  const h = era.history;
  const all = idx.events.filter((e) => e.era === id);
  const events = all.filter((e) => isFactRevealed(e, progress));
  const tally = (refs: EntityRef[]) => {
    const m = new Map<string, { entity: AnyEntityLike; count: number }>();
    for (const r of refs) {
      const entity = visibleEntity(r, progress);
      if (!entity) continue;
      const k = key(r);
      m.set(k, { entity, count: (m.get(k)?.count ?? 0) + 1 });
    }
    return [...m.values()].sort((a, b) => b.count - a.count || compareText(a.entity.name, b.entity.name));
  };
  const refs: EntityRef[] = [
    ...reveal(era.related, progress),
    ...events.flatMap((e) => [...reveal(e.history?.participants ?? [], progress).map((p) => p.ref), ...reveal(e.related, progress)]),
  ];
  const visibleEras = idx.eras.filter((e) => isFactRevealed(e, progress) && !e.period?.parent);
  const pos = visibleEras.findIndex((e) => e.id === id);
  const lists = [era.overview, h?.when, h?.context, h?.developments, h?.significance].map((l) => l ?? []);
  return {
    era: shell(era),
    overview: reveal(era.overview, progress),
    when: reveal(h?.when ?? [], progress),
    context: reveal(h?.context ?? [], progress),
    developments: reveal(h?.developments ?? [], progress),
    significance: reveal(h?.significance ?? [], progress),
    events: events.map(shell),
    hiddenEvents: all.length - events.length,
    hiddenPassages: lists.reduce((n, l) => n + hiddenCount(l, progress), 0),
    people: tally(refs.filter((r) => r.kind === 'character')).slice(0, 12),
    groups: tally(refs.filter((r) => r.kind === 'clan' || r.kind === 'village' || r.kind === 'organization' || r.kind === 'location')).slice(0, 10),
    explore: reveal(h?.explore ?? [], progress).map((x) => ({ entity: visibleEntity(x.ref, progress), reason: x.reason }))
      .filter((x): x is { entity: AnyEntityLike; reason: string } => !!x.entity),
    prev: shellOpt(pos > 0 ? visibleEras[pos - 1] : undefined),
    next: shellOpt(pos >= 0 && pos < visibleEras.length - 1 ? visibleEras[pos + 1] : undefined),
    parent: shellOpt(era.period?.parent ? idx.eraById.get(era.period.parent) : undefined),
    children: idx.eras.filter((e) => e.period?.parent === id && isFactRevealed(e, progress)).map(shell),
  };
}

/* ------------------------------------------------------------------ */
/* Explorer                                                            */
/* ------------------------------------------------------------------ */

export interface ExplorerFilters {
  categories?: HistoryCategory[];
  /** Events involving this entity (participant or related). */
  entity?: EntityRef;
  query?: string;
  scale?: 'major';
}

export interface ExplorerRow {
  event: ArchiveEntry;
  /** Set when this event happened during another visible event. */
  within?: ArchiveEntry;
  people: AnyEntityLike[];
  /** One line on why the event is worth opening (its first key idea, else its overview). */
  summary?: string;
  /** Why the row matched a filter (shown under the summary). */
  reason?: string;
}

export interface ExplorerSection {
  era: ArchiveEntry;
  rows: ExplorerRow[];
  hidden: number;
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ou|oo/g, 'o');

export function explorer(progress: ReaderProgress, f: ExplorerFilters = {}): { sections: ExplorerSection[]; total: number; hiddenEras: number } {
  const idx = historyIndex();
  const q = f.query?.trim() ? norm(f.query.trim()) : '';
  const sections: ExplorerSection[] = [];
  let total = 0;
  for (const era of idx.eras) {
    if (!isFactRevealed(era, progress)) continue;
    const all = idx.events.filter((e) => e.era === era.id);
    const rows: ExplorerRow[] = [];
    for (const event of all) {
      if (!isFactRevealed(event, progress)) continue;
      if (f.categories?.length && !f.categories.includes(event.history?.category as HistoryCategory)) continue;
      if (f.scale && event.history?.scale !== f.scale) continue;
      let reason: string | undefined;
      if (f.entity) {
        const hit = (idx.byEntity.get(key(f.entity)) ?? []).find((x) => x.event === event && isFactRevealed(x.fact, progress));
        if (!hit) continue;
        reason = hit.role ? `${ROLE[hit.role]}${hit.note ? ` — ${hit.note}` : ''}` : 'Connected to this event';
      }
      if (q) {
        const people = reveal(event.history?.participants ?? [], progress).map((p) => visibleEntity(p.ref, progress)?.name).filter(Boolean) as string[];
        const fields = [event.name, event.tagline, ...reveal(event.overview, progress), ...people];
        const match = fields.find((t) => norm(t).includes(q));
        if (!match) continue;
        if (!reason && match !== event.name && match !== event.tagline) reason = people.includes(match) ? `Involves ${match}` : 'Mentioned in the overview';
      }
      const within = (event.history?.links ?? []).filter((l) => l.value.type === 'during' && isFactRevealed(l, progress))
        .map((l) => idx.eventById.get(l.value.target)).find((t) => t && isFactRevealed(t, progress));
      const people = reveal(event.history?.participants ?? [], progress)
        .filter((p) => p.ref.kind === 'character')
        .map((p) => visibleEntity(p.ref, progress)).filter((e): e is AnyEntityLike => !!e).slice(0, 4);
      const summary = reveal(event.history?.keyIdeas ?? [], progress)[0] ?? reveal(event.overview, progress)[0];
      rows.push({ event: shell(event), within: shellOpt(within), people, summary, reason });
    }
    total += rows.length;
    const filtered = !!(f.categories?.length || f.entity || q || f.scale);
    if (rows.length || !filtered) sections.push({ era: shell(era), rows, hidden: all.filter((e) => !isFactRevealed(e, progress)).length });
  }
  return { sections, total, hiddenEras: idx.eras.filter((e) => !isFactRevealed(e, progress)).length };
}

/** Filter options that exist among visible events (no option ever leads to an empty or hidden result). */
export function explorerFacets(progress: ReaderProgress) {
  const idx = historyIndex();
  const visible = idx.events.filter((e) => isFactRevealed(e, progress) && (!e.era || isFactRevealed(idx.eraById.get(e.era) ?? e, progress)));
  const cats = new Map<HistoryCategory, number>();
  const people = new Map<string, { entity: AnyEntityLike; count: number }>();
  const places = new Map<string, { entity: AnyEntityLike; count: number }>();
  for (const e of visible) {
    const c = e.history?.category;
    if (c) cats.set(c, (cats.get(c) ?? 0) + 1);
    const refs = [...reveal(e.history?.participants ?? [], progress).map((p) => p.ref), ...reveal(e.related, progress)];
    const seen = new Set<string>();
    for (const r of refs) {
      const k = key(r);
      if (seen.has(k)) continue;
      seen.add(k);
      const entity = visibleEntity(r, progress);
      if (!entity) continue;
      const target = r.kind === 'character' ? people : r.kind === 'village' || r.kind === 'location' || r.kind === 'clan' || r.kind === 'organization' ? places : undefined;
      if (target) target.set(k, { entity, count: (target.get(k)?.count ?? 0) + 1 });
    }
  }
  const top = (m: Map<string, { entity: AnyEntityLike; count: number }>, n: number) =>
    [...m.values()].filter((x) => x.count >= 2).sort((a, b) => b.count - a.count || compareText(a.entity.name, b.entity.name)).slice(0, n);
  return {
    categories: [...cats].sort((a, b) => b[1] - a[1]).map(([c, n]) => ({ category: c, count: n })),
    people: top(people, 14),
    places: top(places, 12),
  };
}

/* ------------------------------------------------------------------ */
/* Event deep dive                                                     */
/* ------------------------------------------------------------------ */

export interface LinkView {
  event: ArchiveEntry;
  type: EventLinkType;
  direction: 'out' | 'in';
  label: string;
  nature: HistoryLink['nature'];
  explanation: string;
  basis: HistoryLink['basis'];
}

export interface SourceView {
  section: string;
  cite: Citation;
}

export interface EventView {
  event: ArchiveEntry;
  era?: ArchiveEntry;
  overview: string[];
  when: string[];
  context: string[];
  origins: string[];
  stages: NonNullable<History['stages']>[number]['value'][];
  causes: NonNullable<History['causes']>[number]['value'][];
  consequences: NonNullable<History['consequences']>[number]['value'][];
  significance: string[];
  participants: { entity: AnyEntityLike; ref: EntityRef; role: ParticipantRole; note: string }[];
  links: LinkView[];
  explore: { entity: AnyEntityLike; ref: EntityRef; reason: string }[];
  places: AnyEntityLike[];
  keyIdeas: string[];
  sources: SourceView[];
  /** Passages withheld at this progress, per section (never what they say). */
  hidden: Record<string, number>;
  within?: ArchiveEntry;
  contains: ArchiveEntry[];
  prev?: ArchiveEntry;
  next?: ArchiveEntry;
}

export function eventView(id: string, progress: ReaderProgress): EventView | undefined {
  const idx = historyIndex();
  const event = idx.eventById.get(id);
  if (!event || !isFactRevealed(event, progress)) return undefined;
  const h = event.history;
  const era = event.era ? idx.eraById.get(event.era) : undefined;
  const sectionLists: Record<string, Gated<unknown>[]> = {
    overview: event.overview, when: h?.when ?? [], context: h?.context ?? [], origins: h?.origins ?? [], stages: h?.stages ?? [],
    participants: h?.participants ?? [], causes: h?.causes ?? [], consequences: h?.consequences ?? [], significance: h?.significance ?? [],
    links: h?.links ?? [],
  };
  const hidden: Record<string, number> = {};
  for (const [k, l] of Object.entries(sectionLists)) {
    const n = hiddenCount(l, progress);
    if (n) hidden[k] = n;
  }

  const links: LinkView[] = [];
  for (const l of h?.links ?? []) {
    const t = idx.eventById.get(l.value.target);
    if (!t || !isFactRevealed(l, progress) || !isFactRevealed(t, progress)) continue;
    links.push({ event: shell(t), type: l.value.type, direction: 'out', label: LINK[l.value.type].out, nature: l.value.nature, explanation: l.value.explanation, basis: l.value.basis });
  }
  for (const { source, link } of idx.incoming.get(id) ?? []) {
    if (!isFactRevealed(link, progress) || !isFactRevealed(source, progress)) continue;
    if (links.some((x) => x.event.id === source.id)) continue;
    links.push({ event: shell(source), type: link.value.type, direction: 'in', label: LINK[link.value.type].in, nature: link.value.nature, explanation: link.value.explanation, basis: link.value.basis });
  }
  links.sort((a, b) => (idx.chronology.rank.get(a.event.id) ?? 0) - (idx.chronology.rank.get(b.event.id) ?? 0));

  const sources: SourceView[] = [];
  const addCites = (section: string, list: Gated<unknown>[]) => {
    for (const f of list) if (isFactRevealed(f, progress)) for (const c of f.cites ?? []) sources.push({ section, cite: c });
  };
  for (const [k, l] of Object.entries(sectionLists)) addCites(k, l);
  addCites('keyIdeas', h?.keyIdeas ?? []);

  const participants = reveal(h?.participants ?? [], progress)
    .map((p) => ({ entity: visibleEntity(p.ref, progress), ref: p.ref, role: p.role, note: p.note }))
    .filter((p): p is EventView['participants'][number] => !!p.entity);
  const explore = reveal(h?.explore ?? [], progress)
    .map((x) => ({ entity: visibleEntity(x.ref, progress), ref: x.ref, reason: x.reason }))
    .filter((x): x is EventView['explore'][number] => !!x.entity);
  const places = reveal(event.related, progress).filter((r) => r.kind === 'location' || r.kind === 'village')
    .map((r) => visibleEntity(r, progress)).filter((e): e is AnyEntityLike => !!e);

  const order = idx.events.filter((e) => isFactRevealed(e, progress));
  const pos = order.findIndex((e) => e.id === id);
  const withinLink = (h?.links ?? []).find((l) => l.value.type === 'during' && isFactRevealed(l, progress));
  const within = withinLink ? idx.eventById.get(withinLink.value.target) : undefined;
  const contains = (idx.chronology.within.get(id) ?? []).map((x) => idx.eventById.get(x))
    .filter((e): e is ArchiveEntry => !!e && isFactRevealed(e, progress)
      && (e.history?.links ?? []).some((l) => l.value.target === id && l.value.type === 'during' && isFactRevealed(l, progress)));

  return {
    event: shell(event), era: shellOpt(era),
    overview: reveal(event.overview, progress),
    when: reveal(h?.when ?? [], progress),
    context: reveal(h?.context ?? [], progress),
    origins: reveal(h?.origins ?? [], progress),
    stages: reveal(h?.stages ?? [], progress),
    causes: reveal(h?.causes ?? [], progress),
    consequences: reveal(h?.consequences ?? [], progress),
    significance: reveal(h?.significance ?? [], progress),
    participants, links, explore, places,
    keyIdeas: reveal(h?.keyIdeas ?? [], progress),
    sources, hidden,
    within: within && isFactRevealed(within, progress) ? shell(within) : undefined,
    contains: contains.map(shell),
    prev: shellOpt(pos > 0 ? order[pos - 1] : undefined),
    next: shellOpt(pos >= 0 && pos < order.length - 1 ? order[pos + 1] : undefined),
  };
}

/**
 * Follows evidence links forward ("what this led to") or backward ("what
 * led here"), through visible events only — a historical path.
 */
export function causalChain(id: string, direction: 'forward' | 'back', progress: ReaderProgress, depth = 4): { event: ArchiveEntry; via: string; depth: number }[] {
  const idx = historyIndex();
  const out: { event: ArchiveEntry; via: string; depth: number }[] = [];
  const seen = new Set([id]);
  let frontier = [id];
  const ORDERING = new Set<EventLinkType>(['caused', 'triggered', 'contributed-to']);
  for (let d = 1; d <= depth && frontier.length; d++) {
    const next: string[] = [];
    for (const cur of frontier) {
      const steps = direction === 'forward'
        ? (idx.eventById.get(cur)?.history?.links ?? []).map((l) => ({ id: l.value.target, link: l }))
        : (idx.incoming.get(cur) ?? []).map((x) => ({ id: x.source.id, link: x.link }));
      for (const s of steps) {
        if (seen.has(s.id) || !ORDERING.has(s.link.value.type) || !isFactRevealed(s.link, progress)) continue;
        const e = idx.eventById.get(s.id);
        if (!e || !isFactRevealed(e, progress)) continue;
        seen.add(s.id);
        next.push(s.id);
        out.push({ event: shell(e), via: s.link.value.explanation, depth: d });
      }
    }
    frontier = next;
  }
  return out;
}

/** Events an entity appears in, for history panels on character/clan/village pages. */
export function historyOf(ref: EntityRef, progress: ReaderProgress): { event: ArchiveEntry; role?: ParticipantRole; note?: string }[] {
  const idx = historyIndex();
  return (idx.byEntity.get(key(ref)) ?? [])
    .filter((x) => isFactRevealed(x.fact, progress) && isFactRevealed(x.event, progress))
    .sort((a, b) => (idx.chronology.rank.get(a.event.id) ?? 0) - (idx.chronology.rank.get(b.event.id) ?? 0))
    .map((x) => ({ event: shell(x.event), role: x.role, note: x.note }));
}

/** Plain-language placement of one event relative to another, without inventing dates. */
export function placement(a: string, b: string): string {
  const { relation, basis } = historyIndex().chronology.relation(a, b);
  if (relation === 'during') return 'during';
  if (relation === 'contains') return 'includes';
  if (relation === 'unknown' || relation === 'same') return 'order not established';
  const word = relation === 'before' ? 'before' : 'after';
  return basis === 'evidence' ? word : `${word} (by period)`;
}
