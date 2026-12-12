import type { ArchiveCategory, ContentCategory, SortKey } from '../content/repository';
import type { BIconName } from '../ui/iconNames';

/** Filters an archive can offer. Each category lists only the ones that mean something for it. */
export type ArchiveFilter = 'era' | 'source' | 'ability' | 'placeKind' | 'region';

export interface CategoryMeta {
  key: ArchiveCategory;
  title: string;
  kanji: string;
  icon: BIconName;
  /** One line for the directory: what you will find in this archive. */
  description: string;
  filters: readonly ArchiveFilter[];
  sorts: readonly { key: SortKey; label: string }[];
  defaultSort: SortKey;
  /** How the archive lays its entries out. */
  layout: 'portraits' | 'technical' | 'roster' | 'places' | 'list';
}

const SIGNIFICANCE = { key: 'importance', label: 'Significance' } as const;
const AZ = { key: 'name', label: 'A–Z' } as const;
const STORY = { key: 'era', label: 'Story order' } as const;

/** The encyclopedia index, in the order the directory presents it. Events are not here: the Chronicle is their home. */
export const CATEGORY_META: Record<ArchiveCategory, CategoryMeta> = {
  characters: {
    key: 'characters', title: 'Characters', kanji: '人物', icon: 'characters',
    description: 'The next generation, their parents and teachers, and the people who stand against them.',
    filters: ['era', 'source'], sorts: [SIGNIFICANCE, AZ, STORY], defaultSort: 'importance', layout: 'portraits',
  },
  clans: {
    key: 'clans', title: 'Clans', kanji: '一族', icon: 'clans',
    description: 'Bloodlines, their inherited powers and the families who carry them.',
    filters: [], sorts: [SIGNIFICANCE, AZ], defaultSort: 'importance', layout: 'roster',
  },
  organizations: {
    key: 'organizations', title: 'Organizations', kanji: '組織', icon: 'organizations',
    description: 'Factions, secret societies and the groups shaping the era.',
    filters: ['era', 'source'], sorts: [SIGNIFICANCE, AZ, STORY], defaultSort: 'importance', layout: 'roster',
  },
  abilities: {
    key: 'abilities', title: 'Abilities', kanji: '能力', icon: 'abilities',
    description: 'Jutsu, dōjutsu, Karma, kekkei genkai and scientific ninja tools.',
    filters: ['ability', 'source'], sorts: [SIGNIFICANCE, AZ, STORY], defaultSort: 'importance', layout: 'technical',
  },
  places: {
    key: 'places', title: 'Villages & Locations', kanji: '地理', icon: 'places',
    description: 'Hidden villages, lands and landmarks — each one placed on the Atlas.',
    filters: ['placeKind', 'region'], sorts: [SIGNIFICANCE, AZ], defaultSort: 'importance', layout: 'places',
  },
  teams: {
    key: 'teams', title: 'Teams', kanji: '班', icon: 'teams',
    description: 'Three-person cells and inherited formations.',
    filters: [], sorts: [SIGNIFICANCE, AZ], defaultSort: 'importance', layout: 'roster',
  },
  artifacts: {
    key: 'artifacts', title: 'Artifacts', kanji: '遺物', icon: 'artifacts',
    description: 'Devices, heirlooms and objects of power.',
    filters: [], sorts: [SIGNIFICANCE, AZ], defaultSort: 'importance', layout: 'list',
  },
};

/** Icons for search groups, events included (they are found by search, browsed in the Chronicle). */
export const GROUP_ICON: Record<ContentCategory, BIconName> = {
  ...(Object.fromEntries(Object.values(CATEGORY_META).map((x) => [x.key, x.icon])) as Record<ArchiveCategory, BIconName>),
  events: 'events',
};
