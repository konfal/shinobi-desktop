import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv } from './kit.ts';

/**
 * Groups and places of the Boruto era. Research pass 11 (8 December 2026):
 * Narutopedia through its API (Konohagakure, Team 7 (Konohamaru), Team 10
 * (Moegi), Ino–Shika–Chō and its formations, the Uchiha, Uzumaki and Hyūga
 * clans, Sunagakure, Hokage Rock, the Mujina Bandits, Shojoji and the
 * Ōtsutsuki Cult), read against the character dossiers already written.
 *
 * The clans and the villages are shared with the Naruto archive. Their
 * dossiers give the earlier history only as background, in a few lines, and
 * spend the rest on what changes in this era.
 */

const VOL = { precision: 'volume' as const };
const PARTIAL = { status: 'partial' as const };

/** References to the original manga, which the chapter references cannot hold (they are Boruto-only). */
const naruto = (note: string) => ({ work: 'Naruto (original manga)', note });

export const placeAndGroupDossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'konoha',
    sections: [
      {
        dimension: 'history', title: 'The village through this era',
        parts: [
          {
            heading: 'A hidden village no longer hidden',
            text: [
              p('Konoha was founded when the Senju and the Uchiha made peace and settled together in the Land of Fire, and its model ended the Warring States Period. It has since rebuilt itself after an invasion, Pain’s attack and a world war.'),
              p('In the years after the Fourth Shinobi World War it grows past its walls onto the plateau above the Hokage Rock, where towers now stand. A railway, the Thunder Rail, runs through it, and it is treated as a city rather than a village. Most of the people who live there today are not shinobi.'),
            ],
          },
          {
            heading: 'The Chūnin Exams', gate: G.momoshiki,
            text: [
              p('Konoha hosts the first Chūnin Exams run jointly by all five great nations. Momoshiki and Kinshiki Ōtsutsuki destroy the arena of the finals and carry the Seventh Hokage away (chapters 5–10).'),
            ],
          },
          {
            heading: 'Kara inside the walls', gate: at(39),
            text: [
              p('Once Kawaki lives in the Hokage’s house, Kara keeps coming for him inside the village: Kashin Koji and Delta first, then Jigen himself, who defeats Naruto and Sasuke and seals the Hokage away (chapters 24–39).'),
            ],
          },
          {
            heading: 'Isshiki in the village', gate: G.isshikiEnd,
            text: [
              p('Isshiki comes for Kawaki in an imperfect body. Shikamaru commands the village’s forces from a shelter where Kawaki is hidden. Few people in Konoha die (chapters 48–55).'),
            ],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [
              p('Kawaki seals Naruto and Hinata away, and Eida’s Omnipotence rewrites what the village remembers: Kawaki is now the Hokage’s son, and Boruto the one who attacked him. Konoha orders Boruto’s execution, and he leaves with Sasuke. Only Sarada and Sumire remember the truth (chapters 76–80).'),
            ],
          },
          {
            heading: 'Under the Eighth', gate: G.tbvStart,
            text: [
              p('Three years on, Shikamaru governs as the Eighth Hokage. Code’s creatures attack the village and Boruto, still a fugitive on paper, comes back in time to drive Code off (chapters 1–4).'),
              p('Jura and Hidari come to Konoha looking for the Nine-Tails. Himawari, who now carries it, fights Jura until Boruto arrives (chapters 9–12).', tbv(12)),
              p('Mamushi floods the village with copies of himself. The plan that stops him runs through Inojin’s mind link, and Boruto moves from sector to sector to absorb their fire (chapters 28–33).', tbv(33)),
              p('Meanwhile the elders and the Fire Daimyō’s advisor Kobu put Shikamaru’s own conduct on trial, with evidence that he let Boruto go (chapters 26–38).', tbv(38)),
            ],
          },
          {
            heading: 'The ruined village',
            text: [
              p('The series opens on a Konoha in ruins, the Hokage Rock broken behind it. When that happens is not yet shown (chapter 1).'),
            ],
          },
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [
          reading('Boruto’s Konoha is what Naruto’s generation fought for: a safe, ordinary city. The series keeps asking what shinobi are for once a village no longer needs to hide.'),
          reading('By Two Blue Vortex the city is also a place that believes a lie about its own Hokage’s son, which makes home the hardest place for Boruto to return to.', G.tbvStart),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 1, 'The ruined village'),
        ch('manga', [5, 10], 'The Ōtsutsuki attack the exams', { ...VOL, gate: G.momoshiki }),
        ch('manga', [24, 39], 'Kara inside the village', { ...VOL, gate: at(39) }),
        ch('manga', [48, 55], 'Isshiki’s attack', { ...VOL, gate: G.isshikiEnd }),
        ch('manga', [76, 80], 'Omnipotence', { ...VOL, gate: G.omnipotence }),
        ch('tbv', [1, 4], 'Boruto’s return', { gate: G.tbvStart }),
        ch('tbv', [9, 12], 'Jura and Hidari in Konoha', { ...VOL, gate: tbv(12) }),
        ch('tbv', [28, 33], 'The Mamushi swarm', { ...PARTIAL, gate: tbv(33) }),
        ch('tbv', [26, 38], 'Shikamaru on trial', { ...PARTIAL, gate: tbv(38) }),
      ],
      other: [
        naruto('Chapter 625 — the founding'),
        naruto('Chapter 700 and its epilogue chapters — the city above the Hokage Rock, the Thunder Rail'),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Founding, the post-war city, the Thunder Rail, the opening ruin (chapter 1)', status: 'partial' },
      { source: 'wp-chapters', covers: 'Each attack on the village, by chapter and volume', status: 'listed' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'Narutopedia’s article has almost no footnotes to the Boruto manga; the era’s events rest on the character dossiers and the chapter listing.',
        'The anime’s many Konoha settings (anime-only buildings and districts) are not covered.',
      ],
    },
    research: [
      'Narutopedia’s claim that most residents are no longer shinobi is footnoted to the Naruto Shinden novel, not the manga; kept as background.',
      'Narutopedia dates the ruin of the village to three years after Isshiki’s attack. That is an inference from the flash-forward and is not stated in the app.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'team-7',
    sections: [
      {
        dimension: 'history', title: 'Its missions',
        parts: [
          {
            heading: 'The new Team 7',
            text: [
              p('Konohamaru Sarutobi, once Naruto’s student, takes three genin: the Hokage’s son, Sasuke’s daughter and Orochimaru’s child. The squad carries the number of their parents’ old team.'),
            ],
          },
          {
            heading: 'The Chūnin Exams', gate: at(7, 66),
            text: [
              p('Sarada and Mitsuki each win their first match in the finals. Boruto wins his by secretly using a scientific ninja tool, and Naruto disqualifies him himself (volume 2).'),
              p('The Ōtsutsuki attack ends the tournament before the semi-finals.', G.momoshiki),
            ],
          },
          {
            heading: 'The Mujina Bandits', gate: G.mujina,
            text: [
              p('The team catches three Mujina Bandits breaking into Konoha’s bank (chapter 11). Konohamaru then judges them ready for their first B-rank mission — but Boruto misses the departure to rescue Tento Madoka from the same gang, and Sarada and Mitsuki go with him. The mission is abandoned (chapters 12–15).'),
            ],
          },
          {
            heading: 'The ambush', gate: G.kara,
            text: [
              p('Escorting Katasuke on a delivery, the team is diverted when Konohamaru disappears while investigating a crashed aircraft. The genin find him, Ao ambushes them, and the fight costs a comrade his life (chapters 17–22).'),
            ],
          },
          {
            heading: 'Four of them', gate: at(43, 220),
            text: [
              p('With Naruto taken, Boruto, Sarada, Mitsuki and Kawaki go into Kara’s hidden dimension together and fight Boro (chapters 40–43). Afterwards Kawaki is treated as a member of the team.'),
            ],
          },
          {
            heading: 'Broken', gate: G.omnipotence,
            text: [
              p('Omnipotence splits the squad: Mitsuki, believing Boruto betrayed the Seventh, turns on him, while Sarada is one of the few who remember the truth. Boruto leaves the village (chapters 76–80).'),
            ],
          },
          {
            heading: 'Three years later', gate: G.tbvStart,
            text: [
              p('Konohamaru, Sarada and Mitsuki still work together. Mitsuki now follows Kawaki; Sarada argues Boruto’s side to the Eighth Hokage.'),
              p('Sent to the Land of Wind against Ryū and Matsuri, the team feigns friendship to split the two Shinju — Matsuri with Konohamaru, Ryū with the genin. Ryū sees through it and strikes down Yodo, and Sarada’s Mangekyō opens and destroys him (chapters 17–24).', tbv(24)),
              p('Sarada volunteers to be carried off by Code so that Boruto can follow her to the Shinju’s hideout; together they strike Code down (chapters 36–39).', tbv(39)),
            ],
          },
        ],
      },
      {
        dimension: 'relationships', title: 'Within the team and around it',
        text: [
          p('Konohamaru learned the Rasengan from Naruto and teaches the team as Naruto’s heir in all but name. Sarada wants to be Hokage; Boruto wants to support the Hokage from the shadows, as Sasuke does.'),
          p('Mitsuki calls Boruto the sun to his moon and follows him for that reason.'),
          p('After Omnipotence the bond runs through Sarada: she alone keeps faith with Boruto, while Mitsuki wonders whether Kawaki is his sun now.', tbv(6)),
          p('Their peers are Team 10 — the new Ino–Shika–Chō — and, from the Hidden Sand, Team Shinki.', at(7, 66)),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('The squad repeats Naruto’s Team 7 on purpose — a hothead, an Uchiha, and an outsider with a dangerous parent — and the story keeps testing whether the bond can survive what broke the first one.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [3, 7], 'Volume 2 — the exams', { ...VOL, gate: at(7, 66) }),
        ch('manga', 11, 'The bank robbers', { gate: G.mujina }),
        ch('manga', [12, 15], 'Volume 4 — Tento and the Mujina Bandits', { ...VOL, gate: G.mujina }),
        ch('manga', [17, 22], 'Ao’s ambush', { ...VOL, gate: G.kara }),
        ch('manga', [40, 43], 'Into Kara’s dimension', { ...VOL, gate: at(43, 220) }),
        ch('manga', [76, 80], 'Omnipotence', { ...VOL, gate: G.omnipotence }),
        ch('tbv', [17, 24], 'The Land of Wind', { ...VOL, gate: tbv(24) }),
        ch('tbv', [36, 39], 'Sarada as bait', { ...PARTIAL, gate: tbv(39) }),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Team 7 (Konohamaru): the missions, Kawaki as a member, the Land of Wind feint', status: 'partial' },
      { source: 'wp-chapters', covers: 'The team’s arcs by chapter and volume', status: 'listed' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'The anime’s many original missions are not listed.',
        'When Kawaki formally joins the team is not pinned to a chapter.',
      ],
    },
    research: [
      'Narutopedia says the team was first numbered Team 3 and asked to become Team 7. No footnote; left out.',
      'A Story Guide (databook) has Sarada acting as leader against Boro; not used.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'ino-shika-cho',
    sections: [
      {
        dimension: 'membership', title: 'The seventeenth generation',
        text: [
          p('Inojin Yamanaka, Shikadai Nara and Chōchō Akimichi are the seventeenth pairing of the three clans. Their parents — Ino, Shikamaru and Chōji — were the sixteenth.'),
          p('In this era the three form Team 10 under Moegi Kazamatsuri, Konohamaru’s old teammate.'),
        ],
      },
      {
        dimension: 'history', title: 'What they have done',
        parts: [
          {
            heading: 'The Chūnin Exams', gate: at(7, 66),
            text: [
              p('All three reach the finals. Shikadai beats Yodo, then Boruto after Boruto is disqualified; Inojin loses to Araya, and Chōchō to Shinki.'),
            ],
          },
          {
            heading: 'The Mamushi swarm', gate: tbv(33),
            text: [
              p('Inojin becomes the centre of Konoha’s defence. Shikamaru coordinates the hidden team through his mind link, and Inojin, entering one of Mamushi’s copies with the Mind Transfer, freezes them all so they can be destroyed together (chapters 28–33).'),
            ],
          },
        ],
      },
      {
        dimension: 'relationships', title: 'Around them',
        text: [
          p('Shikadai is Boruto’s friend and the son of the Hokage’s advisor; their fathers are as close as they are.'),
          p('Moegi, their leader, was later taken by a Divine Tree, and the Shinju Matsuri was grown in her likeness.', tbv(24)),
        ],
      },
      {
        dimension: 'significance', title: 'What the name means',
        text: [
          p('Ino–Shika–Chō is the boar, the deer and the butterfly, a winning hand in the card game hanafuda. Their formations combine the clans’ techniques: Yamanaka mind control, Nara shadows and Akimichi growth.'),
          reading('The formation is inherited like a family trade, which makes it the clearest picture of continuity between the generations in the series.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [3, 7], 'Volume 2 — the exam finals', { ...VOL, gate: at(7, 66) }),
        ch('tbv', [28, 33], 'Inojin against the swarm', { ...PARTIAL, gate: tbv(33) }),
      ],
      episodes: [
        { from: 53, to: 66, note: 'The Chūnin Exams arc — Shikadai’s promotion', treatment: 'expanded', status: 'partial', gate: { anime: 66 } },
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Team 10 (Moegi), the generations of Ino–Shika–Chō, the formations', status: 'partial' },
      { source: 'wp-chapters', covers: 'The exams and the Mamushi swarm by chapter', status: 'partial' },
    ],
    review: {
      completeness: 'partial', reviewed: '2026-12-08',
      gaps: [
        'Shikadai’s and Chōchō’s parts in Two Blue Vortex are not written here.',
        'The anime’s Team 10 missions (Mozuku, Kawaki’s genin test) are not covered; no episode numbers were found.',
      ],
    },
    research: [
      'Narutopedia’s Team 10 page states the exam results without footnotes; they agree with the chapter listing.',
      'The same page says only Shikadai is promoted in the anime. No footnote; not stated.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'uchiha-clan',
    sections: [
      {
        dimension: 'origin', title: 'Before this era',
        text: [
          p('The Uchiha descend from Indra, elder son of the Sage of Six Paths, and fought the Senju for generations before the two clans founded Konoha together. Pushed to the edge of the village, the clan planned a coup, and in one night all but a few of them were killed. Sasuke was the last to survive.'),
        ],
      },
      {
        dimension: 'membership', title: 'One family',
        text: [
          p('In the Boruto era the clan is a single household: Sasuke, its head; Sakura, his wife; and their daughter Sarada.'),
          p('With the clan gone, Konoha’s police force is run by the Fūma clan, distant relatives of the Uchiha (volume 10).', at(39)),
        ],
      },
      {
        dimension: 'abilities', title: 'What the blood carries',
        text: [
          p('The Sharingan, which reads, copies and casts illusions; a natural gift for Fire Release; and skill with ninja tools. Sarada awakened her Sharingan before the series begins, on the journey to find her father.'),
          p('Loss can deepen the Sharingan into the Mangekyō. Sarada’s opens in the Land of Wind, and its power, Ōhirume, strains her eyes until her sight weakens (Two Blue Vortex 20–34).', tbv(34)),
        ],
      },
      {
        dimension: 'history', title: 'Its people in this era',
        parts: [
          {
            heading: 'Sasuke on the road',
            text: [p('Sasuke spends the era away from Konoha, investigating the Ōtsutsuki threat. He is the teacher Boruto chooses.')],
          },
          {
            heading: 'Taken by a tree', gate: tbv(12),
            text: [
              p('Three years after Omnipotence, Sasuke is held in a Divine Tree. A Shinju grown from his chakra, Hidari, carries his look and his Chidori, and turns them on Sarada (chapters 10–12).'),
            ],
          },
          {
            heading: 'The heir', gate: tbv(39),
            text: [
              p('Sarada, who wants to become Hokage, awakens the Mangekyō against Ryū and, with Boruto, strikes down Code (chapters 20–39).'),
            ],
          },
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [36, 39], 'Volume 10 — the Fūma clan runs the police', { ...VOL, status: 'partial', gate: at(39) }),
        ch('tbv', [10, 12], 'Hidari and Sarada', { ...VOL, gate: tbv(12) }),
        ch('tbv', [20, 21], 'Sarada’s Mangekyō', { gate: tbv(24) }),
        ch('tbv', [31, 34], 'The cost to her eyes', { ...PARTIAL, gate: tbv(34) }),
      ],
      other: [
        naruto('Chapters 399, 590 and 619–625 — the founding and the clan’s end'),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Origins, abilities and leaders; the Fūma clan (Boruto volume 10)', status: 'partial' },
      { source: 'wp-chapters', covers: 'Sarada’s and Sasuke’s Two Blue Vortex chapters', status: 'listed' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Shin Uchiha and his clones (from the Gaiden and the anime) are not covered.'],
    },
    research: [
      'The Fūma clan note cites Boruto volume 10, page 92 without a chapter; volume 10 holds chapters 36–39.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'uzumaki-clan',
    sections: [
      {
        dimension: 'origin', title: 'Before this era',
        text: [
          p('The Uzumaki came from Uzushiogakure, an ally of Konoha, and were known for red hair, great vitality and sealing techniques. They were distant kin of the Senju; the red swirl on Konoha’s flak jackets honours that friendship.'),
          p('Uzushio was destroyed and its survivors scattered. Naruto was given his mother Kushina’s family name to protect him from his father’s enemies.'),
        ],
      },
      {
        dimension: 'membership', title: 'The Hokage’s household',
        text: [
          p('In this era the name belongs to Naruto, the Seventh Hokage; his wife Hinata, born a Hyūga; and their children, Boruto and Himawari.'),
          p('Kawaki is taken into the house and comes to carry the name as Naruto’s adopted son.', G.kawaki),
        ],
      },
      {
        dimension: 'abilities', title: 'What the blood carries',
        text: [
          p('Uzumaki live long, age slowly and recover fast, and some have chakra especially suited to holding a tailed beast.'),
          reading('Naruto’s stamina, and his capacity to carry the Nine-Tails, are the clan’s inheritance as much as his training.'),
          p('Through their mother, Boruto and Himawari also carry Hyūga blood, and Himawari has the Byakugan.'),
        ],
      },
      {
        dimension: 'history', title: 'The family in this era',
        parts: [
          {
            heading: 'Torn apart', gate: G.omnipotence,
            text: [
              p('Kawaki seals Naruto and Hinata in Daikokuten’s space. Omnipotence then makes the world believe Kawaki is the Hokage’s son and Boruto the one who killed them; Boruto leaves Konoha (chapters 76–80).'),
            ],
          },
          {
            heading: 'Three years on', gate: tbv(12),
            text: [
              p('Himawari lives with Kawaki, who looks after her but will not let her call him brother. When Jura comes for the Nine-Tails, he finds Kurama reborn in her (chapters 9–12).'),
            ],
          },
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('The story keeps asking who counts as family: two sons claim the same parents, one by birth and one by choice, and the world has been made to believe the wrong one.', G.omnipotence)],
      },
    ],
    references: {
      chapters: [
        ch('manga', [76, 80], 'The sealing and Omnipotence', { ...VOL, gate: G.omnipotence }),
        ch('tbv', [9, 12], 'Himawari and Kurama', { ...VOL, gate: tbv(12) }),
      ],
      other: [naruto('Chapters 498–501 and 579 — Kushina, Mito and the clan’s vitality')],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'The clan’s origin, abilities, and Kawaki’s adoption', status: 'partial' },
      { source: 'wp-chapters', covers: 'The sealing and Himawari’s chapters', status: 'listed' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Whether Kawaki is formally recorded as an Uzumaki in the manga is not established beyond Narutopedia’s article title.'],
    },
    research: [
      'Narutopedia says the clan was recognised as active again fifteen years after the war, citing anime episode 26. Single source; not stated in the app.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'hyuga-clan',
    sections: [
      {
        dimension: 'origin', title: 'Before this era',
        text: [
          p('One of Konoha’s oldest and strongest clans, descended from Hamura, the Sage of Six Paths’ younger brother. It is split into a main house, which leads, and a branch house, which serves and is marked with a cursed seal that the main house controls.'),
        ],
      },
      {
        dimension: 'membership', title: 'Its people in this era',
        text: [
          p('Hiashi leads it; his younger daughter Hanabi is the heiress. His elder daughter Hinata left the clan’s name when she married Naruto.'),
          from('anime', 'The anime says Boruto and Himawari are recognised as Hyūga by blood through their mother.', { anime: 154 }),
        ],
      },
      {
        dimension: 'abilities', title: 'The Byakugan and the Gentle Fist',
        text: [
          p('Every Hyūga is born with the Byakugan, which sees nearly all around, through walls and into the body’s chakra network. They fight with the Gentle Fist, striking the chakra points it shows.'),
          p('Himawari has inherited it.'),
        ],
      },
      {
        dimension: 'history', title: 'The clan in this era',
        parts: [
          {
            heading: 'Hinata', gate: G.omnipotence,
            text: [p('Hinata is sealed away with Naruto by Kawaki (chapter 80).')],
          },
          {
            heading: 'Himawari', gate: tbv(12),
            text: [p('Himawari fights Jura with her Byakugan and the Nine-Tails’ power until Boruto arrives (chapters 9–12).')],
          },
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 80, 'Hinata sealed', { ...PARTIAL, gate: G.omnipotence }),
        ch('tbv', [9, 12], 'Himawari against Jura', { ...VOL, gate: tbv(12) }),
      ],
      episodes: [
        { from: 154, note: 'Boruto and Himawari counted as Hyūga', treatment: 'original', status: 'partial', gate: { anime: 154 } },
      ],
      other: [naruto('Chapters 78–103 — the main and branch houses, the Gentle Fist')],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'The houses, the Byakugan, leaders, Boruto and Himawari (episode 154)', status: 'partial' }],
    review: {
      completeness: 'partial', reviewed: '2026-12-08',
      gaps: [
        'The clan itself does little in the Boruto manga; most of its story here runs through Hinata and Himawari.',
        'Hanabi and Hiashi in Two Blue Vortex are not covered.',
      ],
    },
    research: [
      'Narutopedia notes that Kawaki can be counted a Hyūga by adoption. No footnote; not stated.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'sunagakure',
    sections: [
      {
        dimension: 'history', title: 'The village through this era',
        parts: [
          {
            heading: 'Before',
            text: [
              p('The Hidden Sand of the Land of Wind was founded by the First Kazekage. It once invaded Konoha, but under Gaara, the Fifth Kazekage, it has become Konoha’s closest ally.'),
            ],
          },
          {
            heading: 'The Chūnin Exams', gate: at(7, 66),
            text: [p('Gaara’s adopted son Shinki leads the Sand’s genin team, with Yodo and Araya, and beats Chōchō in the finals.')],
          },
          {
            heading: 'Momoshiki', gate: G.momoshiki,
            text: [p('Gaara is one of the four Kage who go with Boruto and Sasuke to rescue Naruto (chapters 8–10).')],
          },
          {
            heading: 'The battle in the sand', gate: tbv(24),
            text: [
              p('Three years after Omnipotence, the Shinju Ryū and Matsuri come for Gaara and leave him and Shinki unable to fight. Konoha sends Team 7 and Konohamaru to help Team Shinki. Sarada’s Mangekyō destroys Ryū, Boruto shields Konohamaru from Matsuri, and Kawaki fights Jura (chapters 17–24).'),
            ],
          },
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('The Sand shows what the peace looks like from outside Konoha: an old enemy turned ally, whose Kazekage is the first great target the Shinju choose.', tbv(24))],
      },
    ],
    references: {
      chapters: [
        ch('manga', [3, 7], 'Volume 2 — Team Shinki in the exams', { ...VOL, gate: at(7, 66) }),
        ch('manga', [8, 10], 'The Kage rescue Naruto', { ...VOL, gate: G.momoshiki }),
        ch('tbv', [17, 24], 'Ryū, Matsuri and Jura in the Hidden Sand', { ...VOL, gate: tbv(24) }),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Founding and history (Naruto chapters); the Two Blue Vortex rescue mission (Team 7 page)', status: 'partial' },
      { source: 'wp-chapters', covers: 'The Hidden Sand chapters of Two Blue Vortex', status: 'listed' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Narutopedia’s Sunagakure article has nothing on the Boruto era; that part rests on other dossiers and the chapter listing.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'mujina-bandits',
    sections: [
      {
        dimension: 'origin', title: 'Who they are',
        text: [
          p('A gang of rogue ninja from many villages, led by Shojoji, a missing-nin near the top of Konoha’s Bingo Book whose face few know. He eats his victims and takes their form with a forbidden technique, the Corpse Clone (chapter 14).'),
          p('The name, like Shojoji’s, comes from the shape-shifting animals of Japanese folklore: a mujina is a badger.'),
        ],
      },
      {
        dimension: 'objectives', title: 'What they want',
        text: [
          p('Money and power. A three-man cell breaks into Konoha’s bank to take something from it (chapter 11).'),
          p('Shojoji’s real plan is to kidnap the Fire Daimyō’s son Tento, ask for a ransom and the release of prisoners as cover, and take Tento’s form to reach the daimyō himself (chapters 12–15).'),
        ],
      },
      {
        dimension: 'structure', title: 'How it works',
        text: [
          p('Shojoji gives orders; small cells do the work. One member watches Tento and reports to him, while Shojoji himself poses as a servant in the daimyō’s household (chapter 12).'),
          from('anime-only', 'The anime gives him a second-in-command, Tsukiyo, and an accountant, Kokuri, who deserts when he learns what the gang does.', { anime: 141 }),
        ],
      },
      {
        dimension: 'membership', title: 'Its people',
        text: [p('Shojoji, its leader, and rogue ninja chosen for use rather than skill; Shojoji takes little care over who follows him.')],
      },
      {
        dimension: 'history', title: 'What happened to them',
        parts: [
          {
            heading: 'In prison', gate: { anime: 146 },
            text: [
              from('anime-only', 'Cornered, Shojoji devours Tsukiyo and goes to Hōzuki Castle under his face. When Kokuri ends up in the same prison, Shojoji kills him and takes his form; Team 7, sent to protect Kokuri, does not realise it.'),
            ],
          },
          {
            heading: 'Konoha',
            text: [
              p('Team 7 stops the bank robbers (chapter 11). Shojoji kidnaps Tento; Boruto goes after him with Sarada and Mitsuki, and beats Shojoji’s men (chapters 12–14).'),
              p('Boruto’s Rasengan hits Shojoji, but the mark on his palm flares and leaves him paralysed. Shojoji is terrified of the mark and asks whether Boruto belongs to an organisation he has seen. Shojoji is defeated, and the whole gang ends up in prison (chapters 14–15).'),
              p('The organisation was Kara: Shojoji had once broken into a facility in Amegakure and overheard Kara’s members talking about the Karma.', G.kara),
            ],
          },
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 11, 'The bank robbery'),
        ch('manga', [12, 15], 'Volume 4 — Tento’s kidnapping and Shojoji', VOL),
      ],
      episodes: [
        { from: 141, to: 150, note: 'Hōzuki Castle — Tsukiyo and Kokuri', treatment: 'expanded', status: 'listed', gate: { anime: 150 } },
        { from: 151, note: '“Boruto and Tento” — the guard mission and Shojoji', treatment: 'adaptation', status: 'listed', gate: { anime: 151 } },
      ],
      differences: [
        p('In the anime the bank robbers are ordinary thieves with no link to the gang.'),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Mujina Bandits and Shojoji (chapters 11–14; episodes 141, 146, 172)', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'Episodes follow the Chronicle’s listing (141–150, 151); Narutopedia footnotes only 141 and 146. Where the anime’s Tento story ends is not mapped: the Chronicle dates Shojoji’s defeat to episode 171, inside the Kara Actuation arc (157–175), which needs checking.',
        'Shojoji has no record of his own.',
      ],
    },
    research: [
      'Narutopedia says Shojoji learned of Kara in Amegakure in its Background section without a footnote; it is consistent with his fear of the mark in chapter 14.',
      'Narutopedia says that in the anime Shojoji means to devour the daimyō and make a world without law. No footnote; not stated.',
      'The anime uses Shojoji again as a sparring partner for Boruto in the Kara Actuation arc. Not written in.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'otsutsuki-cult',
    sections: [
      {
        dimension: 'origin', title: 'Boro’s congregation',
        text: [
          p('Boro, one of Kara’s Inners, founded it and led it, preaching that the Ōtsutsuki are gods who will save the world.'),
          from('anime', 'In the anime he says he witnessed the Infinite Tsukuyomi during the Fourth Shinobi World War and took it as salvation. He built a headquarters with a chapel and an auditorium to welcome the gods.', { anime: 210 }),
        ],
      },
      {
        dimension: 'objectives', title: 'What it was for',
        text: [
          p('For its believers, salvation. For Boro, cover and a supply of people for Kara.'),
          from('anime', 'He sent believers away as test subjects for Kara’s vessel experiments, telling them they would serve for three years and meet the gods.', { anime: 210 }),
        ],
      },
      {
        dimension: 'structure', title: 'How it works',
        text: [
          from('anime', 'Boro spreads his own virus through towns as a plague, then arrives to cure it and wins the town’s faith.', { anime: 199 }),
          from('anime', 'He teaches that the Five Great Nations are evil for killing the gods, and that a god gave him his indestructible body.', { anime: 202 }),
          p('One secret base at the edge of the Land of Snow, known only to a few senior members, is kept by Bug (chapter 56).', G.eida),
        ],
      },
      {
        dimension: 'membership', title: 'Its people',
        text: [
          p('Boro, its leader.'),
          p('Bug, an old man in the cult and a Kara Outer, who keeps its last base.', G.eida),
          from('anime', 'Many believers are runaways who see one another as family and owe Boro everything they have.', { anime: 210 }),
        ],
      },
      {
        dimension: 'history', title: 'After Boro',
        parts: [
          {
            heading: 'The faithful', gate: { anime: 210 },
            text: [
              from('anime-only', 'After Boro’s death, Konohamaru and Sai visit the main branch and tell the believers the truth about their saviour. They refuse to believe it, even when Kara sends someone to destroy the place.'),
            ],
          },
          {
            heading: 'The last base', gate: at(68),
            text: [
              p('At the Land of Snow base Boro had hidden cyborgs that Jigen ordered destroyed. Code raids it and threatens Bug to win over two of them, Eida and Daemon (chapters 56–68).'),
            ],
          },
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 56, 'Bug and the hidden base', { ...PARTIAL, gate: G.eida }),
        ch('manga', 68, 'Code raids the base', { ...PARTIAL, gate: at(68) }),
      ],
      episodes: [
        { from: 199, note: 'Boro’s plague', treatment: 'original', status: 'partial', gate: { anime: 199 } },
        { from: 202, note: 'Boro’s teaching', treatment: 'original', status: 'partial', gate: { anime: 202 } },
        { from: 210, note: 'The chapel, the test subjects, the believers after Boro', treatment: 'original', status: 'partial', gate: { anime: 210 } },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Ōtsutsuki Cult (episodes 199, 202, 210; chapters 56, 68)', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['The manga shows almost nothing of the cult itself; nearly all of its detail is from the anime.'],
    },
    research: [
      'Narutopedia lists the aides Shirabe and Tsuzumi and the believers Inori, Akari and Kagari without footnotes; not named in the app.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'shinju-hideout',
    sections: [
      {
        dimension: 'history', title: 'What happens there',
        text: [
          p('Code brings the captured Sarada to the place where the Shinju gather. Hidari tries to devour her, and Code, who wants her as bait for Boruto, fights him off.'),
          p('Boruto follows, and Sarada, who has saved her chakra, insists they finish Code at once. Her Ōhirume pulls him in, his Uzuhiko lands, and the two escape (chapters 37–39).'),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('It is the first time the story takes the reader inside the Shinju’s own ground, and the first time Boruto and Sarada fight side by side since Omnipotence.')],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved',
        text: [p('Where the hideout is, and how the Shinju found it, is not established by chapter 39.')],
      },
    ],
    references: {
      chapters: [ch('tbv', [37, 39], 'The hideout', PARTIAL)],
    },
    provenance: [
      { source: 'animeexplained', covers: 'Chapters 37–38', status: 'partial' },
      { source: 'ch39-reviews', covers: 'Chapter 39', status: 'partial' },
    ],
    review: {
      completeness: 'partial', reviewed: '2026-12-08',
      gaps: ['No Narutopedia article; the place is known only from the chapters that happen there.'],
    },
  },
];
