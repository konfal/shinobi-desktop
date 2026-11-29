import type { Enrichment } from '../enrich.ts';

import { at, now, reveal, title } from './enrichmentKit.ts';

/**
 * Atlas batch — the place records the World Atlas shows that came from the
 * importer with no text (or no reveal point). Same rules as the other
 * batches: our own words, cited chapters, gates that lean late.
 */
export const atlasBatch: Enrichment = {
  characters: {},
  jutsu: {},
  archive: {
    /* Links from the atlas' curated places to imported ones. */
    'land-of-sound': { related: [{ value: { kind: 'village', id: 'otogakure' } }] },
    'land-of-hot-water': { related: [{ value: { kind: 'village', id: 'yugakure' } }] },
    'land-of-whirlpools': { related: [{ value: { kind: 'village', id: 'uzushiogakure' } }] },
    'great-naruto-bridge': { related: [{ value: { kind: 'location', id: 'land-of-waves' } }] },
    'tenchi-bridge': { related: [{ value: { kind: 'village', id: 'kusagakure' } }] },
    'island-turtle': { related: [{ value: { kind: 'village', id: 'kumogakure' } }] },

    'land-of-waves': {
      reveal: reveal(9, title(9, 'Team 7 is hired to escort Tazuna home to the Land of Waves.')),
      tagline: 'An island country kept poor by a ruthless tycoon.',
      overview: [
        now('A small island nation near the Land of Fire. It has no hidden village of its own, so it must hire shinobi from other countries.'),
        at(11, 'When Team 7 arrived, the shipping magnate Gatō had cut it off and reduced its people to poverty; the bridge Tazuna was building to the mainland was its hope of escape.', title(11)),
      ],
      related: [{ value: { kind: 'location', id: 'great-naruto-bridge' }, gate: { manga: 33 }, gateStatus: 'cited' }],
    },
    takigakure: {
      tagline: 'The Village Hidden by Waterfalls.',
      overview: [now('The hidden village of a small country the manga leaves unnamed, between the Lands of Earth and Fire.')],
    },
    kusagakure: {
      tagline: 'The Village Hidden in the Grass.',
      overview: [now('The hidden village of a small, unnamed country on the western border of the Land of Fire. During the Third Shinobi World War its land was a battlefield between Konoha and Iwagakure.')],
      related: [{ value: { kind: 'location', id: 'tenchi-bridge' }, gate: { manga: 282 }, gateStatus: 'inferred' }],
    },
    yugakure: {
      tagline: 'The Village Hidden by Hot Water.',
      overview: [now('The hidden village of the Land of Hot Water, a country known for its hot springs.')],
      related: [{ value: { kind: 'location', id: 'land-of-hot-water' } }],
    },
    'mount-myoboku': {
      tagline: 'The hidden home of the toads.',
      overview: [
        now('The secret realm of the toads, far from any human village and reached only by those the toads invite.'),
        at(409, 'Naruto trained there under the toad elder Fukasaku to master Sage Mode.', title(409)),
      ],
    },
    'ryuchi-cave': {
      tagline: 'The hidden home of the snakes.',
      overview: [now('The secret realm of the snakes. Like the toads\' mountain, it is a place where a summoner can learn sage techniques.')],
    },
    'shikkotsu-forest': {
      tagline: 'The hidden home of the slugs.',
      overview: [now('The secret realm of the slugs, home of Katsuyu.')],
    },
  },
};
