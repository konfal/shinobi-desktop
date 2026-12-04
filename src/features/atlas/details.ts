import { getArchive, getVisibleEntity, membersOf, sortForBrowsing, type AnyEntity } from '@/database/repository';
import type { ArchiveEntry, Character, EntityRef, ReaderProgress } from '@/database/types';
import { reveal } from '@/features/spoilers/spoilers';

import { childrenOf, nationOf, type AtlasModel } from './model';
import type { AtlasPlace } from './types';

/**
 * Everything the location sheet shows about a place, from the existing
 * canonical systems: archive text, members (characters, clans,
 * organisations) and Living Timeline events — all through the same
 * spoiler-aware repository the rest of SHINOBI uses.
 */
export interface PlaceDetails {
  overview: string[];
  facts: { label: string; value: string }[];
  nation?: AtlasPlace;
  parent?: AtlasPlace;
  /** Villages and landmarks inside, or sub-locations. */
  inside: AtlasPlace[];
  /** Other places in the same country. */
  nearby: AtlasPlace[];
  /** A short preview of the people here (at most PEOPLE_PREVIEW). */
  people: Character[];
  peopleTotal: number;
  /**
   * The one archive record whose member list holds every person counted in
   * peopleTotal, so the sheet can point to the complete collection. Absent
   * when the preview already shows everyone, or when the people come from
   * several records (no single page would list them all).
   */
  peopleArchive?: { ref: EntityRef; name: string };
  clans: ArchiveEntry[];
  organizations: ArchiveEntry[];
  events: { id: string; name: string; era?: string; at?: string }[];
  /** Archive relations to other visible places (not drawn as lines: they are listed with their meaning). */
  related: { id: string; name: string }[];
}

/** How many people the location sheet previews; the rest are in the archive. */
export const PEOPLE_PREVIEW = 12;
const MEMBER_KINDS = new Set<EntityRef['kind']>(['clan', 'village', 'organization']);

export function placeDetails(place: AtlasPlace, model: AtlasModel, progress: ReaderProgress, era: string | null): PlaceDetails {
  const entry = getArchive(place.spec.id);
  const inside = childrenOf(model, place.spec.id).filter((p) => p.at || p.spec.precision === 'unknown');
  const nation = nationOf(model, place);
  const parent = place.parentId ? model.byId.get(place.parentId) : undefined;
  const nearby = nation && !place.parentId
    ? childrenOf(model, nation.spec.id).filter((p) => p.spec.id !== place.spec.id && p.category !== 'historical').slice(0, 8)
    : [];

  // People: members of this place, and of the villages it contains.
  const groups = [place.spec.id, ...inside.filter((p) => p.ref.kind === 'village').map((p) => p.spec.id)];
  const seen = new Set<string>();
  const people: Character[] = [];
  const sources: string[] = [];
  for (const id of groups) {
    const before = people.length;
    for (const m of membersOf(id, progress)) if (!seen.has(m.character.id)) { seen.add(m.character.id); people.push(m.character); }
    if (people.length > before) sources.push(id);
  }
  // Archive records list members only for clans, villages and organisations.
  const home = sources.length === 1 ? (sources[0] === place.spec.id ? place : inside.find((p) => p.spec.id === sources[0])) : undefined;
  const peopleArchive = home && people.length > PEOPLE_PREVIEW && MEMBER_KINDS.has(home.ref.kind)
    ? { ref: home.ref, name: home.name }
    : undefined;
  const tally = (pick: (c: Character) => string[]) => {
    const counts = new Map<string, number>();
    for (const c of people) for (const id of pick(c)) counts.set(id, (counts.get(id) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  };
  const clans = tally((c) => (c.clan ? reveal([c.clan], progress) : []))
    .map((id) => getVisibleEntity({ kind: 'clan', id }, progress))
    .filter((e): e is ArchiveEntry => !!e).slice(0, 8);
  const organizations = tally((c) => reveal(c.affiliations, progress).filter((a) => a.ref.kind === 'organization').map((a) => a.ref.id))
    .map((id) => getVisibleEntity({ kind: 'organization', id }, progress))
    .filter((e): e is ArchiveEntry => !!e).slice(0, 6);

  // Events here, and in the places it contains; filtered to the chosen era.
  const events: PlaceDetails['events'] = [];
  for (const p of [place, ...inside]) {
    for (const e of p.events) {
      if (era && e.era !== era) continue;
      if (!events.some((x) => x.id === e.id)) events.push({ ...e, at: p === place ? undefined : p.name });
    }
  }

  const related = (entry ? reveal(entry.related, progress) : [])
    .filter((r) => (r.kind === 'village' || r.kind === 'location') && r.id !== place.spec.id && model.byId.has(r.id)
      && r.id !== nation?.spec.id && r.id !== parent?.spec.id && !inside.some((p) => p.spec.id === r.id))
    .map((r) => ({ id: r.id, name: model.byId.get(r.id)!.name }));

  return {
    overview: entry ? reveal(entry.overview, progress) : [],
    facts: entry ? reveal(entry.facts, progress) : [],
    nation, parent, inside, nearby,
    people: (sortForBrowsing(people as AnyEntity[]) as Character[]).slice(0, PEOPLE_PREVIEW),
    peopleTotal: people.length,
    peopleArchive,
    clans, organizations, events, related,
  };
}
