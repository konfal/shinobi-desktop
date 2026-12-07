import type { ArchiveEntry, Provenance } from '../types';

import { G } from './gates.ts';

const review: Provenance = { sources: [{ work: 'Naruto manga' }], status: 'needs-review' };

/**
 * Clans, villages, organisations, locations and historical events.
 * Members (clan, village, organisation) are derived from character data —
 * `related` lists only connections that are not membership.
 */
export const archive: ArchiveEntry[] = [
  /* Clans --------------------------------------------------------------- */
  {
    id: 'uchiha', kind: 'clan', name: 'Uchiha Clan', nameJp: 'うちは一族',
    tagline: 'A founding clan of Konoha, bearers of the Sharingan.',
    element: 'sharingan', provenance: review,
    overview: [
      { value: 'One of the clans at the heart of the Hidden Leaf. The Uchiha are known for the Sharingan, a visual prowess that awakens through intense emotion, and for their mastery of fire.' },
      { value: 'Long-standing distrust between the clan and the village leadership ended in tragedy: the clan was almost entirely destroyed in a single night.', gate: G.massacre },
    ],
    facts: [{ value: { label: 'Kekkei genkai', value: 'Sharingan' } }, { value: { label: 'Village', value: 'Konohagakure' } }],
    related: [
      { value: { kind: 'village', id: 'konoha' } },
      { value: { kind: 'jutsu', id: 'sharingan' } },
      { value: { kind: 'location', id: 'uchiha-district' } },
      { value: { kind: 'event', id: 'uchiha-downfall' }, gate: G.massacre },
    ],
  },
  {
    id: 'hyuga', kind: 'clan', name: 'Hyuga Clan', nameJp: '日向一族',
    tagline: 'Konoha\'s noble clan of the Byakugan.',
    element: 'neutral', provenance: review, gate: G.chuninExams,
    overview: [
      { value: 'An old and prestigious clan of Konoha, famed for the Byakugan and for the Gentle Fist style of taijutsu that strikes directly at an opponent\'s chakra network.' },
      { value: 'The clan is divided into a main family and branch families, a hierarchy that weighs heavily on its younger members.', gate: G.hyugaCousins },
    ],
    facts: [{ value: { label: 'Kekkei genkai', value: 'Byakugan' } }, { value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }, { value: { kind: 'jutsu', id: 'byakugan' } }],
  },
  {
    id: 'uzumaki', kind: 'clan', name: 'Uzumaki Clan', nameJp: 'うずまき一族',
    tagline: 'A clan of long life and formidable sealing arts.',
    element: 'neutral', provenance: review, gate: G.uzumakiClan,
    overview: [{ value: 'A clan from the Land of Whirlpools, distantly related to the founders of Konoha, known for remarkable vitality and mastery of sealing techniques.' }],
    facts: [{ value: { label: 'Speciality', value: 'Sealing jutsu' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }],
  },

  /* Villages ------------------------------------------------------------ */
  {
    id: 'konoha', kind: 'village', name: 'Konohagakure', nameJp: '木ノ葉隠れの里',
    tagline: 'The Village Hidden in the Leaves.',
    element: 'fire', provenance: review,
    overview: [{ value: 'The hidden village of the Land of Fire, led by the Hokage. Konoha holds that the "Will of Fire" — devotion to protecting one\'s comrades and home — passes from each generation to the next.' }],
    facts: [{ value: { label: 'Nation', value: 'Land of Fire' } }, { value: { label: 'Leader', value: 'Hokage' } }],
    related: [
      { value: { kind: 'location', id: 'land-of-fire' } },
      { value: { kind: 'clan', id: 'uchiha' } },
      { value: { kind: 'clan', id: 'hyuga' }, gate: G.chuninExams },
      { value: { kind: 'organization', id: 'anbu' } },
      { value: { kind: 'location', id: 'uchiha-district' } },
      { value: { kind: 'event', id: 'nine-tails-attack' } },
    ],
  },
  {
    id: 'sunagakure', kind: 'village', name: 'Sunagakure', nameJp: '砂隠れの里',
    tagline: 'The Village Hidden in the Sand.',
    element: 'earth', provenance: review, gate: G.chuninExams,
    overview: [{ value: 'The hidden village of the Land of Wind, ringed by cliffs that shelter it from the desert. Its leader holds the title of Kazekage.' }],
    facts: [{ value: { label: 'Nation', value: 'Land of Wind' } }, { value: { label: 'Leader', value: 'Kazekage' } }],
    related: [{ value: { kind: 'location', id: 'land-of-wind' } }, { value: { kind: 'event', id: 'chunin-exams' } }],
  },

  /* Organisations ------------------------------------------------------- */
  {
    id: 'team-7', kind: 'organization', name: 'Team 7', nameJp: '第七班',
    tagline: 'Konoha\'s most unlikely squad.',
    element: 'lightning', provenance: review, gate: G.team7,
    overview: [{ value: 'A three-person genin squad led by Kakashi Hatake. Kakashi\'s first test for the team was not about strength but about whether they would work together.' }],
    facts: [{ value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }],
  },
  {
    id: 'sannin', kind: 'organization', name: 'Legendary Sannin', nameJp: '伝説の三忍',
    tagline: 'Three shinobi whose names became legend.',
    element: 'sage', provenance: review, gate: G.jiraiya,
    overview: [{ value: 'Jiraiya, Tsunade and Orochimaru — three Konoha shinobi given the title of Sannin after surviving a battle against a formidable enemy in their youth.' }],
    facts: [{ value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }],
  },
  {
    id: 'akatsuki', kind: 'organization', name: 'Akatsuki', nameJp: '暁',
    tagline: 'Rogue shinobi under a red-clouded cloak.',
    element: 'sharingan', provenance: review, gate: G.akatsuki,
    overview: [{ value: 'A small organisation of S-rank rogue ninja from across the shinobi world, operating in pairs. Its true goals are kept from outsiders.' }],
    facts: [{ value: { label: 'Structure', value: 'Two-person cells' } }],
    related: [],
  },
  {
    id: 'anbu', kind: 'organization', name: 'ANBU', nameJp: '暗部',
    tagline: 'Konoha\'s masked special operations.',
    element: 'neutral', provenance: review,
    overview: [{ value: 'An elite black-ops force answering directly to the Hokage, handling assassinations, guard duty and other covert missions.' }],
    facts: [{ value: { label: 'Reports to', value: 'Hokage' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }],
  },
  {
    // Sequel era (Boruto): gated whole at the final chapter, so it only shows with spoiler protection off.
    id: 'kara', kind: 'organization', name: 'Kara', nameJp: '殻',
    tagline: 'The secret organisation behind the sequel era\'s threats.',
    element: 'neutral', provenance: { sources: [{ work: 'Boruto: Naruto Next Generations' }], status: 'needs-review' },
    gate: { manga: 700 }, gateStatus: 'cited',
    cites: [{ canon: 'boruto', work: 'Boruto: Naruto Next Generations', verification: 'cross-checked', confidence: 'medium', sourceTitle: 'Naruto Fandom wiki', note: 'Kara.' }],
    overview: [{ value: 'A secret organisation of the sequel era, introduced in Boruto: Naruto Next Generations. Kara works in the shadows toward goals tied to the Ōtsutsuki clan and becomes the next generation\'s central threat.' }],
    facts: [{ value: { label: 'Continuity', value: 'Boruto: Naruto Next Generations (sequel)' } }],
    // Links (the Ōtsutsuki, Akatsuki) come from the knowledge layer: curated records may only point at curated ones.
    related: [],
  },

  /* Locations ----------------------------------------------------------- */
  {
    id: 'land-of-fire', kind: 'location', name: 'Land of Fire', nameJp: '火の国',
    tagline: 'Forested heartland of the five great nations.',
    element: 'fire', provenance: review,
    overview: [{ value: 'A large, temperate nation of dense forest and gentle hills, home to Konohagakure. Its central position and resources made it one of the most influential of the five great nations.' }],
    facts: [{ value: { label: 'Hidden village', value: 'Konohagakure' } }, { value: { label: 'Terrain', value: 'Forest · rivers · hills' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }, { value: { kind: 'location', id: 'valley-of-the-end' } }],
  },
  {
    id: 'valley-of-the-end', kind: 'location', name: 'Valley of the End', nameJp: '終末の谷',
    tagline: 'A great waterfall flanked by two carved figures.',
    element: 'water', provenance: review, gate: G.valley,
    overview: [{ value: 'A gorge on the border of the Land of Fire, where colossal statues stand facing one another across the falls — a memorial to a battle that shaped the shinobi world.' }],
    facts: [{ value: { label: 'Region', value: 'Fire country border' } }],
    related: [{ value: { kind: 'location', id: 'land-of-fire' } }],
  },
  {
    id: 'land-of-wind', kind: 'location', name: 'Land of Wind', nameJp: '風の国',
    tagline: 'Desert nation of Sunagakure.',
    element: 'earth', provenance: review,
    overview: [{ value: 'A harsh, arid country of dunes and sandstorms. Its hidden village, Sunagakure, is sheltered within a ring of rock.' }],
    facts: [{ value: { label: 'Terrain', value: 'Desert' } }],
    related: [{ value: { kind: 'village', id: 'sunagakure' }, gate: G.chuninExams }],
  },
  {
    id: 'land-of-iron', kind: 'location', name: 'Land of Iron', nameJp: '鉄の国',
    tagline: 'Snowbound, neutral, guarded by samurai.',
    element: 'wind', provenance: review,
    overview: [{ value: 'A cold mountainous country that keeps no hidden village. It is protected by samurai and stays neutral in conflicts between the shinobi nations.' }],
    facts: [{ value: { label: 'Military', value: 'Samurai' } }],
    related: [],
  },
  {
    id: 'land-of-earth', kind: 'location', name: 'Land of Earth', nameJp: '土の国',
    tagline: 'Rocky highlands in the northwest.',
    element: 'earth', provenance: review,
    overview: [{ value: 'One of the five great nations: a rugged country of rocky ridges and canyons, home to the Village Hidden in the Stones.' }],
    facts: [{ value: { label: 'Terrain', value: 'Rocky highlands' } }],
    related: [],
  },
  {
    id: 'land-of-lightning', kind: 'location', name: 'Land of Lightning', nameJp: '雷の国',
    tagline: 'Storm-wracked peaks in the northeast.',
    element: 'lightning', provenance: review,
    overview: [{ value: 'One of the five great nations: a mountainous peninsula of high peaks and frequent storms, home to the Village Hidden in the Clouds.' }],
    facts: [{ value: { label: 'Terrain', value: 'High mountains' } }],
    related: [],
  },
  {
    id: 'land-of-water', kind: 'location', name: 'Land of Water', nameJp: '水の国',
    tagline: 'A mist-bound island nation in the east.',
    element: 'water', provenance: review,
    overview: [{ value: 'One of the five great nations: a chain of islands often wrapped in fog, home to the Village Hidden in the Mist.' }],
    facts: [{ value: { label: 'Terrain', value: 'Islands · sea' } }],
    related: [],
  },
  {
    id: 'uchiha-district', kind: 'location', name: 'Uchiha District', nameJp: 'うちは一族の居住区',
    tagline: 'The clan\'s quarter on the edge of Konoha.',
    element: 'sharingan', provenance: review,
    overview: [{ value: 'The neighbourhood where the Uchiha lived, set apart from the village centre, with the clan\'s shrine and the Military Police headquarters.' }],
    facts: [{ value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'clan', id: 'uchiha' } }, { value: { kind: 'village', id: 'konoha' } }],
  },

  /* Events and eras live in ../historical (the Living Timeline). */
];
