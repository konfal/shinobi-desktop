import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv } from './kit.ts';

/**
 * The Uzumaki household, Sasuke and Kurama. Research pass 7 (8 December
 * 2026): Narutopedia's articles on Naruto, Sasuke, Hinata, Himawari and
 * Kurama, read through its MediaWiki API. Only the Boruto-era material is
 * written up here; the Naruto-era story belongs to the archive these records
 * link to. Claims with a chapter or episode footnote carry it; the rest come
 * from Narutopedia's arc summaries and are referenced `partial`, gated at the
 * end of the arc they belong to.
 */

const VOL = { precision: 'volume' as const };
const PARTIAL = { status: 'partial' as const };

export const familyDossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'naruto-uzumaki',
    sections: [
      {
        dimension: 'background', title: 'The Seventh Hokage',
        text: [
          p('The boy who carried the Nine-Tails and became the hero of the Fourth Shinobi World War is now the Seventh Hokage. Konoha has grown into a city under him, and the work swallows his days.'),
          p('He is married to Hinata and the father of Boruto and Himawari. His right arm is a prosthesis grown from the First Hokage’s cells, worked by his chakra; he lost the original in his last fight with Sasuke.'),
          p('He admits that growing up without a father leaves him unsure how to be one.', { anime: 10 }),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'Hokage and father',
            text: [p('Too busy to come home, he sends shadow clones to family occasions in his place. Boruto resents it, and makes a habit of defacing the Hokage Rock.')],
          },
          {
            heading: 'The exams', gate: G.momoshiki,
            text: [
              p('Momoshiki and Kinshiki Ōtsutsuki attack the Chūnin Exam finals to take Kurama’s chakra. Naruto shields the children and is carried off to another dimension; Sasuke, the other Kage and Boruto come for him, and he lends his chakra to the Rasengan with which Boruto ends the fight.'),
              p('Afterwards he has Katasuke rebuild his arm to absorb enemy techniques, as Momoshiki could (chapter 16).', at(16)),
            ],
          },
          {
            heading: 'Kawaki', gate: G.kawaki,
            text: [p('With the other Kage’s agreement he takes the boy from Kara into his own home, and when Kawaki tries to run, Naruto’s chakra alone cows him into staying (chapter 26).')],
          },
          {
            heading: 'Delta', gate: at(33),
            text: [
              p('He fights Delta when she comes for Kawaki. She absorbs his Rasengan and pins him down, but he sets the pace, wears her out and overloads her absorbing eye with a chain of Rasengan (chapters 32–33).'),
              p('Kawaki loses his forearm in the fight, and Naruto gives him one of his own spare prosthetics, run on Naruto’s chakra.'),
            ],
          },
          {
            heading: 'Jigen', gate: G.isshikiReveal,
            text: [p('Jigen teleports into the Uzumaki home to take Kawaki back. Naruto and Sasuke fight him at full strength in another dimension and lose; Naruto is sealed away, until Team 7 and Kawaki break the seal and bring him home (chapters 36–43).')],
          },
          {
            heading: 'Baryon Mode', gate: G.isshikiEnd,
            text: [
              p('With Isshiki unbeatable, Kurama offers a last form with a high risk of death, and Naruto accepts it as the Hokage’s duty. In Baryon Mode he overwhelms Isshiki until Isshiki’s time runs out.'),
              p('The risk was Kurama’s, and Kurama had hidden it. The fox dies; Naruto lives, but loses all of its chakra and powers (chapter 55).'),
            ],
          },
          {
            heading: 'Code and Momoshiki', gate: at(67),
            text: [p('Without Kurama he finds Boruto and Kawaki with Sage Mode, leaving shadow clones behind to gather natural energy. When Kawaki, using Isshiki’s techniques, is about to kill the Momoshiki-possessed Boruto, Naruto steps between them (chapters 63–67).')],
          },
          {
            heading: 'Sealed away', gate: G.omnipotence,
            text: [p('Kawaki, now convinced that good people like Naruto will be the first to die against the Ōtsutsuki, seals Naruto and Hinata in Daikokuten’s space (chapters 77–80).')],
          },
          {
            heading: 'Three years frozen', gate: tbv(9),
            text: [
              p('For three years he and Hinata stay unconscious and frozen in time in that space, where only Kawaki visits. Under Omnipotence the world believes Boruto killed them, and the village is furious (chapters 1–9).'),
              p('Kawaki tells the couple he takes no pleasure in it. They can still register his words.', tbv(39)),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [
          p('Warm, stubborn and generous, still the boy who refused to give up — now carrying a whole village and failing, by his own account, at the smaller job of being home.'),
          p('He stays loyal to the people close to him even when they do terrible things, setting grief aside to understand why they did them.', at(67)),
          reading('Taking Kawaki in is the most Naruto thing he does in the series: he sees in a boy made into a weapon the child he was.', G.kawaki),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('Vast chakra, enough to intimidate on its own; shadow clones by the hundred; the Rasengan and its variations; Six Paths Sage Mode and Kurama’s Tailed Beast Mode.'),
          p('His prosthetic arm, upgraded by the Scientific Ninja Weapons Team, can absorb enemy techniques, though not yet throw them back.', at(16)),
          p('Baryon Mode, fusion of his and Kurama’s chakra burned as fuel, lifts him past Isshiki; it costs Kurama’s life, and with Kurama he loses the Nine-Tails’ chakra and powers.', G.isshikiEnd),
          p('Afterwards Sage Mode is his remaining edge.', at(67)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Hinata is his wife; Boruto and Himawari his children, whom he loves and too often misses. Sasuke is his closest friend and equal, Shikamaru the advisor who carries his paperwork, Kurama his partner.'),
          p('Kawaki becomes his son in all but birth, and the person who seals him away.', G.omnipotence),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters',
        text: [
          p('The series opens with Kawaki telling Boruto he will send him where he sent the Seventh Hokage (chapter 1).', at(3, 1)),
          reading('Naruto is the measure everyone in Boruto is held to — the father Boruto must outgrow and the ideal Kawaki betrays him to protect.', G.omnipotence),
        ],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(39),
        text: [p('Whether he and Hinata can be freed from Daikokuten’s space, and what is left of the Hokage when they are, is still open at chapter 39.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', 1, 'The flash-forward'),
        ch('manga', [5, 10], 'The exams and the rescue', { ...VOL, gate: G.momoshiki }),
        ch('manga', 16, 'The upgraded arm', { ...PARTIAL, gate: at(16) }),
        ch('manga', 26, 'Kawaki in the Uzumaki home', { ...PARTIAL, gate: G.kawaki }),
        ch('manga', [32, 33], 'Against Delta', { ...PARTIAL, gate: at(33) }),
        ch('manga', 55, 'Kurama’s death', { ...PARTIAL, gate: G.isshikiEnd }),
        ch('manga', 67, 'Between Kawaki and Boruto', { ...PARTIAL, gate: at(67) }),
        ch('tbv', [1, 9], 'The world without him', { ...PARTIAL, gate: tbv(9) }),
      ],
      differences: [
        from('anime-expanded', 'The anime fills his Hokage years: the Academy entrance, Sumire’s plot, Mitsuki’s disappearance, Urashiki and the time slip in which he trains beside his future son under Jiraiya.', { anime: 136 }),
        from('anime-expanded', 'Later anime arcs follow his investigation of Kara, from Amegakure to the Land of Valleys.', { anime: 193 }),
        from('anime-expanded', 'In the anime he takes a point-blank blast from Kawaki unharmed, and holds a second Chūnin Exam to rebuild morale after Isshiki.', { anime: 220 }),
      ],
      other: [
        { work: 'Boruto: Naruto the Movie', note: 'The exam attack and his rescue, told first on film.' },
        { work: 'Sasuke Retsuden', note: 'Naruto falls ill; Sasuke and Sakura find the cure.' },
        { work: 'Naruto Shinden: Parent and Child Day', note: 'A day spent hunting a Kurama doll with Himawari.' },
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'His Boruto-era story; footnotes for chapters 16, 26, 32–33, 55, 67 and Two Blue Vortex 1 and 9', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'The anime-only arcs are summarised, not written up.',
        'Chapter ranges for the Jigen and Code fights are from arc order, not footnotes.',
      ],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'sasuke-uchiha',
    sections: [
      {
        dimension: 'background', title: 'The shadow Hokage',
        text: [
          p('Naruto’s rival and closest friend, Sasuke spends his life on the road, tracing the threat Kaguya left behind and protecting the village from the outside. He has one arm, the Sharingan, and in his left eye the Rinnegan.'),
          p('He is Sakura’s husband and Sarada’s father, and regrets how much of his daughter’s childhood he has missed.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'Boruto’s teacher',
            text: [p('Boruto asks to become his student to beat his father. Sasuke sees him cheat on the test he sets — and takes him on anyway, recognising his own old hunger to win at any cost.')],
          },
          {
            heading: 'The exams', gate: G.momoshiki,
            text: [p('In Kaguya’s palace he finds a scroll warning of new Ōtsutsuki, and meets Momoshiki and Kinshiki. When they take Naruto he opens a portal to their world, and guides Boruto’s Rasengan to the opening that ends the fight.')],
          },
          {
            heading: 'Jigen', gate: G.isshikiReveal,
            text: [p('He stops Jigen from stranding Naruto in another dimension, and works out that Jigen shrinks himself and his rods. Together they still lose; Sasuke escapes with his Rinnegan while Naruto holds Jigen off (chapters 36–39).')],
          },
          {
            heading: 'The lost eye', gate: G.isshikiEnd,
            text: [p('After Isshiki falls, Momoshiki takes over Boruto and stabs Sasuke’s Rinnegan. The eye and its powers are gone, but even without it he remains a threat to Momoshiki (chapters 54–55).')],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [
              p('He apologises to Boruto for not keeping his promise to deal with him if Momoshiki took over — Kawaki had to do it instead.'),
              p('He sees the flash that rewrites the world’s memories, believes Boruto, and leaves Konoha with him as a criminal.'),
            ],
          },
          {
            heading: 'The tree', gate: tbv(12),
            text: [
              p('A year into exile he has taught Boruto all he can. Code and his Claw Grimes catch them; Sasuke holds them off so Boruto can escape, slashing Code’s left eye before a Grime bites him and he becomes a small tree (chapter 5). Boruto takes up his sword.'),
              p('His chakra feeds the Shinju Hidari, who carries his techniques.'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [
          p('Distant, terse and utterly committed to his mission; beneath it a teacher devoted to his student’s progress, and a father who knows what his absence has cost.'),
          reading('He believes the nature of the shinobi never changes, whatever the tools — the counterweight to Naruto’s faith in the new generation.', G.momoshiki),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('His Sharingan in its matured forms: Amaterasu’s black flames and their shaping, Kagutsuchi, and a Susanoo armed with swords and a bow. Lightning — the Chidori and its variants — and a sword.'),
          p('With the Rinnegan he swaps the places of things within range, opens portals between dimensions and can see distortions in the flow of time (chapter 11).', at(11, 66)),
          p('After he loses the Rinnegan, he can no longer cross dimensions.', G.isshikiEnd),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Naruto is the friend he protects from afar; Sakura his wife; Sarada his daughter. Boruto is his student, who wears his old forehead protector.'),
          p('Code is the enemy who took him.', tbv(12)),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters',
        text: [reading('Sasuke gives Boruto a path his father cannot: the shinobi who works in the dark. The flash-forward’s Boruto carries his cloak, his sword and his forehead protector.')],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(39),
        text: [p('He is still a tree. Whether destroying Hidari’s Thorn Soul Bulb can free him, as freeing Moegi worked from Matsuri’s, is not yet tested by chapter 39.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [5, 10], 'The scroll and the exams', { ...VOL, gate: G.momoshiki }),
        ch('manga', 11, 'His Rinnegan’s sense of time', { ...PARTIAL, gate: at(11, 66) }),
        ch('manga', [36, 39], 'Against Jigen', { ...PARTIAL, gate: G.isshikiReveal }),
        ch('manga', 54, 'The Rinnegan stabbed', { ...PARTIAL, gate: G.isshikiEnd }),
        ch('tbv', 5, 'Code’s eye; the tree', { ...PARTIAL, gate: tbv(12) }),
      ],
      differences: [
        from('anime-expanded', 'The anime sends him after Urashiki, and back in time with Boruto.', { anime: 136 }),
        from('anime-expanded', 'In the anime he follows Kara’s trail into Amegakure, and trains Sarada in the Chidori.', { anime: 193 }),
        from('anime-expanded', 'In the anime Sakura and Katasuke examine him after Isshiki: without the Rinnegan he has lost a great deal of power, which he accepts as a small price.', { anime: 220 }),
      ],
      other: [
        { work: 'Sasuke Retsuden', note: 'His search, with Sakura, for the cure to Naruto’s illness.' },
        { work: 'Boruto: Naruto the Movie (novel)', note: 'The Rinnegan reads patterns in code.' },
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'His Boruto-era story; footnotes for chapters 11 and 54 and Two Blue Vortex 5', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['His Naruto-era story is left to the archive.', 'The anime’s Sasuke Retsuden adaptation is not written up.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'hinata-uzumaki',
    sections: [
      {
        dimension: 'background', title: 'Who she is',
        text: [
          p('Born heir to the Hyūga clan, Hinata loved Naruto long before he noticed, and married him. She turned down becoming a jōnin to raise their children, Boruto and Himawari.'),
          p('She supports Naruto’s work as Hokage, though she wishes he were home more.'),
        ],
      },
      {
        dimension: 'biography', title: 'Her story so far',
        parts: [
          {
            heading: 'The exams', gate: G.momoshiki,
            text: [p('At Naruto’s request she watches Boruto’s final with her Byakugan, and sees the banned ninja tool on his arm. When Momoshiki and Kinshiki attack she is hurt protecting Naruto; Himawari keeps watch at her bedside while Sakura heals her.')],
          },
          {
            heading: 'Two sons', gate: at(67),
            text: [p('She welcomes Kawaki into the family with a dinner party. When Boruto and Kawaki are in danger she wants to go with Naruto, and stays only because someone must be there for Himawari if the worst happens.')],
          },
          {
            heading: 'Sealed away', gate: G.omnipotence,
            text: [p('Preparing dinner with Naruto, she wishes both her sons could join them. Kawaki comes — and seals her and Naruto in Daikokuten’s space.')],
          },
          {
            heading: 'Three years frozen', gate: tbv(9),
            text: [p('She stays there, unconscious and frozen in time, while the world believes Boruto killed her. Kawaki visits; she can still register what he says.')],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who she is',
        text: [
          p('Gentle and quietly strong. She understands that her children, like their father, need to prove themselves, and that she has to believe in them.'),
          p('When Boruto is called back to duty, she cries, afraid he will not come home this time.', G.omnipotence),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [p('The Byakugan and the Hyūga’s Gentle Fist, refined over years.')],
      },
      {
        dimension: 'relationships', title: 'The people around her',
        text: [
          p('Naruto is her husband, Boruto and Himawari her children. Hiashi is her father and Hanabi her sister; she still brings flowers to her cousin Neji’s grave.'),
          p('Kawaki, whom she treated as a son, is the one who seals her away.', G.omnipotence),
        ],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(39),
        text: [p('Whether she and Naruto will be freed is open at chapter 39.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [5, 10], 'The exams and the attack', { ...VOL, gate: G.momoshiki }),
        ch('manga', 80, 'Sealed with Naruto', { ...PARTIAL, gate: G.omnipotence }),
      ],
      differences: [
        from('anime-expanded', 'The anime shows much more of her home life: Boruto’s Academy days, Himawari’s fever, the hot-spring trip, and meeting her son as a stranger in the past during the time slip.', { anime: 136 }),
      ],
      other: [{ work: 'Boruto: Naruto the Movie', note: 'Her words about believing in Boruto.' }],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Her Boruto-era story (arc summaries)', status: 'partial' },
    ],
    review: {
      completeness: 'partial', reviewed: '2026-12-08',
      gaps: ['Her role in the Boruto manga is small and few lines carry chapter footnotes.', 'Her Naruto-era story is left to the archive.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'himawari-uzumaki',
    sections: [
      {
        dimension: 'background', title: 'Who she is',
        text: [
          p('Naruto and Hinata’s daughter, two years younger than Boruto. She woke her Byakugan very young, in a fury, when Boruto tore her toy — and knocked out her father with one Gentle Fist strike meant for her brother.'),
        ],
      },
      {
        dimension: 'biography', title: 'Her story so far',
        parts: [
          {
            heading: 'At home',
            text: [p('Cheerful and patient, she accepts that her father is often away, and wants him at her birthday. She visits Neji’s grave with her mother and brings him sunflowers.')],
          },
          {
            heading: 'Kawaki', gate: G.kawaki,
            text: [
              p('When Kawaki breaks a vase she made, he wants to mend it; she tells him a new one would be enough.'),
              p('At his welcome dinner she keeps the mended vase on the table rather than the new one: it means more to her now.', at(67)),
            ],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [p('Watching her mother fear for Boruto, she says she could help him if she became a shinobi. Daemon senses something intense in her and wants to fight her; Boruto pulls him away.')],
          },
          {
            heading: 'An only child', gate: G.tbvStart,
            text: [p('Under Omnipotence she believes Kawaki is her brother and Boruto the one who killed their parents. She stays close to Kawaki, who looks after her but will not let her call him brother; she trains with Team 10 and drifts from Sarada.')],
          },
          {
            heading: 'Kurama', gate: tbv(12),
            text: [
              p('Jura and Hidari come for her, mistaking the Nine-Tails’ chakra in her for Naruto. Inside her mind Kurama introduces itself; she simply welcomes it (chapters 9–10).'),
              p('When Jura impales Inojin she frees and heals him, sends her friends away and faces Jura alone, matching his chakra blast with one of her own before he overpowers her. Later she heals Sarada (chapters 10–12).'),
            ],
          },
          {
            heading: 'Training', gate: tbv(24),
            text: [p('Kurama trains her in her mind, teaching her to control her chakra.')],
          },
          {
            heading: 'Mamushi', gate: tbv(36),
            text: [p('She joins Shikamaru’s secret team against Mamushi, fighting beside Shikadai and Chōchō. When Sarada collapses she stops the bleeding behind her eyes, and she hugs Inojin when he wakes with his sight restored.')],
          },
          {
            heading: 'At Kawaki’s table', gate: tbv(39),
            text: [p('Over a meal she says again that Boruto is no traitor. Kawaki tells her she has to decide whether to risk the world on that belief (chapter 39).')],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who she is',
        text: [
          p('Kind, patient and forgiving, mature beyond her age — with her grandmother Kushina’s temper when pushed too far.'),
          p('Three years on, all but orphaned, she has resolved to grow strong enough to protect the people she cares about.', G.tbvStart),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('The Byakugan and a gift for the Gentle Fist. Even before the Academy she understands how techniques like the shadow clone work (chapter 29).'),
          p('As Kurama’s host she has her father’s chakra and powers — and a compatibility with the fox greater than any host before her (chapter 10). In that state her eyes turn red, her hair grows into nine locks, and she heals from any wound in seconds.', tbv(12)),
          p('She can heal others as easily as herself, though too much self-healing exhausts her, and she can move her hair as tendrils (chapter 11).', tbv(12)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around her',
        text: [
          p('Naruto and Hinata are her parents and Boruto her brother; she is close to her parents’ friends and their children.'),
          p('Kawaki is the brother she has been made to remember; Inojin a friend who brings her honey; Kurama her partner.', tbv(36)),
        ],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(39),
        text: [p('Whether she will see through Omnipotence — she already doubts that Boruto is a traitor — is open at chapter 39.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', 29, 'Her grasp of shadow clones', { ...PARTIAL, gate: at(29) }),
        ch('tbv', [9, 12], 'Kurama reborn; Jura', { ...PARTIAL, gate: tbv(12) }),
        ch('tbv', 39, 'The meal with Kawaki', { ...PARTIAL, gate: tbv(39) }),
      ],
      differences: [
        from('anime-expanded', 'In the anime she enrols in the Academy to learn about herself rather than to become a shinobi, with her friends Yuina and Ehō, and is caught up in a plot against a princess in her class.', { anime: 266 }),
        from('anime-expanded', 'The anime gives her Byakugan another awakening, saving Shukaku in his tea kettle from a scrapyard.', { anime: 126 }),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Her story and powers; footnotes for chapter 29 and Two Blue Vortex 9–11', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Narutopedia cites V Jump (August 2026) for her life with Kawaki and Team 10; used without a chapter.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'kurama',
    sections: [
      {
        dimension: 'background', title: 'Who it is',
        text: [
          p('The Nine-Tailed Fox, sealed in Naruto from his birth. Once hatred incarnate, it became his partner and friend in the Fourth Shinobi World War and chose to stay with him.'),
          p('In peacetime it speaks directly with the other Kage on important matters (chapter 35).', at(35)),
        ],
      },
      {
        dimension: 'biography', title: 'Its story so far',
        parts: [
          {
            heading: 'The Hokage’s partner',
            text: [p('Sharp-tongued and proud, it grumbles at Naruto and quietly cares for his family — and is a little afraid of Himawari.')],
          },
          {
            heading: 'The exams', gate: G.momoshiki,
            text: [p('Momoshiki and Kinshiki come to extract its chakra and carry Naruto off; Naruto resists. In the rescue he wraps his Tailed Beast Mode in Sasuke’s Susanoo.')],
          },
          {
            heading: 'Kawaki', gate: at(35),
            text: [p('It shows its head from the sleeping Naruto to warn Kawaki not to wander, and tells him how alone Naruto once was.')],
          },
          {
            heading: 'Baryon Mode', gate: G.isshikiEnd,
            text: [
              p('Against Isshiki it offers Naruto a form that burns both their chakra like the sun’s fusion. It hides the true cost: its own life.'),
              p('After Isshiki’s defeat it says goodbye inside Naruto’s mind and dies (chapter 55).'),
            ],
          },
          {
            heading: 'Reborn', gate: tbv(12),
            text: [
              p('What was left of its chakra finds its way into Himawari. Three years on it wakes there in a smaller, younger form, and Jura and Hidari, sensing it, mistake her for Naruto.'),
              p('It explains its rebirth by her two bloodlines and the chakra she inherited as its former host’s child, and is impressed by how calmly she accepts it.'),
            ],
          },
          {
            heading: 'Teacher', gate: tbv(24),
            text: [p('It trains Himawari in her mind, and tells her that as its host she is closer to a tailed beast herself than any jinchūriki before her.')],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who it is',
        text: [
          p('Snarky and proud of its power, harsh in speech and loyal underneath.'),
          reading('Its sacrifice is in character: it kept the cost from Naruto because it knew he would refuse.', G.isshikiEnd),
          p('With Himawari it is a calm mentor.', tbv(24)),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('Immense chakra, which its hosts wear as a visible shroud, and Tailed Beast Mode in partnership with Naruto.'),
          p('It understands the fusion at the heart of the sun, and Baryon Mode works the same way (chapter 52).', G.isshikiEnd),
          p('It heals injuries, its own and others’, in seconds (chapter 11).', tbv(12)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around it',
        text: [
          p('Naruto is its partner and friend. It treats his family as something close to its own.'),
          p('Himawari is its new host and student.', tbv(12)),
        ],
      },
      {
        dimension: 'significance', title: 'Why it matters',
        text: [reading('Kurama’s death takes the Hokage’s strength out of the story; its rebirth puts that strength in a child.', tbv(12))],
      },
    ],
    references: {
      chapters: [
        ch('manga', 35, 'Talking with the Kage; warning Kawaki', { ...PARTIAL, gate: at(35) }),
        ch('manga', 52, 'Fusion', { ...PARTIAL, gate: G.isshikiEnd }),
        ch('manga', 55, 'Its death', { ...PARTIAL, gate: G.isshikiEnd }),
        ch('tbv', [9, 11], 'Reborn in Himawari', { ...PARTIAL, gate: tbv(12) }),
      ],
      differences: [
        from('anime-expanded', 'In the anime it bonds with Shukaku over how exhausting Naruto’s family is, and in the time slip throws Urashiki out of the young Naruto’s mind.', { anime: 136 }),
        from('anime-expanded', 'In the anime’s farewell Naruto and Kurama look back on their whole history together.', { anime: 220 }),
      ],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Its Boruto-era story; footnotes for chapters 35, 52, 55 and Two Blue Vortex 11', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Its Naruto-era story is left to the archive.'],
    },
  },
];
