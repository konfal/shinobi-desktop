import type { ArchiveEntry, ReaderProgress } from '../../database/types.ts';
import { isFactRevealed, reveal } from '../spoilers/spoilers.ts';

import { EVENT_PLACES, PLACES, TERRITORIES } from './data/places.ts';
import { ERA_ORDER, type AtlasPlace, type AtlasPlaceSpec, type EraId, type Territory } from './types.ts';

/**
 * Turns canonical records + atlas geography into what this reader may see.
 * Spoiler rules are applied here, before anything reaches search, markers or
 * panels: a hidden place does not exist in the result, a hidden alias is not
 * searchable, and a hidden event or dated change is ignored. Pure — tested.
 */

export interface TimelineEraLite { eraId: string; era: string; events: ArchiveEntry[] }

export interface AtlasModel {
  places: AtlasPlace[];
  byId: Map<string, AtlasPlace>;
  territories: Territory[];
  /** Eras the reader can choose (visible on the Living Timeline). */
  eras: { id: string; name: string }[];
}

/** Hidden villages did not exist before the founding era; Konoha was the first. */
const VILLAGE_SYSTEM: EraId = 'founding-era';
const VILLAGE_SYSTEM_GATE = { manga: 399 };

export function eraIndex(era: string | null | undefined): number {
  return era ? ERA_ORDER.indexOf(era as EraId) : ERA_ORDER.length;
}

/** The state of a place in an era (null = the present of the reader's story). */
export function stateIn(spec: AtlasPlaceSpec, era: string | null, progress: ReaderProgress): Pick<AtlasPlace, 'state' | 'stateNote'> {
  const at = eraIndex(era);
  const changes = reveal(spec.changes ?? [], progress);
  const founded = changes.find((c) => c.state === 'founded');
  const village = spec.category === 'major-village' || spec.category === 'village';
  if (founded && at < eraIndex(founded.era)) return { state: 'not-yet', stateNote: founded.note };
  if (!founded && village && era && at < eraIndex(VILLAGE_SYSTEM) && isFactRevealed({ gate: VILLAGE_SYSTEM_GATE }, progress)) {
    return { state: 'not-yet', stateNote: 'Hidden villages had not yet been founded.' };
  }
  const end = changes.find((c) => c.state === 'ruined' || c.state === 'abandoned');
  if (end && at >= eraIndex(end.era)) return { state: 'ruins', stateNote: end.note };
  return { state: 'present' };
}

/** Event ids → place ids, following one hop from unmapped places (e.g. a district → its village). */
function eventPlaces(event: ArchiveEntry, archive: Map<string, ArchiveEntry>, progress: ReaderProgress, mapped: Set<string>): string[] {
  const out = new Set<string>(EVENT_PLACES[event.id] ?? []);
  for (const r of event.related) {
    if (!isFactRevealed(r, progress) || (r.value.kind !== 'location' && r.value.kind !== 'village')) continue;
    if (mapped.has(r.value.id)) { out.add(r.value.id); continue; }
    const place = archive.get(r.value.id);
    for (const rr of place?.related ?? []) if (mapped.has(rr.value.id) && isFactRevealed(rr, progress)) out.add(rr.value.id);
  }
  return [...out];
}

export function buildAtlas(
  archiveList: ArchiveEntry[],
  progress: ReaderProgress,
  timelineEras: TimelineEraLite[],
  era: string | null = null,
  specs: AtlasPlaceSpec[] = PLACES,
): AtlasModel {
  const archive = new Map(archiveList.map((a) => [a.id, a]));
  const known = new Set(specs.map((s) => s.id));
  const eventsAt = new Map<string, AtlasPlace['events']>();
  for (const e of timelineEras) {
    for (const ev of e.events) {
      for (const id of eventPlaces(ev, archive, progress, known)) {
        const list = eventsAt.get(id) ?? [];
        if (!list.some((x) => x.id === ev.id)) list.push({ id: ev.id, name: ev.name, era: e.eraId });
        eventsAt.set(id, list);
      }
    }
  }

  const places: AtlasPlace[] = [];
  for (const spec of specs) {
    const entry = archive.get(spec.id);
    if (!entry || entry.kind !== spec.kind || !isFactRevealed(entry, progress)) continue;
    // A sub-location is only shown once its parent is.
    if (spec.parentId) {
      const parent = archive.get(spec.parentId);
      if (!parent || !isFactRevealed(parent, progress)) continue;
    }
    places.push({
      spec,
      ref: { kind: spec.kind, id: spec.id },
      name: entry.name,
      nameJp: entry.nameJp,
      tagline: entry.tagline,
      category: spec.category,
      at: spec.at,
      nationId: spec.nationId,
      parentId: spec.parentId,
      aliases: reveal(spec.aliases ?? [], progress),
      ...stateIn(spec, era, progress),
      events: eventsAt.get(spec.id) ?? [],
      gate: entry.gate,
    });
  }
  // A nation link is only kept if the nation itself is visible.
  const byId = new Map(places.map((p) => [p.spec.id, p]));
  for (const p of places) if (p.nationId && !byId.has(p.nationId)) p.nationId = undefined;

  const territories = TERRITORIES.filter((t) => byId.has(t.gateOf));
  return { places, byId, territories, eras: timelineEras.map((e) => ({ id: e.eraId, name: e.era })) };
}

/** Places inside a nation (villages, landmarks), or sub-locations of a village. */
export function childrenOf(model: AtlasModel, id: string): AtlasPlace[] {
  return model.places.filter((p) => p.spec.id !== id && (p.parentId === id || (!p.parentId && p.nationId === id)));
}

/** The nation a place belongs to, if visible. */
export function nationOf(model: AtlasModel, place: AtlasPlace): AtlasPlace | undefined {
  if (!place.nationId || place.nationId === place.spec.id) return undefined;
  return model.byId.get(place.nationId);
}

export const CATEGORY_LABEL: Record<AtlasPlace['category'], string> = {
  'great-nation': 'Great nation',
  nation: 'Nation',
  'major-village': 'Great hidden village',
  village: 'Hidden village',
  settlement: 'Settlement',
  landmark: 'Landmark',
  special: 'Special location',
  historical: 'Historical site',
};
