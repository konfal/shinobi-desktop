import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv, topic } from './kit.ts';

/**
 * Character dossiers. Research pass of 8 December 2026: built on the
 * Chronicle's chapter-checked accounts (chronicle/articles) and cross-checked
 * against Wikipedia's character list. The manga and anime were not read
 * directly; points from a single secondary source are referenced `partial`
 * and their open questions are kept in `research`.
 */

const VOL = { precision: 'volume' as const };
const PARTIAL = { status: 'partial' as const };

export const peopleDossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'boruto-uzumaki',
    sections: [
      {
        dimension: 'background', title: 'Son of the Seventh',
        text: [
          topic('Family life in Konoha', p('Boruto is the elder child of Naruto Uzumaki and Hinata Hyūga; his sister Himawari is younger. He grows up in a Konoha of trains, screens and long peace — and in a home where his father is almost never present, because the Hokage belongs to the whole village.'), 'naruto-uzumaki', 'hinata-uzumaki'),
          topic('Looking for a teacher', p('That absence is where his story starts. He resents it openly, and when Sasuke Uchiha returns to the village he asks to become Sasuke’s student, partly to find a way to beat his father (chapters 1–2).'), 'sasuke-uchiha'),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'The Chūnin Exams', gate: at(7, 66),
            text: [
              p('Boruto enters the exams with his teammates Sarada and Mitsuki. In the finals he secretly uses a scientific ninja tool — a gauntlet that releases stored techniques — which the exams forbid. Naruto exposes it himself, and Boruto is disqualified (volume 2).'),
              reading('It is the low point of his early arc: he wanted his father to see him, and is seen at his worst.'),
            ],
          },
          {
            heading: 'Momoshiki', gate: G.momoshiki,
            text: [
              { ...p('Momoshiki and Kinshiki Ōtsutsuki attack the exam finals and carry Naruto away. Boruto joins Sasuke and the other four Kage to bring him back, and the fight ends with father and son striking Momoshiki together with one giant Rasengan.'), related: ['momoshiki-otsutsuki'] },
              p('Before he dies, Momoshiki leaves a mark on Boruto’s right palm. Boruto, for his part, decides what kind of shinobi he wants to be: one who supports the Hokage from the shadows, as Sasuke does (chapters 5–10).'),
            ],
          },
          {
            heading: 'Karma and Kawaki', gate: G.kara,
            text: [
              { ...p('On a guard mission his team is ambushed by Ao, a veteran rebuilt with Kara’s technology; the fight costs a comrade his life and forces Boruto to accept the scientific tools he had refused. When Kashin Koji attacks, the mark on his palm spreads and absorbs the technique. It is a Karma (chapters 16–23).'), related: ['karma'] },
              { ...p('Kawaki, another Karma bearer who escaped Kara, comes to live with the Uzumaki. The two marks resonate, the two boys clash constantly, and then they begin to train their Karma together (chapters 24–31).', G.kawaki), related: ['kawaki'] },
              p('With Naruto sealed away by Kara’s leader, Boruto, Sarada, Mitsuki and Kawaki go to rescue him. When Boruto is struck down, Momoshiki manifests through his body, takes Naruto’s chakra and kills Boro: the first time the will inside the Karma acts on its own (chapters 40–43).', at(43)),
            ],
          },
          {
            heading: 'The battle with Isshiki', gate: G.isshikiEnd,
            text: [
              p('When Isshiki Ōtsutsuki comes for Kawaki, Boruto uses his Karma to transport himself and Isshiki into another dimension. Later in the battle Momoshiki takes over Boruto’s body and destroys Sasuke’s Rinnegan before Boruto takes himself back (chapters 48–55).'),
            ],
          },
          {
            heading: 'Code, and “stop me”', gate: at(67),
            text: [
              p('Boruto’s right eye now shows Momoshiki’s Byakugan. When he follows Kawaki, who has gone to offer his life to Code, Momoshiki seizes him again and sides with Code against Naruto. Surfacing for a moment, Boruto asks Kawaki to kill him before Momoshiki can take him for good (chapters 62–67).'),
              p('He survives. A flashback reveals that Momoshiki repaired his wound with his own incomplete Karma, giving up his chance to be reborn.'),
            ],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [
              p('Kawaki seals Naruto and Hinata away, and Eida’s Omnipotence rewrites what nearly everyone remembers: Kawaki is now the Hokage’s son, and Boruto the outsider who attacked the Seventh. With an execution order on him, Boruto leaves Konoha with Sasuke (chapters 76–80).'),
            ],
          },
          {
            heading: 'Three years on the road', gate: G.tbvStart,
            text: [
              p('Boruto returns three years later, older, armed with a sword and a new Rasengan, Uzuhiko, which harms its target from within. He drives Code back from the village, and follows him with the Flying Raijin through a scout toad left on him (chapters 1–4).'),
              p('Flashbacks fill in the gap: training with Sasuke, then with Kashin Koji, who gave him a scientific tool and steered his training with Jippō — Koji’s own prescience (chapters 6 and 13).', tbv(16)),
              p('Badly wounded by Jura and captured, he convinces Shikamaru of the truth in an interrogation; the two agree to work together in secret while Boruto stays a fugitive on paper (chapters 13–16).', tbv(16)),
              p('In the Hidden Sand he shields Konohamaru from Matsuri, and fights briefly on the same side as Kawaki against Jura (chapters 22–24).', tbv(24)),
            ],
          },
          {
            heading: 'The bargain', gate: tbv(25),
            text: [
              p('Needing more than his own strength against Jura, Boruto offers Momoshiki a pact: help him defeat Jura, and he will give up his body (chapter 25).'),
              p('When the Shinju Mamushi floods Konoha with copies of himself, Boruto teleports from sector to sector and activates his Karma to absorb their fire; Momoshiki accepts a deal that lets him use it without being taken over — for now (chapters 28–29).', tbv(33)),
              p('He finds Code’s mark on the tree Mamushi grew from and drags Code out with Uzuhiko, but Code escapes (chapter 34).', tbv(34)),
              p('His plan to reach Code’s hideout needs someone Code will carry off, and Sarada volunteers. Boruto follows her, and together they strike Code down — her Ōhirume pulling him in, his Uzuhiko landing — before escaping (chapters 36–39).', tbv(39)),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [
          topic('Loyalty and impatience', p('Early Boruto is cocky, impatient and quick to resent — above all his father’s absence — but loyal to his friends and unable to leave someone in danger. His wish to be seen by his father drives his first mistakes.')),
          topic('A goal of his own', p('Momoshiki’s defeat turns that resentment into a goal of his own: not to become Hokage, but to stand behind one.', G.momoshiki)),
          reading('By the Code era the boy who wanted his father’s attention has become someone who would rather die than be used against the people he loves. Asking Kawaki to kill him is the clearest statement of that change.', at(67)),
          reading('After the time skip he keeps the truth about himself back and lets people believe the worst while he works to protect them — closer to the role Sasuke played for Naruto than to the boy of the first chapters.', tbv(16)),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities and fighting style',
        text: [
          topic('Speed and Shadow Clones', p('A quick, inventive fighter who leans on speed and Shadow Clones. His Rasengan comes from Sasuke’s first condition for teaching him.')),
          topic('Vanishing Rasengan', p('His own variation, the Vanishing Rasengan, fades from sight before it hits.', at(7, 66)), 'vanishing-rasengan'),
          topic('The cost of absorption', p('The Karma lets him absorb techniques aimed at him and draw on strength beyond his own, at the cost of drawing Momoshiki closer to the surface.', G.kara), 'karma'),
          topic('Byakugan', p('In the Code era his right eye shows Momoshiki’s Byakugan.', at(67))),
          topic('Techniques learned on the road', p('After the time skip he fights with a sword and Rasengan Uzuhiko, a compressed Rasengan that damages its target from within. He travels by the Flying Raijin, using markers such as a scout toad, and Koji’s gift of prescience lets him foresee fragments of what is coming.', G.tbvStart), 'rasengan-uzuhiko'),
          p('Sumire upgrades his sword before the Mamushi attack.', tbv(28)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          topic('Family and Team 7', p('Naruto is the father he resented and learned to respect. Sasuke is his teacher. Sarada and Mitsuki are his teammates under Konohamaru.'), 'naruto-uzumaki', 'team-7'),
          topic('A teacher in exile', p('After Omnipotence, Sasuke becomes his companion in exile.', G.omnipotence), 'sasuke-uchiha'),
          topic('From rival to brother', p('Kawaki is first a rival under the same roof, then a brother, and the boy who takes his place in everyone’s memory.', G.omnipotence), 'kawaki'),
          topic('Divided loyalties', p('Sarada is one of the very few whose memories are untouched; she trusts him when the village does not. Mitsuki, believing the rewritten past, attacks him as his greatest enemy. Himawari still insists that the brother she knows did nothing wrong.', tbv(39)), 'sarada-uchiha', 'mitsuki', 'himawari-uzumaki'),
          topic('New allies', p('Kashin Koji becomes his second teacher, and Shikamaru — acting Hokage — his secret ally.', tbv(16)), 'kashin-koji'),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters',
        text: [
          p('The series is built around Boruto’s distance from his father’s legacy: first a son who wants to be seen, then a bearer of the thing that could replace him, then — after Omnipotence — a hero the world remembers as a villain.', G.omnipotence),
          p('The opening flash-forward, with an older Boruto facing Kawaki over a ruined Konoha, is the point the story is still moving toward.', at(3, 1)),
        ],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(39),
        text: [
          p('How much of his body Momoshiki will claim under their bargain, and when, is not settled by chapter 39. Neither is whether the world will learn the truth Omnipotence buried.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [1, 2], '“Uzumaki Boruto!!”, “The Training Begins!!” — resentment and Sasuke'),
        ch('manga', [4, 7], 'Volume 2 — the ninja tool and the disqualification', { ...VOL, gate: at(7, 66) }),
        ch('manga', [8, 10], 'Momoshiki defeated; the mark on Boruto’s hand', { ...VOL, gate: G.momoshiki }),
        ch('manga', 23, '“Karma” — the mark opens', { gate: G.kara }),
        ch('manga', 43, '“Manifestation!!” — Momoshiki kills Boro', { gate: at(43) }),
        ch('manga', [53, 55], 'Momoshiki, the Rinnegan, Kurama', { ...VOL, gate: G.isshikiEnd }),
        ch('manga', 67, '“Rift” — “stop me”', { gate: at(67) }),
        ch('manga', 79, '“Omnipotence”', { ...PARTIAL, gate: G.omnipotence }),
        ch('tbv', 3, '“Uzuhiko”', { gate: G.tbvStart }),
        ch('tbv', 13, '“Prescience”', { ...VOL, gate: tbv(16) }),
        ch('tbv', 29, '“Pest Control” — Momoshiki’s deal', { ...PARTIAL, gate: tbv(33) }),
        ch('tbv', 39, '“Slaughter Him” — the combined attack on Code', { ...PARTIAL, gate: tbv(39) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Chapter titles and volume summaries for the first series and Two Blue Vortex 1–24', status: 'listed' },
      { source: 'wp-characters', covers: 'Family, team, Momoshiki and Kawaki relationships', status: 'partial' },
      { source: 'geekiary', covers: 'Two Blue Vortex 26–30: the bargain and the Mamushi fight', status: 'partial' },
      { source: 'ch39-reviews', covers: 'Chapter 39', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'Appearance and how it changes after the time skip (the scar over his eye, the cloak) not written.',
        'Anime-original arcs (Mitsuki’s disappearance, the Time Slip with Urashiki, the Chūnin Exams finish) not yet covered here.',
        'The Jōgan has a record (pass 5), named from the anime; which power his right eye shows after the Code era is still disputed between reviews.',
      ],
    },
    research: [
      'The phrase “support the Hokage from the shadows” comes from the end of the Momoshiki story; check the exact chapter (8–10) against the listing.',
      'Episode numbers for the Karma, Boro and Isshiki material are only carried where the catalogue already had them.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'kawaki',
    sections: [
      {
        dimension: 'background', title: 'Where he comes from', gate: G.kawaki,
        text: [
          topic('Life before Kara', p('Kawaki was not born into Kara. He grew up with an abusive father, who sold him to Kara’s leader, Jigen. Kara experimented on him and branded him with a Karma, to make him a vessel (chapters 24–27).')),
          topic('Scientific modifications', p('Kara’s scientists also modified his body with microscopic scientific tools, which let him reshape his arm into weapons.')),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'The flash-forward',
            text: [p('The series opens years ahead, with Kawaki facing an older Boruto above a ruined Konoha and declaring the era of shinobi over (chapter 1).')],
          },
          {
            heading: 'Found', gate: G.kawaki,
            text: [
              p('Escaped from Kara, he is found unconscious by Team Konohamaru. The first agent sent to take him back, Garō, calls him a vessel; Kawaki kills him with his Karma. Naruto takes him into the Uzumaki home (chapters 23–27).'),
              p('Distrustful and violent at first, he softens toward the family — he wants to mend a vase of Himawari’s he broke — and trains his Karma with Boruto (chapters 28–31).', at(31)),
              p('After seeing Naruto push himself to the limit against Delta, he asks Naruto to train him (chapter 34).', at(35)),
            ],
          },
          {
            heading: 'Jigen and Isshiki', gate: G.isshikiEnd,
            text: [
              p('Jigen teleports into Konoha and forces Kawaki’s Karma open; Naruto is sealed away because of him. Kawaki joins Team 7’s rescue (chapters 36–43).'),
              p('When Isshiki reincarnates, Kawaki’s Karma is removed, and Isshiki — with little time left — needs him in person. Kawaki chooses to fight, and deceives Isshiki with a Shadow Clone in his final moments. He loses his arm and his Karma (chapters 47–55).'),
            ],
          },
          {
            heading: 'Naruto’s son', gate: at(71),
            text: [
              p('Amado rebuilds his arm. Naruto formally welcomes him as his son. Believing his presence endangers the family, Kawaki slips away to offer his life to Code; when Momoshiki takes over Boruto, Boruto asks Kawaki to kill him, and Kawaki tries (chapters 60–67).'),
              p('Amado has secretly restored his Karma (chapters 68–69).'),
            ],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [
              p('Learning that Boruto has been in contact with Momoshiki’s spirit, Kawaki turns on him and traps Naruto and Hinata in another dimension. Eida’s Omnipotence then makes the world remember Kawaki as the Hokage’s son and Boruto as the one who turned on him (chapters 76–80).'),
              reading('He acts out of a devotion to Naruto so complete that it no longer leaves room for Naruto’s own wishes.'),
            ],
          },
          {
            heading: 'Two Blue Vortex', gate: tbv(24),
            text: [
              p('Three years on he guards the village for Shikamaru: he flies, still senses Boruto when Boruto hides his chakra, and shrinks the Claw Marks he finds on villagers. He attacks Boruto on his return, covering Code’s escape (chapter 3).'),
              p('When Boruto is taken into custody, Kawaki searches him, finds the toad Koji left on him and destroys it.'),
              p('Facing the Shinju, he makes Amado remove the last limiters on his Karma so he can draw on Isshiki’s full power; Jura still shatters his black cubes, and he and Boruto are forced into a brief alliance (chapters 20–24).'),
              p('Amado’s price for that change was the finished Karma, moved into the clone body he had grown for his dead daughter, Akebi. Kawaki refused: she might come back an Ōtsutsuki. He would help only once he was at full strength and every Ōtsutsuki threat was gone, so that he could kill her too if he had to.', tbv(36)),
            ],
          },
          {
            heading: 'The Mamushi swarm', gate: tbv(36),
            text: [
              p('After Jura he wants more, though Amado warns that his body is already overtaxed. Upgraded again, he cuts down dozens of Mamushi’s copies at once, then overheats until he collapses (chapters 27–32).'),
              p('Amado admits he had set him only to 85% offence, and gives him a toad that switches him from full defence to full offence on command. Shrunk and riding a data scroll, Kawaki carries that toad to Kashin Koji so Amado can shut Koji down (chapters 33–36).'),
            ],
          },
          {
            heading: 'The prisoners', gate: tbv(39),
            text: [
              p('He visits Naruto and Hinata in the space where he holds them. He takes no pleasure in it, he tells them; he will protect Himawari until every Ōtsutsuki threat, Boruto included, is gone — and then kill himself, since he is part Ōtsutsuki too.'),
              p('Over a meal Himawari says again that Boruto is no traitor. Kawaki answers that Momoshiki could take Boruto over at any time, and that Boruto has to die (chapter 39).'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is', gate: G.kawaki,
        text: [
          p('A survivor who trusts no one: hostile, blunt, and contemptuous of the comfortable life he finds in Konoha. The Uzumaki family is the first place that treats him as a person, and his attachment to it grows into the centre of his life.'),
          reading('His love is protective to the point of control — he would rather remove the people he loves from danger, or from the world, than let them choose risk.', G.omnipotence),
          reading('He counts himself among the threats he hunts. The plan he describes ends with his own death.', tbv(39)),
        ],
      },
      {
        dimension: 'appearance', title: 'How he looks', gate: at(29, 193),
        text: [
          p('Grey eyes and black hair, shaved and dyed blond at the sides; the Roman numeral IX tattooed under his left eye, two piercings in his right eyebrow (chapter 29).'),
          p('Three years on he wears his hair long and ragged, with the sides still blond, and a long white coat with one sleeve torn away.', G.tbvStart),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities', gate: G.kawaki,
        text: [
          p('His Karma — Isshiki’s — lets him absorb techniques and draw on Ōtsutsuki power; his body can reshape itself into blades and other weapons through Kara’s modifications.'),
          p('Three years on he can fly. Amado is thought to have tuned him just strong enough to match Code at full power (chapter 15).', tbv(15)),
          p('With his Karma restored and its limiters removed, he uses Isshiki’s techniques, including Daikokuten’s black cubes, which store objects in another space. Set mainly for offence, he can briefly hold his own against Jura (chapters 23–24).', tbv(24)),
          p('The cost is physical: under Amado’s upgrades he overheats and collapses in battle.', tbv(33)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him', gate: G.kawaki,
        text: [
          p('Naruto took him in and is, to Kawaki, everything a father should be. Boruto is the brother he clashed with, fought beside and finally declared his enemy. Himawari is one of the first in the house he softens toward.'),
          p('Jigen bought him and marked him; Isshiki meant to be reborn through him. Amado repairs and empowers him, for reasons of his own.', at(55)),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters',
        text: [
          p('Kawaki is the other half of the series’ opening scene. Two boys with the same kind of mark, raised in the same house, moving in opposite directions — that is the axis the story turns on.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 1, 'The flash-forward'),
        ch('manga', 24, '“Kawaki” — he wakes; Garō', { gate: G.kawaki }),
        ch('manga', [25, 27], 'Life with the Uzumaki; his past', { ...VOL, gate: G.kawaki }),
        ch('manga', 34, '“Training!!”', { gate: at(35) }),
        ch('manga', 47, '“Predestined Fate” — his Karma removed', { ...VOL, gate: G.isshikiEnd }),
        ch('manga', 60, '“Place to Belong”', { ...VOL, gate: at(71) }),
        ch('manga', 79, '“Omnipotence”', { ...PARTIAL, gate: G.omnipotence }),
        ch('tbv', 20, '“Because of Love” — the last limiters', { ...VOL, gate: tbv(24) }),
        ch('tbv', 24, '“Kawaki Uzumaki” — the alliance', { ...VOL, gate: tbv(24) }),
        ch('tbv', 15, 'His settings against Code', { ...PARTIAL, gate: tbv(15) }),
        ch('tbv', [27, 29], 'More power; the Mamushi copies', { ...PARTIAL, gate: tbv(36) }),
        ch('tbv', [35, 36], 'Amado’s toad; Koji shut down', { ...PARTIAL, gate: tbv(36) }),
        ch('tbv', 39, '“Slaughter Him” — his declaration', { ...PARTIAL, gate: tbv(39) }),
      ],
      differences: [
        from('anime-expanded', 'The anime shows his childhood: he chops wood to pay for his father’s drink, and a friendly goldfish seller turns out to be a child trafficker, who “withdraws” after a word with Jigen.', { anime: 192 }),
        from('anime-expanded', 'In the anime, after the Karma ritual he tries to flee Kara’s base and runs into Garō, another survivor of the experiments; his Karma blasts Garō without his meaning it to.', { anime: 188 }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Chapter titles and volume summaries', status: 'listed' },
      { source: 'wp-characters', covers: 'His origin, body modifications and the flash-forward line', status: 'partial' },
      { source: 'ch39-reviews', covers: 'Chapter 39', status: 'partial' },
      { source: 'narutopedia-api', covers: 'His tattoo (chapter 29); his strength in Two Blue Vortex (15, 23–24, 27–29); Akebi, the 85% setting, the prisoners and the meal (arc summaries); the anime childhood (episodes 188, 192)', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'The Two Blue Vortex arc summaries on Narutopedia carry few chapter footnotes; the Akebi condition, the prisoners and the destroyed toad are dated by arc, not chapter.',
        'The anime-original arcs after the Kara era (the Academy arc with Himawari, the Great Sea Battle) are not covered here.',
      ],
    },
    research: [
      'Wikipedia gives him a Roman numeral IX tattoo and calls the modifications “Shinobi-Ware”; confirm in the manga before adding either as a fact.',
      'His stated reason for sealing Naruto and Hinata is not in the sources read; the reading paragraph is marked as interpretation for that reason.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'delta',
    sections: [
      {
        dimension: 'background', title: 'What she is',
        text: [
          p('Delta is one of Kara’s Inners, its elite. Her body is largely artificial, the work of Kara’s scientists, and her eyes are built-in weapons.'),
          p('She is a clone of Amado’s dead daughter — a flawed one, with a personality of her own.', tbv(36)),
        ],
      },
      {
        dimension: 'biography', title: 'Her story so far',
        parts: [
          {
            heading: 'Inside the walls',
            text: [p('Kashin Koji walks into Konoha undetected and leaves Delta there, with orders to take Kawaki back (chapters 28–31).')],
          },
          {
            heading: 'Against the Seventh', gate: at(35),
            text: [
              p('Delta attacks, and Naruto has to push his power to its limit to defeat her (chapters 32–33, “Owed Debts” and “Exceeding the Limits!!”).'),
              p('She escapes and reports that Boruto also bears a Karma — information that brings Kara’s leader to Konoha himself (chapter 34).'),
            ],
          },
          {
            heading: 'Turned', gate: at(71),
            text: [
              p('After Amado defects, Delta ends up on Konoha’s side. Shikamaru uses her to bait a trap for Code; Eida’s charm overturns it (chapter 69).'),
            ],
          },
          {
            heading: 'Two Blue Vortex', gate: tbv(24),
            text: [p('When the battle in the Hidden Sand turns, Delta extracts the Konoha ninja (chapters 23–24).')],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities', gate: at(35),
        text: [
          p('Delta fights with weapons built into her body, above all her eyes. She is strong enough that the Seventh Hokage can only beat her by going past his own limits.'),
          p('Her eyes absorb ninjutsu — she drinks in Naruto’s Rasengan — and fire it back as a destructive beam. Her legs reshape into spiked weapons or rockets for flight, and a drone on her back, which uses no chakra and so cannot be sensed, watches for her.'),
          p('Her body can be replaced: the drone keeps a record of her mind, and when one body is destroyed she continues in another.', at(71)),
          p('After her rebuilding in Konoha she can simply fly, without the rocket legs.', at(71)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around her',
        text: [
          p('She comes to Konoha with Kashin Koji, a fellow Inner, and is sent after Kawaki.'),
          p('Amado is her maker, and through his daughter something closer to a father; after his defection she serves Konoha alongside him.', tbv(36)),
        ],
      },
      {
        dimension: 'significance', title: 'Why she matters', gate: at(35),
        text: [
          p('Delta is the first Inner Konoha sees up close, and she shows what Kara’s science can build. Her fight with Naruto matters less than the report she carries home: that Boruto bears a Karma.'),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [28, 31], 'Volume 8 — Koji and Delta in the village', VOL),
        ch('manga', [32, 33], '“Owed Debts”, “Exceeding the Limits!!” — Naruto defeats her; her eyes and drone', { ...VOL, gate: at(35) }),
        ch('manga', 69, '“Captives” — the trap for Code', { ...VOL, gate: at(71) }),
        ch('tbv', [22, 24], 'Delta extracts the team from the Sand', { ...VOL, gate: tbv(24) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Her arrival, the fight with Naruto, the trap, the Sand extraction', status: 'listed' },
      { source: 'wp-characters', covers: 'Her replaceable body, her reprogramming and her origin as a clone of Amado’s daughter', status: 'partial' },
      { source: 'narutopedia-api', covers: 'Her eyes (chapter 33), legs and drone (chapters 30–32), flight after rebuilding (chapter 68), numeral I; Akebi’s name', status: 'partial' },
    ],
    review: {
      completeness: 'partial', reviewed: '2026-12-08',
      gaps: [
        'Her personality is not described in any source read; left unwritten rather than guessed.',
        'When in the story her origin as a clone is revealed is not pinned; gated late (Two Blue Vortex 36) to be safe.',
      ],
    },
    research: [
      'Numeral I and the name Akebi now agree across Wikipedia and Narutopedia (pass 2); Akebi has her own record.',
      'Narutopedia adds an anime-only scene (episode 192) in which Delta finds Kawaki as a candidate; not written into the dossier yet.',
      'Wikipedia says Amado first deactivated, then reprogrammed her; the chapter where that happens is not pinned.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'eida',
    sections: [
      {
        dimension: 'origin', title: 'What she is',
        text: [
          p('Eida is a cyborg made by Amado, Kara’s scientist, as a weapon stronger than Jigen. Her younger brother Daemon is another of his creations (chapter 57).'),
          p('Her defining power is a charm she cannot switch off: almost everyone who sees her falls in love with her. Only the Ōtsutsuki — including those whose bodies carry one — and her own blood relatives are immune.'),
        ],
      },
      {
        dimension: 'biography', title: 'Her story so far',
        parts: [
          {
            heading: 'With Code',
            text: [p('After Isshiki’s death, Code recruits Eida and Daemon to finish his master’s work (chapter 57).')],
          },
          {
            heading: 'The trap', gate: at(71),
            text: [p('When Shikamaru sets a trap for Code, Eida charms everyone in the room and Code escapes with Amado. It is Daemon who finally defeats Code, and the siblings part ways with him (chapters 69–71).')],
          },
          {
            heading: 'In Konoha', gate: at(75),
            text: [p('Amado persuades them to defect. They come to Konoha by train, and Team 7 is ordered to share a house with them (chapters 72–75).')],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [p('Eida’s Omnipotence rewrites what the world remembers, so that Boruto and Kawaki appear to have traded places (chapter 79).')],
          },
          {
            heading: 'Two Blue Vortex', gate: tbv(33),
            text: [
              p('Konoha keeps her close. Daemon discovers that Sarada and Sumire are immune to her charm and seizes them; Eida explains that she must, without knowing it, have wished them free of it (chapters 26–27).'),
              p('When the Shinju Mamushi attacks, every copy wants her. Shikamaru’s plan turns that into bait, with Daemon unleashed on the copies that come for her (chapters 31–32).'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who she is',
        text: [
          p('Her charm leaves her lonely, because no feeling anyone has toward her can be trusted to be real.'),
          reading('That is why the few people it does not touch matter so much to her.'),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('Beyond the charm, she is a capable fighter in close combat.'),
          p('Her left eye holds the Senrigan: she can see whatever is happening anywhere, in any dimension, and anything that has happened since she was born. It does not reach into minds or the spiritual plane.', at(71)),
          p('The charm is not a separate gift but one expression of a deeper power from the Ōtsutsuki cells Amado grafted into her — and she can fly.', at(75)),
          p('Omnipotence changes reality as people know it: it rewrote the memories of the whole world, with only a handful of exceptions.', G.omnipotence),
          p('Her charm can also exempt people: it seems to follow wishes she is not aware of making.', tbv(27)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around her',
        text: [
          p('Daemon is her younger brother and protector. Amado is her maker. Code was her ally until his fall.', at(71)),
        ],
      },
      {
        dimension: 'significance', title: 'Why she matters', gate: G.omnipotence,
        text: [p('Eida is the turning point between the two parts of the series. Her power, not a battle, ends the first part and defines the second.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', 57, '“Eida”'),
        ch('manga', [69, 71], 'The trap; Daemon defeats Code', { ...VOL, gate: at(71) }),
        ch('manga', [72, 73], 'The defection', { ...VOL, gate: at(75) }),
        ch('manga', 68, 'The limits of the Senrigan', { ...PARTIAL, gate: at(71) }),
        ch('manga', 75, '“The Domain of Gods” — Shibai’s cells; the charm explained', { ...PARTIAL, gate: at(75) }),
        ch('manga', 79, '“Omnipotence”', { ...PARTIAL, gate: G.omnipotence }),
        ch('tbv', [26, 27], 'Sarada and Sumire are immune', { ...PARTIAL, gate: tbv(27) }),
        ch('tbv', [31, 32], 'Bait for the Mamushi swarm', { ...PARTIAL, gate: tbv(33) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Chapter titles and volume summaries through chapter 75', status: 'listed' },
      { source: 'wp-characters', covers: 'Made by Amado to surpass Jigen; immunity of the Ōtsutsuki and their vessels', status: 'partial' },
      { source: 'geekiary', covers: 'Two Blue Vortex 26–27', status: 'partial' },
      { source: 'narutopedia-api', covers: 'Senrigan’s reach and limits (chapters 57, 68); the charm as an application of Omnipotence and Shibai’s cells (chapter 75); flight (chapter 74)', status: 'partial' },
    ],
    review: {
      completeness: 'partial', reviewed: '2026-12-08',
      gaps: [
        'What triggers Omnipotence and whose wish shapes it is not settled by the sources read.',
      ],
    },
    research: [
      'Resolved in pass 2: Narutopedia, with chapter footnotes, separates the Senrigan (far-sight, chapters 57 and 68) from the charm (an application of Omnipotence, chapter 75). Wikipedia had run them together.',
      'Narutopedia titles her article “Ada”, the official English spelling; added as an alias.',
      'Which Two Blue Vortex Shinju targeted her (Mamushi, per Wikipedia) is single-source.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'code',
    sections: [
      {
        dimension: 'background', title: 'Isshiki’s disciple',
        text: [
          p('Code is the last of Kara’s Inners and the one most devoted to Isshiki. He bears a White Karma of his own and was not at the final battle (chapter 55).'),
          p('He was a failed vessel: Isshiki could not be reborn through him, and his White Karma serves only as a weapon.', at(59)),
          p('Limiters placed by Amado hold his power back. Isshiki’s spirit appears to him, and Code vows to finish his master’s work (chapters 55–59).', at(59)),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'First strike', gate: at(67),
            text: [p('Code’s Claw Marks appear around Konoha. He attacks Kawaki and Boruto, then fights alongside the Momoshiki-possessed Boruto against Naruto before retreating (chapters 60–67).')],
          },
          {
            heading: 'Alone', gate: at(71),
            text: [p('He kidnaps Amado to force the removal of his limiters, but Daemon defeats him. Abandoned by Eida and Daemon, he vows revenge on all of them, the Hokage and the village (chapters 69–71).')],
          },
          {
            heading: 'The Ten-Tails', gate: at(75),
            text: [p('Alone, he binds the Ten-Tails and uses it to make an army of monsters (chapter 75).')],
          },
          {
            heading: 'Two Blue Vortex', gate: G.shinju,
            text: [
              p('His Claw Grimes swarm Konoha and turn the people they devour into trees. Boruto returns and drives him back with Uzuhiko (chapters 1–3).'),
              p('The Ten-Tails he bound grows into thinking beings — the Shinju — that no longer answer to him (chapters 4–8).'),
            ],
          },
          {
            heading: 'Sarada', gate: tbv(39),
            text: [
              p('Boruto finds Code’s mark on the tree Mamushi grew from and pulls him out with Uzuhiko; Code escapes (chapter 34).'),
              p('He carries Sarada off to the Shinju’s hideout, where he has to stop Hidari from killing her and fights him. Boruto follows; Sarada’s Ōhirume and Boruto’s Uzuhiko leave Code badly hurt, and the sources disagree about whether he survives (chapters 36–39).'),
            ],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities', gate: at(67),
        text: [
          p('His White Karma gives him great physical power. Claw Marks — black bands he leaves on places and things — let him teleport to wherever one is.'),
          p('With the Ten-Tails he makes the Claw Grimes, monsters that turn people into trees.', G.tbvStart),
        ],
      },
      {
        dimension: 'personality', title: 'Who he is', gate: at(59),
        text: [
          p('Code’s devotion to Isshiki is total. After his master’s death it turns into a grievance against everyone he blames: those who abandoned him, the Hokage and the village.'),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters', gate: G.shinju,
        text: [p('Code bridges the two parts of the series: Kara’s last survivor becomes, through the Ten-Tails he bound, the origin of Two Blue Vortex’s enemy.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', 55, '“Legacy” — the White Karma and the vow', VOL),
        ch('manga', [60, 67], 'Claw Marks; the first strike', { ...VOL, gate: at(67) }),
        ch('manga', [70, 71], 'Daemon defeats him', { ...VOL, gate: at(71) }),
        ch('manga', 75, '“The Domain of Gods” — the Ten-Tails bound', { ...VOL, gate: at(75) }),
        ch('tbv', [1, 4], 'The Claw Grimes; Uzuhiko; the Divine Tree beings', { ...VOL, gate: G.shinju }),
        ch('tbv', 34, '“Used to It” — pulled from the tree', { ...PARTIAL, gate: tbv(34) }),
        ch('tbv', [37, 39], 'Hidari; the combined attack', { ...PARTIAL, gate: tbv(39) }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'Chapter titles and summaries through chapter 75 and Two Blue Vortex 1–24', status: 'listed' },
      { source: 'wp-characters', covers: 'Failed vessel; White Karma as a weapon; the Ten-Tails turning on him', status: 'partial' },
      { source: 'ch39-reviews', covers: 'Chapter 39 and the disagreement over his fate', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Anime coverage of the Code arc’s opening episodes not compared.', 'His life before Kara is not known from the sources read.'],
    },
    research: ['Code’s fate after Two Blue Vortex chapter 39 is disputed between reviews; keep it open.'],
  },
];
