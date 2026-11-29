import type { Gated } from '../../../database/types.ts';
import type { AtlasPlaceSpec, PlaceChange, Territory } from '../types.ts';

/**
 * The geography of every canonical place SHINOBI knows. One record per
 * archive id: the archive keeps names, text and spoiler gates; this keeps
 * position, category, nation, precision and provenance. Pure data.
 *
 * Placement policy (see docs/WORLD_ATLAS.md):
 * - The five great nations and their villages keep the relative layout shown
 *   by canon maps (Earth north-west, Lightning north-east, Water east across
 *   the sea, Wind south-west, Fire in the centre). The coordinates are the
 *   ones the previous world map used, preserved unchanged.
 * - Smaller countries are placed from what the story and reference works say
 *   about their borders, and are marked `approximate`.
 * - Places with no reliable position are `unknown`: listed and searchable,
 *   never drawn at an invented spot.
 */

const NARUTOPEDIA_MAP = 'Narutopedia — Geography (world map)';
const PREVIOUS_MAP = 'SHINOBI world map v1 (coordinates preserved)';

const alias = (...names: string[]): Gated<string>[] => names.map((value) => ({ value }));
const later = (manga: number, ...names: string[]): Gated<string>[] => names.map((value) => ({ value, gate: { manga }, gateStatus: 'cited' as const }));
const change = (manga: number, value: PlaceChange): Gated<PlaceChange> => ({ value, gate: { manga }, gateStatus: 'cited' });

