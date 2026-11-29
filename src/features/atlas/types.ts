import type { EntityRef, Gated, SpoilerGate } from '../../database/types.ts';

/**
 * World Atlas types. Pure — shared by the data layer, the map engine and tests.
 *
 * Coordinate system ("map units"): x grows east, y grows south, both roughly
 * −10…10. Every place, label, path and hit area uses this one system; screen
 * positions are always derived from it through the viewport transform
 * (viewport.ts). The units describe RELATIVE geography — the Naruto world has
 * no survey coordinates.
 */
export interface MapPoint { x: number; y: number }

/**
 * What a place is, for filters, markers and labels. Assigned per place from
 * the canon, never from the record's import kind (the importer files Mount
 * Myōboku as a "village", for instance).
 */
export type AtlasCategory =
  | 'great-nation'
  | 'nation'
  | 'major-village'
  | 'village'
  | 'settlement'
  | 'landmark'
  | 'special'
  | 'historical';

/**
 * How firmly a position is known.
 * - `established`: relative position shown consistently by canon maps (the five great nations and their villages).
 * - `approximate`: inferred from statements in the story ("borders the Land of Fire in the east").
 * - `schematic`: a sub-location drawn near its parent for orientation; the offset is illustrative.
 * - `unknown`: no reliable placement — the place is listed and searchable but not drawn.
 */
export type Precision = 'established' | 'approximate' | 'schematic' | 'unknown';

/** Research state of a place's geography (not of its archive text). */
export type Verification = 'verified' | 'approximate' | 'needs-research' | 'insufficient';

export type Terrain = 'forest' | 'desert' | 'rock' | 'mountain' | 'snow' | 'islands' | 'marsh' | 'volcanic' | 'plains';

/** The era ids of the Living Timeline, in order (see database/historical/eras.ts). */
export const ERA_ORDER = [
  'age-of-the-sage', 'warring-states', 'founding-era', 'first-world-war', 'second-world-war',
  'third-world-war', 'fragile-peace', 'part-one', 'akatsuki-hunt', 'fourth-world-war', 'after-the-war',
] as const;
export type EraId = (typeof ERA_ORDER)[number];

/** A dated change in a place's existence, used by the era layers. */
export interface PlaceChange {
  era: EraId;
  state: 'founded' | 'ruined' | 'abandoned';
  note: string;
}

/**
 * The atlas record of one canonical place. Names, descriptions and spoiler
 * gates live on the archive entry with the same id — this record only adds
 * geography, so nothing is stored twice.
 */
export interface AtlasPlaceSpec {
  /** Canonical archive id (shared with search, timeline, characters…). */
  id: string;
  kind: Extract<EntityRef['kind'], 'village' | 'location'>;
  category: AtlasCategory;
  /** Nation the place belongs to, when canon says so. Never inferred from proximity. */
  nationId?: string;
  /** Containing place for sub-locations (e.g. a Konoha landmark → konoha). */
  parentId?: string;
  /** Absent when precision is `unknown`. */
  at?: MapPoint;
  precision: Precision;
  verification: Verification;
  /** Why the place sits where it does — shown to the reader. */
  placement: string;
  /** Extra search names. Gated so a later name cannot leak. */
  aliases?: Gated<string>[];
  /** Nations only: where the country's name is written (defaults to `at`). */
  labelAt?: MapPoint;
  /** Nations only: rough extent (map units) and dominant terrain. */
  extent?: { radius: number; terrain: Terrain };
  /** Dated changes for the era layers; gated like any other fact. */
  changes?: Gated<PlaceChange>[];
  /** Where the geography comes from. */
  sources: string[];
}

/**
 * A region drawn on the map for a country the manga leaves unnamed (the
 * countries of Amegakure, Kusagakure and Takigakure). It is labelled with its
 * village, is not a canonical record and is never searchable on its own.
 */
export interface Territory {
  id: string;
  seatId: string;
  label: string;
  center: MapPoint;
  /** Where the label is written, clear of the village marker. */
  labelAt: MapPoint;
  radius: number;
  terrain: Terrain;
  note: string;
  /** Hidden until the seat village is revealed. */
  gateOf: string;
}

/** A place as the map shows it to this reader: spoiler-filtered, era-resolved. */
export interface AtlasPlace {
  spec: AtlasPlaceSpec;
  ref: EntityRef;
  name: string;
  nameJp?: string;
  tagline: string;
  category: AtlasCategory;
  /** Present for drawable places only. */
  at?: MapPoint;
  nationId?: string;
  parentId?: string;
  /** Visible aliases. */
  aliases: string[];
  /** In the selected era: present, ruins, or not yet founded. */
  state: 'present' | 'ruins' | 'not-yet';
  stateNote?: string;
  /** Visible events linked to the place (chronological). */
  events: { id: string; name: string; era?: string }[];
  gate?: SpoilerGate;
}
