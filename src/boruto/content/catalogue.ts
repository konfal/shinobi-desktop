import { abilities, artifacts } from './abilities.ts';
import { characters } from './characters.ts';
import type { BorutoEntry, BorutoKind } from './schema.ts';
import { moreAbilities, moreArtifacts, moreCharacters, moreGroups, morePlaces } from './roster.ts';
import { vortexEvents } from './vortexEvents.ts';
import { eras, events, groups, places } from './world.ts';

/**
 * Every Boruto record, in one list. Validated by catalogue.test.ts (schema,
 * unique ids, links that resolve, canonical ids that exist in the Naruto
 * archive), so the app reads it without parsing at startup.
 */
export const BORUTO_CATALOGUE: readonly BorutoEntry[] = [
  ...characters, ...moreCharacters, ...abilities, ...moreAbilities, ...artifacts, ...moreArtifacts,
  ...groups, ...moreGroups, ...places, ...morePlaces, ...eras, ...events, ...vortexEvents,
];

const byId = new Map(BORUTO_CATALOGUE.map((e) => [e.id, e]));
export const borutoEntry = (id: string): BorutoEntry | undefined => byId.get(id);

/**
 * Image slots that belong to a page rather than to a record: the Chronicle's
 * opening image. They use the same registry, dashboard collection and kanji
 * placeholder as any entry, but are not part of the catalogue — never listed,
 * searched, linked or opened.
 */
export const BORUTO_PAGE_SLOTS: readonly BorutoEntry[] = [
  {
    id: 'chronicle', kind: 'era', name: 'The Chronicle — introduction',
    kanji: '史', kanjiMeaning: 'History — the chronicle',
    tagline: 'The opening image of the Boruto timeline.',
    overview: [{ text: 'Shown at the top of the Chronicle, above “The Story Unfolds.” A wide, spoiler-free image of the Boruto era works best.' }],
    sources: ['manga'],
  },
  {
    id: 'world-factions', kind: 'era', name: 'World — Factions door',
    kanji: '派', kanjiMeaning: 'Faction',
    tagline: 'The image on the World tab’s Factions destination.',
    overview: [{ text: 'Shown on the World tab’s Factions card. A spoiler-free picture of the era’s clans, teams and organisations works best; until one is added, the card uses the most important faction the reader has unlocked.' }],
    sources: ['manga'],
  },
  {
    id: 'world-history', kind: 'era', name: 'World — History door',
    kanji: '昔', kanjiMeaning: 'Long ago',
    tagline: 'The image on the World tab’s History destination.',
    overview: [{ text: 'Shown on the World tab’s History card. Until one is added, the card uses the first era’s picture.' }],
    sources: ['manga'],
  },
];
export const CHRONICLE_INTRO_SLOT = BORUTO_PAGE_SLOTS[0]!;
export const WORLD_FACTIONS_SLOT = BORUTO_PAGE_SLOTS[1]!;
export const WORLD_HISTORY_SLOT = BORUTO_PAGE_SLOTS[2]!;

/** Everything that owns a Boruto image slot: the catalogue and the page slots. */
export const BORUTO_IMAGE_SLOTS: readonly BorutoEntry[] = [...BORUTO_CATALOGUE, ...BORUTO_PAGE_SLOTS];
const slotById = new Map(BORUTO_IMAGE_SLOTS.map((e) => [e.id, e]));

/** Image identity of an entry, for the shared image registry. See imageKey.ts. */
export const IMAGE_KIND: Record<BorutoKind, 'character' | 'jutsu' | 'clan' | 'village' | 'organization' | 'location' | 'event' | 'era'> = {
  character: 'character',
  ability: 'jutsu',
  artifact: 'jutsu',
  clan: 'clan',
  organization: 'organization',
  team: 'organization',
  village: 'village',
  location: 'location',
  event: 'event',
  era: 'era',
};

/**
 * Prefix that keeps Boruto image slots apart from Naruto ones in the shared
 * registry. A shared character keeps one identity (`canonical`), but the
 * Boruto universe shows them at a different age, so its pictures are its own:
 * Boruto's Boruto-era portrait lives at characters/bor-boruto-uzumaki/,
 * never replacing the Naruto archive's characters/boruto-uzumaki/.
 */
export const BORUTO_IMAGE_PREFIX = 'bor-';

export function imageKeyOf(e: Pick<BorutoEntry, 'kind' | 'id'>): { kind: (typeof IMAGE_KIND)[BorutoKind]; id: string } {
  return { kind: IMAGE_KIND[e.kind], id: `${BORUTO_IMAGE_PREFIX}${e.id}` };
}

/** The entry an image key belongs to (dashboard and indexer). */
export function entryOfImageKey(kind: string, id: string): BorutoEntry | undefined {
  if (!id.startsWith(BORUTO_IMAGE_PREFIX)) return undefined;
  const e = slotById.get(id.slice(BORUTO_IMAGE_PREFIX.length));
  return e && IMAGE_KIND[e.kind] === kind ? e : undefined;
}
