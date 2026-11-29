import type { ArchiveEntry, Provenance } from '../types';

import { at, editor, now, title } from './enrichmentKit.ts';

/**
 * Places added for the World Atlas: countries, bridges and landmarks the
 * story visits that had no record yet, and the Konoha landmarks the old 3D
 * Konoha scene described. Written for SHINOBI in our own words; geography
 * (position, nation, precision) lives in features/atlas/data/places.ts under
 * the same ids.
 *
 * Links to records that exist only as imports (Otogakure, Yugakure…) are
 * added through enrichment.atlas.ts, so curated content stands alone.
 *
 * Gates follow the enrichment conventions (see enrichment.ts): `title()` when
 * the official chapter title shows the place, `editor()` leaning late when
 * only the arc is known. Landmarks every reader sees from chapter 1
 * (the monument, the Academy) carry no gate.
 */

const atlas = (...urls: string[]): Provenance => ({
  sources: [{ work: 'Naruto manga' }, ...urls.map((url) => ({ work: 'Naruto Fandom wiki (geography reference)', url }))],
  status: 'needs-review',
  confidence: 'medium',
});

export const geography: ArchiveEntry[] = [
  /* Countries ------------------------------------------------------------ */
  {
    id: 'land-of-sound', kind: 'location', name: 'Land of Sound', nameJp: '音の国',
    tagline: 'A small country on the northern border of the Land of Fire.',
    element: 'neutral', provenance: atlas('https://naruto.fandom.com/wiki/Valley_of_the_End'),
    gate: { manga: 92 }, gateStatus: 'inferred',
    overview: [
      now('A small country bordering the Land of Fire to the north. The Valley of the End lies on the border between the two.'),
      at(93, 'It is home to Otogakure, the hidden village Orochimaru founded as his own base.', title(92), editor(93, 'The Oto–Suna plan against Konoha.')),
    ],
    facts: [{ value: { label: 'Hidden village', value: 'Otogakure' } }],
    related: [
      { value: { kind: 'location', id: 'land-of-fire' } },
      { value: { kind: 'location', id: 'valley-of-the-end' }, gate: { manga: 218 } },
    ],
  },
  {
    id: 'land-of-hot-water', kind: 'location', name: 'Land of Hot Water', nameJp: '湯の国',
    tagline: 'A small country of hot springs.',
    element: 'water', provenance: atlas('https://naruto.fandom.com/wiki/Yugakure'),
    gate: { manga: 314 }, gateStatus: 'inferred',
    overview: [now('A small country known for its hot springs, and home of the hidden village Yugakure.')],
    facts: [{ value: { label: 'Hidden village', value: 'Yugakure' } }],
    related: [],
  },
  {
    id: 'land-of-rivers', kind: 'location', name: 'Land of Rivers', nameJp: '川の国',
    tagline: 'A small country between the Lands of Wind and Fire.',
    element: 'water', provenance: atlas('https://naruto.fandom.com/wiki/Geography'),
    gate: { manga: 266 }, gateStatus: 'inferred', cites: [editor(266, 'Named during the Kazekage Rescue Mission; shown late on purpose.')],
    overview: [now('A small country lying between the Land of Wind and the Land of Fire.')],
    facts: [],
    related: [{ value: { kind: 'location', id: 'land-of-wind' } }, { value: { kind: 'location', id: 'land-of-fire' } }],
  },
  {
    id: 'land-of-whirlpools', kind: 'location', name: 'Land of Whirlpools', nameJp: '渦の国',
    tagline: 'A vanished island country, homeland of the Uzumaki clan.',
    element: 'water', provenance: atlas('https://naruto.fandom.com/wiki/Uzushiogakure'),
    gate: { manga: 500 }, gateStatus: 'cited', cites: [title(500, 'Kushina tells Naruto she came to Konoha from the Land of Whirlpools.')],
    overview: [now('A former island country, homeland of the Uzumaki clan and their village, Uzushiogakure. Kushina Uzumaki left it for Konoha as a child; the country no longer exists.')],
    facts: [{ value: { label: 'Status', value: 'No longer exists' } }],
    related: [{ value: { kind: 'clan', id: 'uzumaki' } }],
  },

  /* Bridges, valleys and other landmarks --------------------------------- */
  {
    id: 'great-naruto-bridge', kind: 'location', name: 'Great Naruto Bridge', nameJp: 'なると大橋',
    tagline: 'The bridge that freed the Land of Waves.',
    element: 'water', provenance: atlas('https://naruto.fandom.com/wiki/Land_of_Waves'),
    gate: { manga: 33 }, gateStatus: 'cited', cites: [title(33)],
    overview: [now('The bridge Tazuna built to link the Land of Waves to the mainland, in defiance of Gatō. Once it was finished the islanders named it after Naruto.')],
    facts: [{ value: { label: 'Builder', value: 'Tazuna' } }],
    related: [],
  },
  {
    id: 'tenchi-bridge', kind: 'location', name: 'Tenchi Bridge', nameJp: '天地橋',
    tagline: 'A bridge over a deep ravine, chosen for a spy\'s meeting.',
    element: 'earth', provenance: atlas('https://naruto.fandom.com/wiki/Kusagakure'),
    gate: { manga: 282 }, gateStatus: 'inferred', cites: [editor(282, 'First chapter of the Tenchi Bridge Reconnaissance Mission arc.')],
    overview: [now('A bridge spanning a deep ravine in Kusagakure\'s country, where one of Sasori\'s spies was due to meet him.')],
    facts: [],
    related: [],
  },
  {
    id: 'valley-of-clouds-and-lightning', kind: 'location', name: 'Valley of Clouds and Lightning', nameJp: '雲雷峡',
    tagline: 'A mountain valley in the Land of Lightning.',
    element: 'lightning', provenance: atlas('https://naruto.fandom.com/wiki/Land_of_Lightning'),
    gate: { manga: 410 }, gateStatus: 'cited', cites: [title(410)],
    overview: [now('A mountain valley in the Land of Lightning, where Sasuke\'s team confronted Killer B.')],
    facts: [],
    related: [{ value: { kind: 'location', id: 'land-of-lightning' } }],
  },
  {
    id: 'island-turtle', kind: 'location', name: 'Island Turtle', nameJp: '島亀',
    tagline: 'A turtle so vast it carries an island on its back.',
    element: 'water', provenance: atlas('https://naruto.fandom.com/wiki/Land_of_Lightning'),
    gate: { manga: 492 }, gateStatus: 'cited', cites: [editor(492, 'Naruto arrives on the island (manga archive summary).')],
    overview: [now('A gigantic turtle carrying a whole island, which moves through the sea. Before the Fourth Shinobi World War, Kumogakure used it as a hidden refuge where jinchūriki could train out of the enemy\'s reach.')],
    facts: [],
    related: [],
  },

  /* Konoha landmarks ------------------------------------------------------ */
  {
    id: 'hokage-monument', kind: 'location', name: 'Hokage Monument', nameJp: '火影岩',
    tagline: 'The faces of the Hokage, carved into the cliff above Konoha.',
    element: 'fire', provenance: atlas('https://naruto.fandom.com/wiki/Konohagakure'),
    overview: [now('The cliff overlooking Konoha, into which the face of each Hokage is carved. It watches over the whole village.')],
    facts: [{ value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }],
  },
  {
    id: 'hokage-building', kind: 'location', name: 'Hokage Building', nameJp: '火影邸',
    tagline: 'The seat of the village leader.',
    element: 'fire', provenance: atlas('https://naruto.fandom.com/wiki/Konohagakure'),
    overview: [now('The building in the centre of Konoha from which the Hokage runs the village and hands out missions.')],
    facts: [{ value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }],
  },
  {
    id: 'ninja-academy', kind: 'location', name: 'Ninja Academy', nameJp: '忍者学校',
    tagline: 'Where Konoha\'s children train to become shinobi.',
    element: 'fire', provenance: atlas('https://naruto.fandom.com/wiki/Konohagakure'),
    overview: [now('The school where Konoha\'s children learn the basics of the shinobi arts. Those who pass its graduation exam become genin.')],
    facts: [{ value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }],
  },
  {
    id: 'konoha-main-gate', kind: 'location', name: 'Konoha Main Gate',
    tagline: 'The great gate in the village wall.',
    element: 'fire', provenance: atlas('https://naruto.fandom.com/wiki/Konohagakure'),
    overview: [now('The great gate in Konoha\'s outer wall, where teams leave on missions and visitors are checked in.')],
    facts: [{ value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }],
  },
  {
    id: 'forest-of-death', kind: 'location', name: 'Forest of Death', nameJp: '死の森',
    tagline: 'Training Ground 44, site of the second Chūnin Exam.',
    element: 'sage', provenance: atlas('https://naruto.fandom.com/wiki/Konohagakure'),
    gate: { manga: 45 }, gateStatus: 'cited', cites: [title(45)],
    overview: [now('Training Ground 44: a fenced forest of giant trees and dangerous animals where the second exam of the Chūnin Exams was held.')],
    facts: [{ value: { label: 'Village', value: 'Konohagakure' } }],
    related: [{ value: { kind: 'village', id: 'konoha' } }, { value: { kind: 'event', id: 'chunin-exams' } }],
  },
];

