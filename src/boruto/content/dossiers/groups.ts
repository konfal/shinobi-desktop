import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv, topic } from './kit.ts';

/** Organisation dossiers. Research pass of 8 December 2026 (see people.ts for method). */

const VOL = { precision: 'volume' as const };
const PARTIAL = { status: 'partial' as const };

export const groupDossiers: Dossier[] = [
  {
    id: 'kara',
    sections: [
      {
        dimension: 'origin', title: 'Origins',
        text: [
          topic('First contact with Team 7', p('Kara first reaches Team 7 as a name, during the guard mission against the Mujina Bandits (volume 4). Its people appear one by one after that, each of them stronger than the last.')),
          topic('The founder’s purpose', p('Its true founder is Isshiki Ōtsutsuki. Living on through Jigen’s body, he built Kara to find him a vessel able to carry his rebirth, and to keep his plans for this world moving.', at(47))),
        ],
      },
      {
        dimension: 'objectives', title: 'What it wants',
        text: [
          p('Kara wants something from the people who carry a Karma. At first Konoha does not know what.'),
          p('Its members follow their own aims beneath that: Boro’s followers worship the Ōtsutsuki, while Kashin Koji and the scientist Amado are working to kill Jigen.', at(47)),
          p('Its real purpose is Isshiki’s survival — a body to be reborn in, and Kawaki is the one he needs.', at(47)),
          reading('Kara also held the Ten-Tails, the beast born from a Divine Tree’s chakra; the Ōtsutsuki plant Divine Trees to harvest a world’s chakra.', at(55)),
          p('The plan behind it: feed a body made as Ōtsutsuki as possible to the Ten-Tails, so that it grows into a Divine Tree and bears a chakra fruit. Isshiki first meant that body to be Jigen’s; once his own time ran short, Boruto or Kawaki would do. Each Inner had been promised something from the fruit (chapters 39, 45 and 51).', at(55)),
        ],
      },
      {
        dimension: 'structure', title: 'How it is built',
        text: [
          p('An inner circle, the Inners, leads it; the Outers are its agents, many of them sleeper agents placed across the ninja world. Each Inner is responsible for a region and bears a Roman numeral tattooed on the face.'),
          p('Jigen leads the Inners and speaks to them through a shared illusion. Kara’s scientists give it its edge.'),
          p('Its chief scientist is Amado.', G.amado),
          p('Jigen himself is a vessel: the will commanding Kara is Isshiki’s.', G.isshikiReveal),
          p('Amado is the one Inner without a numeral. Kawaki carries one — IX, under his left eye — though he was never an Inner: he was rebuilt with the same modifications, as if meant to be the ninth.', at(47)),
          p('Some members were built with shut-down and activation codes that answer to Amado’s voice.', G.omnipotence),
          p('Every Inner’s body carried the DNA of Shibai Ōtsutsuki, grafted in by Amado in the hope of passing on his powers.', tbv(13)),
        ],
      },
      {
        dimension: 'membership', title: 'Its people',
        parts: [
          {
            heading: 'Inners',
            text: [
              p('Jigen, its leader, and Kashin Koji, a masked sage-technique user.'),
              p('Delta, rebuilt with weapons in her body.', G.delta),
              p('Boro, who leads a cult that reveres the Ōtsutsuki.', at(43)),
              p('Amado, its chief scientist.', G.amado),
              p('Code, Isshiki’s most devoted follower.', G.code),
              p('An aged Inner on a peg leg, who joins the meetings by projection and is killed by Kashin Koji soon after. The manga never names him; a V Jump profile calls him Victor (chapter 16 onward).'),
              from('anime-only', 'In the anime he has a partner, Deepa, who hardens his skin with carbon. The two grow an artificial tree of their own in the Land of Valleys, against Kara’s wishes (Kara Actuation arc).', { anime: 187 }),
              from('anime-only', 'The anime adds a former Inner, Ōga, who fled after trying to study Jigen’s heart (episodes 276–281).', { anime: 281 }),
            ],
          },
          {
            heading: 'Outers',
            text: [
              p('Ao, a war veteran rebuilt with Kara’s technology, who ambushes Team 7 (chapters 17–22).'),
              p('Garō, sent to bring Kawaki back, who is killed by him (chapter 24).', G.kawaki),
              p('Bug, an old man in Boro’s cult who guards the base where Boro hid two cyborgs instead of destroying them (chapter 56 onward).', G.eida),
            ],
          },
          {
            heading: 'Its vessel and its creations',
            gate: G.kawaki,
            text: [
              p('Kawaki was raised by Kara as a vessel and branded with Isshiki’s Karma.'),
              p('He was one of fifteen boys Jigen bought or took to receive the Karma. Kawaki alone took it; Code survived with only a White Karma, and the other thirteen died.', at(59)),
              p('Eida and her brother Daemon are Amado’s cyborgs; Code recruits them after Isshiki’s death.', G.eida),
            ],
          },
        ],
      },
      {
        dimension: 'resources', title: 'Its resources', gate: at(39),
        text: [
          p('Scientific ninja tools and cybernetic bodies built by its scientists; hidden facilities across the world; and, at one of them, the Ten-Tails, whose chakra Jigen absorbs (chapters 34–35).'),
        ],
      },
      {
        dimension: 'history', title: 'Rise and fall',
        parts: [
          { heading: 'Reaching for Kawaki', gate: at(35), text: [p('Kara tries again and again to take Kawaki back: Garō, then Kashin Koji and Delta inside the village (chapters 24–34).')] },
          { heading: 'Jigen’s assault', gate: at(39), text: [p('Jigen comes to Konoha himself, defeats Naruto and Sasuke, and seals Naruto away (chapters 36–39).')] },
          {
            heading: 'Collapse', gate: at(55),
            text: [
              p('Boro falls in the rescue. Amado defects to Konoha; Kashin Koji kills Jigen; Isshiki returns in an imperfect body and dies fighting Naruto’s Baryon Mode (chapters 43–55).'),
            ],
          },
          {
            heading: 'What was left', gate: at(75),
            text: [p('Code, the last Inner, carries on Isshiki’s work with the Ten-Tails Isshiki left behind (chapters 55–75).')],
          },
          {
            heading: 'Its legacy', gate: G.shinju,
            text: [
              p('Two Blue Vortex is shaped by Kara’s leftovers: Code’s Ten-Tails becomes the Shinju, Amado still pursues his own aims, and Kashin Koji becomes Boruto’s teacher.'),
            ],
          },
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters', gate: at(47),
        text: [p('Kara is the antagonist of Boruto’s first part. Learning that everything it did — the hunt for vessels, the science, the war on Konoha — served one Ōtsutsuki trying not to die is the story’s central revelation.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [12, 15], 'Volume 4 — Kara’s name', VOL),
        ch('manga', 16, 'The Inners meet; the aged Inner later called Victor', PARTIAL),
        ch('manga', 17, '“Ao”', VOL),
        ch('manga', 24, '“Kawaki” — Garō', { gate: G.kawaki }),
        ch('manga', 27, 'Kawaki, the only vessel to take the Karma', { ...PARTIAL, gate: G.kawaki }),
        ch('manga', 56, 'Bug and the hidden base', { ...PARTIAL, gate: G.eida }),
        ch('manga', [32, 35], 'Volume 9 — the Ten-Tails', { ...VOL, gate: at(39) }),
        ch('manga', [44, 47], 'Amado; Isshiki revealed; Jigen killed', { ...VOL, gate: at(47) }),
        ch('manga', [53, 55], 'Isshiki’s end', { ...VOL, gate: G.isshikiEnd }),
        ch('manga', 75, '“The Domain of Gods”', { ...VOL, gate: at(75) }),
        ch('tbv', 13, '“Prescience” — Shibai’s DNA in every Inner', { ...PARTIAL, gate: tbv(13) }),
      ],
      episodes: [
        { from: 157, to: 187, note: 'Kara Actuation arc — Victor and Deepa', treatment: 'original', status: 'partial', gate: { anime: 187 } },
        { from: 276, to: 281, note: 'Ōga’s labyrinth', treatment: 'original', status: 'partial', gate: { anime: 281 } },
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Kara’s appearances and collapse by chapter and volume', status: 'listed' },
      { source: 'wp-characters', covers: 'Inners, Outers, regions and numerals; Isshiki as founder', status: 'partial' },
      { source: 'narutopedia-api', covers: 'Victor (manga 16, V Jump name), Deepa and Ōga (anime only), Bug (chapter 56), the fifteen children (chapters 27, 55), the Ten-Tails plan (39, 45, 51), Shibai’s DNA (Two Blue Vortex 13), Kawaki’s numeral', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'The anime’s Kara Actuation arc is summarised, not compared scene by scene with the manga.',
        'Each Inner’s region is not recorded; the sources give it unevenly.',
      ],
    },
    research: [
      'Numerals: Delta I, Deepa VII, Ōga VIII and Kawaki IX agree across Wikipedia and Narutopedia; Boro III, Jigen IV, Victor V and Code VI are Wikipedia only (the Narutopedia table did not parse).',
      'Wikipedia says Mamushi took Bug’s likeness; Narutopedia says Mamushi grew from the tree Bug became after a Claw Grime devoured him. The second is in the app (Two Blue Vortex 34).',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'shinju',
    sections: [
      {
        dimension: 'origin', title: 'Born from the Ten-Tails',
        text: [
          p('The Shinju (“Divine Trees”) began as the Ten-Tails that Isshiki left behind and Code bound. Code’s creatures, the Claw Grimes, turned the people they devoured into trees. From those trees the Ten-Tails evolved into beings that think and speak — and no longer answer to Code (chapters 1–8).'),
          p('Each takes the likeness of a person who was turned into a tree. One of the first four resembles Sasuke, whom a Shinju has encased in a tree.'),
          p('Hidari carries Sasuke’s chakra and resembles him.', tbv(12)),
          p('Matsuri was grown in the likeness of Moegi, Konohamaru’s old teammate.', tbv(24)),
        ],
      },
      {
        dimension: 'objectives', title: 'What they want',
        text: [
          p('Each Shinju chooses one person as its prey and goes after them. Jura seeks the Nine-Tails’ jinchūriki.', tbv(12)),
          p('Matsuri’s prey is Konohamaru, and Ryū’s is Gaara.', tbv(24)),
          p('Mamushi’s is Eida.', tbv(33)),
          p('Hidari’s is Sarada.', tbv(39)),
          reading('The choices follow the people the originals were closest to — Sasuke’s daughter, Moegi’s teammate.', tbv(39)),
        ],
      },
      {
        dimension: 'structure', title: 'Leader and members',
        text: [
          p('Jura, the first to take human form, leads them.'),
          p('Hidari travels with him to Konoha.', tbv(12)),
          p('Ryū and Matsuri are named in the Hidden Sand, and Mamushi in the attack on Konoha.', tbv(33)),
          p('They are childlike at first — trusting, curious — and they learn quickly. Hidari in particular wants to understand human thought.', tbv(24)),
        ],
      },
      {
        dimension: 'capabilities', title: 'Their powers',
        text: [
          p('Each inherits techniques from the person it grew from: Hidari attacks with a Chidori.', tbv(39)),
          p('Jura senses chakra from afar and can strike from very long range with Tailed Beast Balls; even Kawaki at full power cannot finish him.', tbv(24)),
          p('Mamushi divides into copies that share his chakra and one mind.', tbv(33)),
          p('When a Shinju is defeated, its remains condense into a Thorn Soul Bulb, which can bring the person held in its tree back — but a bulb decays within minutes, and the people held by that Shinju die with it.', tbv(34)),
        ],
      },
      {
        dimension: 'history', title: 'What they have done',
        parts: [
          { heading: 'Awakening', text: [p('Four beings grown from a Divine Tree meet Boruto where Code has gone; one of them has encased Sasuke in a tree (chapters 4–8).')] },
          { heading: 'Konoha', gate: tbv(12), text: [p('Jura and Hidari come to Konoha looking for Naruto. Jura senses Kurama reborn in Himawari, who fights him in Tailed Beast Mode until Boruto arrives (chapters 9–12).')] },
          { heading: 'The Hidden Sand', gate: tbv(24), text: [p('Ryū and Matsuri attack Gaara. Konohamaru betrays Matsuri’s trust, and Sarada’s Mangekyō opens. Jura breaks Kawaki’s strongest attack (chapters 17–24).')] },
          { heading: 'The swarm', gate: tbv(33), text: [p('Mamushi floods Konoha with copies of himself until Inojin, entering one with the Mind Transfer, freezes them all and they are destroyed (chapters 28–33).')] },
          { heading: 'The hideout', gate: tbv(39), text: [p('Hidari tries to kill Sarada when Code brings her to the hideout and fights Code. A bookseller, Furuta, asks Jura to kill Boruto (chapters 37–39).')] },
        ],
      },
      {
        dimension: 'significance', title: 'Why they matter',
        text: [p('The Shinju are the enemy that defines Two Blue Vortex: a crop of the Ōtsutsuki that has outgrown its farmers, wearing the faces of the people it has taken.')],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(39),
        text: [p('What Jura ultimately wants, and what happened to Ryū after the Hidden Sand, are not settled in the sources read.')],
      },
    ],
    references: {
      chapters: [
        ch('tbv', 4, '“The Awakening”', VOL),
        ch('tbv', [5, 8], 'Volume 2 — sentient trees', VOL),
        ch('tbv', [9, 12], 'Jura, Hidari and Himawari', { ...VOL, gate: tbv(12) }),
        ch('tbv', [17, 21], 'Volume 5 — Ryū and Matsuri; Ōhirume', { ...VOL, gate: tbv(24) }),
        ch('tbv', [22, 24], '“Jura”, “The Strong”', { ...VOL, gate: tbv(24) }),
        ch('tbv', [28, 33], 'The Mamushi swarm', { ...PARTIAL, gate: tbv(33) }),
        ch('tbv', 34, 'The bulb decays within minutes', { ...PARTIAL, gate: tbv(34) }),
        ch('tbv', [37, 39], 'The hideout; Furuta and Jura', { ...PARTIAL, gate: tbv(39) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Two Blue Vortex 1–24 titles and summaries', status: 'listed' },
      { source: 'wp-characters', covers: 'Origin in the juvenile Ten-Tails and the Claw Grimes; each Shinju’s chosen prey', status: 'partial' },
      { source: 'geekiary', covers: 'The Mamushi attack', status: 'partial' },
      { source: 'animeexplained', covers: 'Chapters 32–34 and 37–38', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'Jura’s original (whose likeness he took) is not in the sources read.',
        'Ryū’s fate after the Hidden Sand is unclear.',
      ],
    },
    research: [
      'Wikipedia says Ryū took Shinki’s appearance, but the chapter listing has Shinki defending Gaara in the same fight. Unresolved; not stated in the app.',
      'Wikipedia says Mamushi took the likeness of a Kara Outer called Bug. Single source; not stated in the app.',
      'Each Shinju’s prey is from Wikipedia alone; each one agrees with what the chapter accounts show them doing.',
    ],
  },
];
