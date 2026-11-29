import type { Enrichment } from '../enrich.ts';

import { at, editor, now, read } from './enrichmentKit.ts';

/**
 * Batch 13 — notable characters who never appear in a manga-archive event:
 * family members, the Swordsmen of the Mist, the summons and spirits, and
 * figures from flashbacks.
 *
 * Each entry opens with what is shown at the character's own first appearance
 * (visible from their reveal point). Anything shown later is gated and cited;
 * where the chapter breakdown has no event for it, the citation is an
 * `editor()` note (needs review), placed late rather than early.
 */

export const batch13: Enrichment = {
  characters: {
    /* -------------------- Families -------------------- */
    'hanabi-hyuga': {
      tagline: 'Hinata\'s younger sister.',
      intro: [now('Hinata\'s younger sister, heir-in-waiting of the Hyūga main family, whose talent their father once rated above Hinata\'s.')],
    },
    'yoshino-nara': {
      tagline: 'Shikamaru\'s strict mother.',
      intro: [now('Shikamaru\'s mother, the one person in the Nara household nobody argues with — Shikaku included.')],
    },
    'biwako-sarutobi': {
      tagline: 'The Third Hokage\'s wife.',
      intro: [
        now('The wife of the Third Hokage, Hiruzen Sarutobi.'),
        at(501, 'She acted as midwife at Naruto\'s birth, guarding Kushina\'s seal, and was killed when the masked man broke in.', editor(501, 'Biwako at Kushina\'s delivery; killed by the masked man.')),
      ],
    },
    'ikkaku-umino': {
      tagline: 'Iruka\'s father.',
      intro: [now('Iruka\'s father. He and his wife Kohari died fighting the Nine-Tails on the night it attacked Konoha.')],
    },
    'kohari-umino': {
      tagline: 'Iruka\'s mother.',
      intro: [now('Iruka\'s mother. She and her husband Ikkaku died fighting the Nine-Tails on the night it attacked Konoha.')],
    },
    'kawarama-senju': {
      tagline: 'Hashirama\'s younger brother.',
      intro: [now('One of Hashirama\'s younger brothers, killed in battle as a child in the clan wars.')],
    },
    'teyaki-uchiha': {
      tagline: 'An Uchiha who ran a sweet shop.',
      intro: [now('An elderly Uchiha who, with his wife Uruchi, ran a sweet shop in the clan district and was kind to the young Sasuke.')],
    },
    'uruchi-uchiha': {
      tagline: 'An Uchiha who ran a sweet shop.',
      intro: [now('An elderly Uchiha who, with her husband Teyaki, ran a sweet shop in the clan district and was kind to the young Sasuke.')],
    },
    'yashiro-uchiha': {
      tagline: 'An Uchiha police officer.',
      intro: [now('A senior member of the Uchiha-run Military Police. He confronted Itachi over Shisui\'s death and his absence from the clan\'s meetings.')],
    },
    'inabi-uchiha': {
      tagline: 'An Uchiha police officer.',
      intro: [now('A member of the Uchiha-run Military Police who came with Yashiro and Tekka to question Itachi about Shisui\'s death.')],
    },
    'tekka-uchiha': {
      tagline: 'An Uchiha police officer.',
      intro: [now('A member of the Uchiha-run Military Police who came with Yashiro and Inabi to question Itachi about Shisui\'s death.')],
    },
    'torifu-akimichi': {
      tagline: 'The Second Hokage\'s teammate in his last battle.',
      intro: [now('An Akimichi shinobi in the Second Hokage\'s squad, alongside the young Hiruzen, Danzō, Koharu, Homura and Kagami Uchiha.')],
    },
    'sasori-s-father': {
      tagline: 'Sasori\'s father.',
      intro: [
        now('The father of Sasori of the Red Sand, killed in battle when Sasori was a child.'),
        at(271, 'Sasori later made puppets of his parents, and turned them on Chiyo and Sakura.', editor(271, 'The Mother and Father puppets.')),
      ],
    },
    'sasori-s-mother': {
      tagline: 'Sasori\'s mother.',
      intro: [
        now('The mother of Sasori of the Red Sand, killed in battle when Sasori was a child.'),
        at(271, 'Sasori later made puppets of his parents, and turned them on Chiyo and Sakura.', editor(271, 'The Mother and Father puppets.')),
      ],
    },
    'monzaemon-chikamatsu': {
      tagline: 'The father of puppetry in Sunagakure.',
      intro: [now('The puppeteer who founded Sunagakure\'s art of puppet techniques. Chiyo fights with his collection of ten puppets.')],
    },

    /* -------------------- The Seven Swordsmen of the Mist -------------------- */
    'mangetsu-hozuki': {
      tagline: 'Suigetsu\'s brother, a prodigy among the Swordsmen.',
      intro: [now('Suigetsu\'s elder brother and a member of the Seven Swordsmen of the Mist, said to have mastered every one of their blades. Kabuto reanimated him for the war.')],
    },
    'jinin-akebino': {
      tagline: 'A Swordsman of the Mist, with the hammer Kabutowari.',
      intro: [now('One of the Seven Swordsmen of the Mist, wielder of Kabutowari, an axe and hammer joined by a chain. Kabuto reanimated him for the war.')],
    },
    'jinpachi-munashi': {
      tagline: 'A Swordsman of the Mist, with the explosive Shibuki.',
      intro: [now('One of the Seven Swordsmen of the Mist, wielder of Shibuki, a blade lined with explosive tags. Kabuto reanimated him for the war.')],
    },
    'kushimaru-kuriarare': {
      tagline: 'A Swordsman of the Mist, with the needle Nuibari.',
      intro: [now('One of the Seven Swordsmen of the Mist, wielder of Nuibari, a long needle trailing wire that stitches its victims together. Kabuto reanimated him for the war.')],
    },
    'ameyuri-ringo': {
      tagline: 'A Swordsman of the Mist, with the twin Kiba blades.',
      intro: [now('One of the Seven Swordsmen of the Mist, wielder of the twin lightning blades Kiba. Kabuto reanimated her for the war.')],
    },
    'juzo-biwa': {
      tagline: 'The Swordsman who carried Kubikiribōchō before Zabuza.',
      intro: [now('One of the Seven Swordsmen of the Mist and the wielder of Kubikiribōchō, the great cleaver Zabuza later carried.')],
    },

    /* -------------------- Konoha -------------------- */
    'udon-ise': {
      tagline: 'One of Konohamaru\'s friends.',
      intro: [now('One of Konohamaru\'s two best friends, a quiet boy with glasses and a perpetually runny nose.')],
    },
    'moegi-kazamatsuri': {
      tagline: 'One of Konohamaru\'s friends.',
      intro: [now('One of Konohamaru\'s two best friends, a cheerful girl who looks up to Naruto as much as he does.')],
    },
    shiho: {
      tagline: 'A code-breaker of Konoha.',
      intro: [now('A young specialist on Konoha\'s cryptanalysis team who helped Shikamaru decode Jiraiya\'s last message — and took a liking to him.')],
    },
    kuromaru: {
      tagline: 'Tsume Inuzuka\'s ninja dog.',
      intro: [now('Tsume Inuzuka\'s partner: a big black ninja dog with one eye.')],
    },
    'three-haimaru-brothers': {
      tagline: 'Hana Inuzuka\'s three ninja dogs.',
      intro: [now('Three grey ninja dogs, brothers, who fight beside Kiba\'s sister Hana.')],
    },

    /* -------------------- Elsewhere -------------------- */
    matsuri: {
      tagline: 'A Sand kunoichi who looks up to Gaara.',
      intro: [now('A young kunoichi of Sunagakure who admires Gaara.')],
    },
    nekobaa: {
      tagline: 'The old woman of the ninja cats.',
      intro: [now('An old woman who keeps the ninja cats\' hidden weapons shop in an abandoned city, and has long supplied the Uchiha.')],
    },

    /* -------------------- Summons and spirits -------------------- */
    gamamaru: {
      tagline: 'The Great Toad Sage of Mount Myōboku.',
      intro: [now('The ancient Great Toad Sage of Mount Myōboku, who dreams prophecies. He foretold that Jiraiya would find a student who would change the world.')],
    },
    'white-snake-sage': {
      tagline: 'The great white snake of Ryūchi Cave.',
      intro: [now('The great white snake who rules Ryūchi Cave, home of the snakes, and teaches its sage arts.')],
    },
    shinigami: {
      tagline: 'The Death God of the Reaper Death Seal.',
      intro: [
        now('The Death God called by the Reaper Death Seal. It takes the soul of the summoner along with its target, sealing both inside itself forever.'),
        at(125, 'The Third Hokage used it to seal the souls of the reanimated First and Second Hokage, then of Orochimaru\'s arms, at the cost of his own life.', read(122, 'The Dead Demon Consuming Seal.'), read(123, 'Two souls sealed.'), editor(125, 'Orochimaru\'s arms sealed.')),
      ],
    },
    'king-of-hell': {
      tagline: 'The giant head summoned by the Naraka Path.',
      intro: [now('A giant crowned head summoned by Pain\'s Naraka Path. It judges a victim by pulling out their tongue, and swallows and restores the other paths\' broken bodies.')],
    },
  },
  jutsu: {},
  archive: {},
};
