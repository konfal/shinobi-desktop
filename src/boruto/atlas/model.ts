import type { ArchiveEntry } from '../../database/types.ts';
import { PLACES } from '../../features/atlas/data/places.ts';
import { buildAtlas, type AtlasModel } from '../../features/atlas/model.ts';
import type { AtlasPlace } from '../../features/atlas/types.ts';
import { BORUTO_CATALOGUE } from '../content/catalogue.ts';
import { connections, isVisible, type Connection } from '../content/repository.ts';
import type { BorutoEntry } from '../content/schema.ts';
import type { BorutoProgress } from '../content/spoilers.ts';

/**
 * The Boruto Atlas is the Naruto Atlas: the same map, coordinates,
 * projection and place records (src/features/atlas). Nothing here invents
 * geography. This module only decides what the Boruto reader sees on it:
 *
 * - The map as it stands after the original story (the Boruto era begins
 *   after the Fourth War), so every Naruto place is drawn.
 * - Boruto entries pinned to the map's own record of each place (Konoha in
 *   Boruto IS konoha on the map — shared canonical identity, never a copy).
 * - Boruto entries the map does not know yet are listed, not drawn.
 */

const MAP_IDS = new Set(PLACES.map((p) => p.id));

/** The map record a Boruto place is drawn at, if the map knows it. */
export function atlasIdOf(e: Pick<BorutoEntry, 'place' | 'canonical'>): string | undefined {
  const id = e.place?.atlas ?? (e.canonical && (e.canonical.kind === 'village' || e.canonical.kind === 'location') ? e.canonical.id : undefined);
  return id && MAP_IDS.has(id) ? id : undefined;
}

export interface BorutoAtlas {
  /** The shared map model, at the end of the original story. */
  model: AtlasModel;
  /** Map place id → the Boruto entry for that place (at most one per place). */
  entryAt: Map<string, BorutoEntry>;
  /** Map places with a Boruto entry: drawn with the Boruto mark. */
  lit: Set<string>;
  /** Boruto places with no position on the map yet. */
  unplaced: BorutoEntry[];
}

export function buildBorutoAtlas(archive: ArchiveEntry[], p: BorutoProgress): BorutoAtlas {
  const model = buildAtlas(archive, { mode: 'full' }, [], null);
  const entryAt = new Map<string, BorutoEntry>();
  const unplaced: BorutoEntry[] = [];
  for (const e of BORUTO_CATALOGUE) {
    if (!e.place || !isVisible(e, p)) continue;
    const id = atlasIdOf(e);
    if (id && model.byId.has(id)) entryAt.set(id, e);
    else unplaced.push(e);
  }
  return { model, entryAt, lit: new Set(entryAt.keys()), unplaced };
}

/** What the Boruto archive connects to a place, grouped for the Atlas panel. */
export interface PlaceLinks { people: Connection[]; events: Connection[]; groups: Connection[]; other: Connection[] }

export function placeLinks(entry: BorutoEntry | undefined, p: BorutoProgress): PlaceLinks {
  const out: PlaceLinks = { people: [], events: [], groups: [], other: [] };
  if (!entry) return out;
  for (const c of connections(entry, p)) {
    if (c.entry.kind === 'character') out.people.push(c);
    else if (c.entry.kind === 'event') out.events.push(c);
    else if (c.entry.kind === 'organization' || c.entry.kind === 'clan' || c.entry.kind === 'team') out.groups.push(c);
    else out.other.push(c);
  }
  return out;
}

/** The nation a map place belongs to (for the panel's location line). */
export function nationName(atlas: BorutoAtlas, place: AtlasPlace): string | undefined {
  if (!place.nationId || place.nationId === place.spec.id) return undefined;
  return atlas.model.byId.get(place.nationId)?.name;
}