export const PLACES: AtlasPlaceSpec[] = [
  /* The five great nations ------------------------------------------------ */
  {
    id: 'land-of-fire', kind: 'location', category: 'great-nation',
    at: { x: 0.5, y: 1.4 }, labelAt: { x: 0.0, y: 2.75 }, extent: { radius: 3.3, terrain: 'forest' },
    precision: 'established', verification: 'verified',
    placement: 'Centre of the continent, with coasts to the south and east — as on canon maps.',
    aliases: alias('Fire Country', 'Hi no Kuni'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'land-of-wind', kind: 'location', category: 'great-nation',
    at: { x: -5.2, y: 3.4 }, labelAt: { x: -6.2, y: 5.3 }, extent: { radius: 3.0, terrain: 'desert' },
    precision: 'established', verification: 'verified',
    placement: 'South-west of the Land of Fire, beyond the Land of Rivers.',
    aliases: alias('Wind Country', 'Kaze no Kuni'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'land-of-earth', kind: 'location', category: 'great-nation',
    at: { x: -4.8, y: -3.6 }, labelAt: { x: -6.4, y: -4.5 }, extent: { radius: 3.0, terrain: 'rock' },
    precision: 'established', verification: 'verified',
    placement: 'North-west of the Land of Fire, behind a border of rocky mountain ranges.',
    aliases: alias('Earth Country', 'Tsuchi no Kuni'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'land-of-lightning', kind: 'location', category: 'great-nation',
    at: { x: 4.8, y: -4.6 }, labelAt: { x: 6.4, y: -6.4 }, extent: { radius: 2.8, terrain: 'mountain' },
    precision: 'established', verification: 'verified',
    placement: 'A mountainous peninsula north-east of the Land of Fire.',
    aliases: alias('Lightning Country', 'Kaminari no Kuni'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'land-of-water', kind: 'location', category: 'great-nation',
    at: { x: 7.4, y: 2.4 }, labelAt: { x: 7.7, y: 3.4 }, extent: { radius: 2.4, terrain: 'islands' },
    precision: 'established', verification: 'verified',
    placement: 'An archipelago across the sea, east of the Land of Fire.',
    aliases: alias('Water Country', 'Land of Mist', 'Mizu no Kuni'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },

  /* Other nations ------------------------------------------------------- */
  {
    id: 'land-of-iron', kind: 'location', category: 'nation',
    at: { x: 0.2, y: -5.6 }, labelAt: { x: 0.25, y: -4.5 }, extent: { radius: 1.7, terrain: 'snow' },
    precision: 'approximate', verification: 'approximate',
    placement: 'Snowy mountains in the north, between the Lands of Earth and Lightning. Canon says it lies among three mountains; its exact place on the continent is not drawn consistently.',
    aliases: alias('Iron Country', 'Tetsu no Kuni'),
    sources: ['Narutopedia — Land of Iron', PREVIOUS_MAP],
  },
  {
    id: 'land-of-sound', kind: 'location', category: 'nation',
    at: { x: 1.6, y: -2.8 }, labelAt: { x: 1.35, y: -3.45 }, extent: { radius: 1.15, terrain: 'plains' },
    precision: 'approximate', verification: 'approximate',
    placement: 'North of the Land of Fire; the Valley of the End marks the border between the two.',
    aliases: [...alias('Sound Country', 'Oto no Kuni'), ...later(92, 'Land of Rice Fields', 'Ta no Kuni')],
    sources: ['Narutopedia — Valley of the End (border)', NARUTOPEDIA_MAP],
  },
  {
    id: 'land-of-hot-water', kind: 'location', category: 'nation',
    at: { x: 3.9, y: -1.8 }, labelAt: { x: 4.15, y: -1.2 }, extent: { radius: 0.95, terrain: 'volcanic' },
    precision: 'approximate', verification: 'approximate',
    placement: 'A small country of hot springs north-east of the Land of Fire, as on reference maps.',
    aliases: alias('Hot Water Country', 'Yu no Kuni', 'Land of Hot Springs'),
    sources: [NARUTOPEDIA_MAP],
  },
  {
    id: 'land-of-rivers', kind: 'location', category: 'nation',
    at: { x: -2.7, y: 3.5 }, labelAt: { x: -2.55, y: 4.45 }, extent: { radius: 0.9, terrain: 'plains' },
    precision: 'approximate', verification: 'approximate',
    placement: 'Between the Land of Wind and the Land of Fire.',
    aliases: alias('Rivers Country', 'Kawa no Kuni', 'Land of the River'),
    sources: [NARUTOPEDIA_MAP, 'Narutopedia — Land of Wind (borders)'],
  },
  {
    id: 'land-of-waves', kind: 'location', category: 'nation',
    at: { x: 4.85, y: 4.65 }, labelAt: { x: 4.95, y: 5.3 }, extent: { radius: 0.55, terrain: 'islands' },
    precision: 'approximate', verification: 'approximate',
    placement: 'An island south-east of Konoha, joined to the mainland by the Great Naruto Bridge.',
    aliases: alias('Wave Country', 'Nami no Kuni'),
    sources: ['Narutopedia — Land of Waves'],
  },
  {
    id: 'land-of-whirlpools', kind: 'location', category: 'historical',
    at: { x: 4.75, y: 3.95 }, nationId: 'land-of-whirlpools',
    precision: 'approximate', verification: 'approximate',
    placement: 'A former island country off the Land of Fire. Reference works place it on the island the Land of Waves now occupies; where on the island is not known.',
    aliases: alias('Whirlpool Country', 'Uzu no Kuni', 'Land of Eddies'),
    changes: [change(500, { era: 'part-one', state: 'ruined', note: 'The country no longer exists by the time of the story.' })],
    sources: ['Narutopedia — Land of Waves (former Land of Whirlpools)', NARUTOPEDIA_MAP],
  },

  /* Hidden villages ----------------------------------------------------- */
  {
    id: 'konoha', kind: 'village', category: 'major-village', nationId: 'land-of-fire',
    at: { x: 0.6, y: 1.2 }, precision: 'established', verification: 'verified',
    placement: 'In the forests at the heart of the Land of Fire.',
    aliases: alias('Hidden Leaf', 'Leaf Village', 'Leaf', 'Konoha', 'Village Hidden in the Leaves', 'Konohagakure no Sato'),
    changes: [change(399, { era: 'founding-era', state: 'founded', note: 'Founded by the Senju and Uchiha clans.' })],
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'sunagakure', kind: 'village', category: 'major-village', nationId: 'land-of-wind',
    at: { x: -5.4, y: 3.8 }, precision: 'established', verification: 'verified',
    placement: 'Deep in the desert of the Land of Wind, inside a ring of cliffs.',
    aliases: alias('Hidden Sand', 'Sand Village', 'Sand', 'Suna', 'Village Hidden in the Sand'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'kirigakure', kind: 'village', category: 'major-village', nationId: 'land-of-water',
    at: { x: 7.6, y: 2.0 }, precision: 'established', verification: 'verified',
    placement: 'On the main island of the Land of Water.',
    aliases: alias('Hidden Mist', 'Mist Village', 'Mist', 'Kiri', 'Village Hidden in the Mist'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'iwagakure', kind: 'village', category: 'major-village', nationId: 'land-of-earth',
    at: { x: -4.6, y: -3.3 }, precision: 'established', verification: 'verified',
    placement: 'Among the rock spires of the Land of Earth.',
    aliases: alias('Hidden Stone', 'Stone Village', 'Stone', 'Rock', 'Iwa', 'Village Hidden by Rocks'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'kumogakure', kind: 'village', category: 'major-village', nationId: 'land-of-lightning',
    at: { x: 4.9, y: -4.4 }, precision: 'established', verification: 'verified',
    placement: 'High in the mountains of the Land of Lightning.',
    aliases: alias('Hidden Cloud', 'Cloud Village', 'Cloud', 'Kumo', 'Village Hidden by Clouds'),
    sources: [NARUTOPEDIA_MAP, PREVIOUS_MAP],
  },
  {
    id: 'otogakure', kind: 'village', category: 'village', nationId: 'land-of-sound',
    at: { x: 1.75, y: -2.9 }, precision: 'approximate', verification: 'approximate',
    placement: 'Otogakure was a network of hidden bases rather than one site. The marker stands for the Land of Sound as a whole.',
    aliases: alias('Hidden Sound', 'Sound Village', 'Sound', 'Oto', 'Village Hidden in the Sound'),
    changes: [change(93, { era: 'fragile-peace', state: 'founded', note: 'A recent village, created by Orochimaru as his own base.' })],
    sources: ['Narutopedia — Otogakure', NARUTOPEDIA_MAP],
  },
  {
    id: 'amegakure', kind: 'village', category: 'village',
    at: { x: -3.25, y: 1.0 }, precision: 'approximate', verification: 'approximate',
    placement: 'In a small, unnamed country wedged between the Lands of Fire, Wind and Earth.',
    aliases: alias('Hidden Rain', 'Rain Village', 'Rain', 'Ame', 'Village Hidden by Rain'),
    sources: ['Narutopedia — Amegakure', NARUTOPEDIA_MAP],
  },
  {
    id: 'kusagakure', kind: 'village', category: 'village',
    at: { x: -2.55, y: -0.8 }, precision: 'approximate', verification: 'approximate',
    placement: 'Its unnamed country borders the Land of Fire to the east, the Land of Earth to the north-west, Takigakure to the north and Amegakure to the south.',
    aliases: alias('Hidden Grass', 'Grass Village', 'Grass', 'Kusa', 'Village Hidden in the Grass'),
    sources: ['Narutopedia — Kusagakure (borders)', NARUTOPEDIA_MAP],
  },
  {
    id: 'takigakure', kind: 'village', category: 'village',
    at: { x: -1.9, y: -2.8 }, precision: 'approximate', verification: 'approximate',
    placement: 'In an unnamed country north of Kusagakure, between the Land of Earth and the Land of Fire.',
    aliases: alias('Hidden Waterfall', 'Waterfall Village', 'Taki', 'Village Hidden by Waterfalls'),
    sources: ['Narutopedia — Kusagakure (borders)', NARUTOPEDIA_MAP],
  },
  {
    id: 'yugakure', kind: 'village', category: 'village', nationId: 'land-of-hot-water',
    at: { x: 3.95, y: -1.85 }, precision: 'approximate', verification: 'approximate',
    placement: 'Among the hot springs of the Land of Hot Water.',
    aliases: alias('Hidden Hot Water', 'Hot Springs Village', 'Yu', 'Village Hidden by Hot Water'),
    sources: ['Narutopedia — Yugakure', NARUTOPEDIA_MAP],
  },
  {
    id: 'uzushiogakure', kind: 'village', category: 'village', nationId: 'land-of-whirlpools',
    at: { x: 5.0, y: 3.9 }, precision: 'approximate', verification: 'approximate',
    placement: 'The village of the former Land of Whirlpools; its exact site on the island is not known.',
    aliases: alias('Hidden Whirlpool', 'Whirlpool Village', 'Uzushio', 'Hidden Eddy', 'Village Hidden by Whirling Tides'),
    changes: [change(500, { era: 'part-one', state: 'ruined', note: 'Destroyed in a past war; only ruins remain.' })],
    sources: ['Narutopedia — Uzushiogakure', NARUTOPEDIA_MAP],
  },
  {
    id: 'daidai-village', kind: 'village', category: 'settlement',
    precision: 'unknown', verification: 'insufficient',
    placement: 'No reliable placement is known.',
    sources: ['Imported record (no geography)'],
  },

  /* Landmarks, special and historical places ---------------------------- */
  {
    id: 'valley-of-the-end', kind: 'location', category: 'landmark', nationId: 'land-of-fire',
    at: { x: 1.2, y: -1.5 }, precision: 'approximate', verification: 'approximate',
    placement: 'A gorge and waterfall on the border between the Land of Fire and the Land of Sound.',
    aliases: alias('Valley of End', 'Shūmatsu no Tani'),
    changes: [change(399, { era: 'founding-era', state: 'founded', note: 'Shaped by the battle between Hashirama Senju and Madara Uchiha, then memorialised with their statues.' })],
    sources: ['Narutopedia — Valley of the End', PREVIOUS_MAP],
  },
  {
    id: 'great-naruto-bridge', kind: 'location', category: 'landmark', nationId: 'land-of-waves',
    at: { x: 4.0, y: 4.37 }, precision: 'approximate', verification: 'approximate',
    placement: 'The bridge Tazuna built from the Land of Waves to the mainland; drawn across the strait.',
    aliases: alias('Naruto Bridge', 'Tazuna\'s bridge'),
    sources: ['Chapter 33 — The Hero\'s Bridge!!', 'Narutopedia — Land of Waves'],
  },
  {
    id: 'tenchi-bridge', kind: 'location', category: 'landmark',
    at: { x: -2.2, y: -1.2 }, precision: 'approximate', verification: 'approximate',
    placement: 'A bridge over a deep ravine in Kusagakure\'s country.',
    aliases: alias('Heaven and Earth Bridge'),
    sources: ['Narutopedia — Kusagakure (Tenchi Bridge)', 'Arc index — Tenchi Bridge Reconnaissance Mission (ch. 282–)'],
  },
  {
    id: 'valley-of-clouds-and-lightning', kind: 'location', category: 'landmark', nationId: 'land-of-lightning',
    at: { x: 5.65, y: -5.45 }, precision: 'approximate', verification: 'approximate',
    placement: 'A mountain valley in the Land of Lightning; its exact position is not shown in canon.',
    aliases: alias('Valley of Clouds', 'Unraikyō'),
    sources: ['Chapter 410 — The Battle at the Valley of Clouds and Lightning!!'],
  },
  {
    id: 'island-turtle', kind: 'location', category: 'special', nationId: 'land-of-lightning',
    at: { x: 9.55, y: -3.35 }, precision: 'approximate', verification: 'approximate',
    placement: 'A giant turtle that moves through the sea. Drawn off the coast of the Land of Lightning, where Kumogakure kept it hidden.',
    aliases: alias('Turtle Island', 'Genbu'),
    sources: ['Chapter 492 (manga archive summary)', 'Narutopedia — Land of Lightning'],
  },
  {
    id: 'mount-myoboku', kind: 'village', category: 'special',
    precision: 'unknown', verification: 'insufficient',
    placement: 'The realm of the toads. It is reached by summoning or a long, secret journey; canon never places it on the map.',
    aliases: alias('Myoboku', 'Mount Myoboku', 'Toad mountain', 'Myōbokuzan'),
    sources: ['Narutopedia — Mount Myōboku'],
  },
  {
    id: 'ryuchi-cave', kind: 'village', category: 'special',
    precision: 'unknown', verification: 'insufficient',
    placement: 'The realm of the snakes. Its location is never shown.',
    aliases: alias('Ryuchi Cave', 'Ryūchidō', 'Snake cave'),
    sources: ['Narutopedia — Ryūchi Cave'],
  },
  {
    id: 'shikkotsu-forest', kind: 'village', category: 'special',
    precision: 'unknown', verification: 'insufficient',
    placement: 'The realm of the slugs. Its location is never shown.',
    aliases: alias('Shikkotsu', 'Slug forest'),
    sources: ['Narutopedia — Shikkotsu Forest'],
  },

  /* Inside Konoha: drawn around the village, positions illustrative ------- */
  {
    id: 'hokage-monument', kind: 'location', category: 'landmark', nationId: 'land-of-fire', parentId: 'konoha',
    at: { x: 0.6, y: 1.02 }, precision: 'schematic', verification: 'approximate',
    placement: 'The cliff above Konoha. Shown just north of the village marker; the offset is illustrative.',
    aliases: alias('Hokage Rock', 'Hokage Faces', 'Hokage Mountain'),
    sources: ['SHINOBI Konoha model (3D map v1)'],
  },
  {
    id: 'hokage-building', kind: 'location', category: 'landmark', nationId: 'land-of-fire', parentId: 'konoha',
    at: { x: 0.71, y: 1.15 }, precision: 'schematic', verification: 'approximate',
    placement: 'In the village centre, below the monument. Offset illustrative.',
    aliases: alias('Hokage Residence', 'Hokage Mansion', 'Hokage Tower'),
    sources: ['SHINOBI Konoha model (3D map v1)'],
  },
  {
    id: 'ninja-academy', kind: 'location', category: 'landmark', nationId: 'land-of-fire', parentId: 'konoha',
    at: { x: 0.49, y: 1.13 }, precision: 'schematic', verification: 'approximate',
    placement: 'Beside the Hokage Building in the village centre. Offset illustrative.',
    aliases: alias('Academy', 'Konoha Academy'),
    sources: ['SHINOBI Konoha model (3D map v1)'],
  },
  {
    id: 'konoha-main-gate', kind: 'location', category: 'landmark', nationId: 'land-of-fire', parentId: 'konoha',
    at: { x: 0.6, y: 1.4 }, precision: 'schematic', verification: 'approximate',
    placement: 'On the village wall, at the end of the main road. Offset illustrative.',
    aliases: alias('Village gate', 'Main Gate', 'Konoha gate'),
    sources: ['SHINOBI Konoha model (3D map v1)'],
  },
  {
    id: 'uchiha-district', kind: 'location', category: 'historical', nationId: 'land-of-fire', parentId: 'konoha',
    at: { x: 0.82, y: 1.31 }, precision: 'schematic', verification: 'approximate',
    placement: 'A walled quarter on the edge of the village. Offset illustrative.',
    aliases: alias('Uchiha compound', 'Uchiha clan quarter'),
    changes: [change(146, { era: 'fragile-peace', state: 'abandoned', note: 'Left empty after the downfall of the Uchiha clan.' })],
    sources: ['SHINOBI Konoha model (3D map v1)', PREVIOUS_MAP],
  },
  {
    id: 'forest-of-death', kind: 'location', category: 'special', nationId: 'land-of-fire', parentId: 'konoha',
    at: { x: 0.35, y: 1.34 }, precision: 'schematic', verification: 'approximate',
    placement: 'A fenced training ground beside the village. Offset illustrative.',
    aliases: alias('Training Ground 44', 'Forest of Death'),
    sources: ['Chapter 45 — The Second Exam!!'],
  },
];

/**
 * Regions drawn for countries the manga leaves unnamed. They exist so the map
 * reads as continuous land; their labels say they are unnamed.
 */
export const TERRITORIES: Territory[] = [
  {
    id: 'territory-amegakure', seatId: 'amegakure', label: 'Amegakure\'s country', gateOf: 'amegakure',
    center: { x: -3.25, y: 0.95 }, labelAt: { x: -3.3, y: 0.5 }, radius: 1.1, terrain: 'marsh',
    note: 'The country is unnamed in the manga; its extent here is approximate.',
  },
  {
    id: 'territory-kusagakure', seatId: 'kusagakure', label: 'Kusagakure\'s country', gateOf: 'kusagakure',
    center: { x: -2.55, y: -0.85 }, labelAt: { x: -2.75, y: -0.3 }, radius: 1.0, terrain: 'plains',
    note: 'The country is unnamed in the manga; its borders are described in reference works, not drawn in canon.',
  },
  {
    id: 'territory-takigakure', seatId: 'takigakure', label: 'Takigakure\'s country', gateOf: 'takigakure',
    center: { x: -1.9, y: -2.75 }, labelAt: { x: -1.95, y: -2.25 }, radius: 0.9, terrain: 'forest',
    note: 'The country is unnamed in the manga; its extent here is approximate.',
  },
];

/**
 * Canonical geographic names drawn as terrain labels. Only names the canon
 * gives; unnamed seas, deserts and ranges stay unlabelled.
 */
export const TERRAIN_LABELS: { id: string; label: string; at: { x: number; y: number }; placeId: string; minZoom: number }[] = [
  { id: 'three-wolves', label: 'Three Wolves', at: { x: 0.25, y: -6.75 }, placeId: 'land-of-iron', minZoom: 2.2 },
];

/**
 * Where events happened, for the events whose records name no place. Only
 * places the story itself names for the event; others stay unanchored.
 */
export const EVENT_PLACES: Record<string, string[]> = {
  'kannabi-bridge': ['kusagakure'],
  'jiraiya-and-the-orphans': ['amegakure'],
  'betrayal-of-yahiko': ['amegakure'],
  'revival-of-the-hokage': ['konoha'],
  'hyuga-affair': ['konoha'],
};

export const placeById = new Map(PLACES.map((p) => [p.id, p]));
