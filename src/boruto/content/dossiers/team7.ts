import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv } from './kit.ts';

/**
 * Sarada and Mitsuki. Research pass 4 (8 December 2026): Narutopedia's
 * footnoted article wikitext (through its API), cross-checked against the
 * Chronicle's chapter-checked accounts. Chapter numbers come from those
 * footnotes, so they are `partial`; anime-only material is marked as such.
 */

const PARTIAL = { status: 'partial' as const };

export const team7Dossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'sarada-uchiha',
    sections: [
      {
        dimension: 'background', title: 'Daughter of the Uchiha',
        text: [
          p('Sarada is the only child of Sasuke and Sakura Uchiha, and the first Uchiha born since the clan was massacred. She was born while her mother travelled with her father, in one of Orochimaru’s old hideouts, and grew up in Konoha with Sakura while Sasuke stayed away on a long mission.'),
          p('He was gone so long that she did not know what he looked like. Who her father is, and whether he cares about her and her mother, is the question her childhood turns on.'),
        ],
      },
      {
        dimension: 'biography', title: 'Her story so far',
        parts: [
          {
            heading: 'Finding her father',
            text: [
              p('Before the series begins she goes looking for Sasuke herself. She meets him, awakens her Sharingan, and, encouraged by Naruto, sets herself a goal: to become Hokage.'),
            ],
          },
          {
            heading: 'Team 7 and the exams', gate: G.momoshiki,
            text: [
              p('With Boruto and Mitsuki she joins Konohamaru’s Team 7. In the Chūnin Exam finals she wins her first match with a single punch; the Ōtsutsuki attack stops the tournament before her semi-final.'),
            ],
          },
          {
            heading: 'Boro', gate: at(43, 220),
            text: [
              p('Inside Kara’s hidden dimension, while Boro keeps regenerating, she works out where his regeneration core is and judges that her Chidori can reach it. She strikes faster than he can react and breaks it (chapters 41–42).'),
            ],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [
              p('When Kawaki seals Naruto and Hinata away, she confronts him herself, though no one in Konoha can stop him. Then Eida’s Omnipotence rewrites what nearly everyone remembers of Boruto and Kawaki. Sarada is one of the few left untouched, and with Sumire she works out what has happened.'),
            ],
          },
          {
            heading: 'Three years later', gate: G.tbvStart,
            text: [
              p('Three years on she still argues Boruto’s side to Shikamaru, now the Eighth Hokage, and tells him that her model is Naruto, not him. When Code’s Claw Grimes attack, Code comes for Boruto’s friends to draw him out, and Boruto returns just in time to protect her.'),
              p('Boruto later tells her that Sasuke fell victim to the Claw Grimes.', tbv(8)),
              p('Hidari, a Shinju grown from Sasuke’s chakra, comes for her and turns her father’s own Chidori on her. She holds her own until he subdues her, and Boruto’s arrival stops Hidari from consuming her (chapters 10–12).', tbv(12)),
            ],
          },
          {
            heading: 'The Mangekyō', gate: tbv(24),
            text: [
              p('In the Land of Wind Ryū captures her team, strikes down Yodo and tries to force Sarada to finish her. At that moment her grief over Boruto since the memory swap breaks through: she awakens the Mangekyō Sharingan, and its power, Ōhirume, defeats Ryū (chapters 20–21).'),
              p('Afterwards she makes peace with Sumire, calling her by her name for the first time instead of “Class Rep”.', tbv(25)),
            ],
          },
          {
            heading: 'The cost', gate: tbv(34),
            text: [
              p('Against Mamushi’s swarm she promises to bring down the last fifty copies with Ōhirume, but faints from overusing her eyes before the finishing move. Himawari heals her eyes; in hospital Sakura confirms her sight has weakened, and she needs stronger glasses (chapters 31–34).'),
            ],
          },
          {
            heading: 'Bait for Code', gate: tbv(39),
            text: [
              p('Boruto warns her that Code means to use her against him and gives her his marked pins. Taken to the Shinju’s hideout, she finds Hidari trying to devour her and Code fighting him off. When Boruto arrives she insists they finish Code now, having saved her chakra for Ōhirume; her Ōhirume and his Uzuhiko strike Code down (chapters 35–39).'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who she is',
        text: [
          p('Clever, independent and quick-tempered: when she is angry she shouts her mother’s “Shannarō!”. She is kind and brave, says what she thinks, and stands up for her friends.'),
          p('Her worry for the people she loves can override her judgment, as when she faces Kawaki at full power rather than stand back.', G.omnipotence),
          reading('Her early story is about an absent father; the later one is about trusting what she knows over what everyone else remembers.', G.omnipotence),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities and fighting style',
        text: [
          p('Talented at ninjutsu and taijutsu, with her mother’s strength and a speciality in shurikenjutsu. She uses Fire and Lightning Release, including her father’s Chidori.'),
          p('Her Sharingan reads and dispels genjutsu. By the fight with Boro it has three tomoe, and focused it works like a microscope.', at(43, 220)),
          p('Her Mangekyō Sharingan has a sunburst pattern of eight triangles and gives her Ōhirume. Using it too much leaves her unconscious and damages her sight.', tbv(34)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around her',
        text: [
          p('Sakura raised her alone for years, and the two are close. Sasuke becomes a father she admires; she learns his Chidori. Naruto is her model of what a Hokage should be.'),
          p('Boruto was her first friend and is her constant sparring partner. Chōchō and Sumire are her close friends, and Mitsuki her teammate.'),
          p('After Omnipotence she trusts Boruto when the village does not. Sumire is the one other person who sees the truth with her.', G.omnipotence),
        ],
      },
      {
        dimension: 'significance', title: 'Why she matters',
        text: [
          p('Sarada carries the Uchiha name into the new generation, and with it the series’ question of what makes a Hokage.'),
          reading('After Omnipotence she is the story’s witness: one of the very few who remembers Boruto as he was.', G.omnipotence),
        ],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(39),
        text: [p('How much more use of the Mangekyō her eyes can take is not settled by chapter 39.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [41, 42], 'Boro’s core and her Chidori', { ...PARTIAL, gate: at(43, 220) }),
        ch('tbv', [10, 12], 'Hidari', { ...PARTIAL, gate: tbv(12) }),
        ch('tbv', [20, 21], 'The Mangekyō; Ryū', { ...PARTIAL, gate: tbv(24) }),
        ch('tbv', 31, 'Against the Mamushi copies', { ...PARTIAL, gate: tbv(34) }),
        ch('tbv', 39, 'Code', { ...PARTIAL, gate: tbv(39) }),
      ],
      other: [
        { work: 'Naruto Gaiden: The Seventh Hokage and the Scarlet Spring', note: 'Her birth, her search for Sasuke and her first Sharingan.' },
        { work: 'Boruto: Naruto the Movie', note: 'Her family before Team 7’s first exam.' },
      ],
      differences: [from('anime', 'In the anime the exam finals go further and she fights a semi-final; in the manga the tournament stops before hers.', { anime: 66 })],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Background, abilities and her story from the exams to Two Blue Vortex 39 (chapters 41–42; Two Blue Vortex 10–12, 20–21, 31, 39)', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'Anime-only arcs (the Sarada Uchiha arc, Mitsuki’s disappearance, Deepa) are not written up.',
        'Appearance, and how it changes after the time skip, not written.',
      ],
    },
    research: [
      'Narutopedia dates her Mangekyō to Two Blue Vortex 20; the catalogue reveals it at 24, the end of the Land of Wind story, to stay safe.',
      'Which exact chapter Boruto tells her about Sasuke’s fate is not footnoted; gated at Two Blue Vortex 8.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'mitsuki',
    sections: [
      {
        dimension: 'background', title: 'Orochimaru’s child',
        text: [
          p('Mitsuki is Orochimaru’s child. Orochimaru wanted him to find a path of his own, and Mitsuki took it: he left his parent and came to Konoha, where Naruto accepted him without prejudice and kept his origin quiet.'),
          p('He was made rather than born: a modified clone of Orochimaru, grown in a laboratory (chapter 25).', at(25, 85)),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'Team 7 and the exams', gate: G.momoshiki,
            text: [
              p('He joins Konohamaru’s Team 7 with Boruto and Sarada. In the Chūnin Exam finals he beats his first opponent easily; the Ōtsutsuki attack stops the tournament before his semi-final.'),
              from('anime', 'In the anime, as he moves to help Boruto during the attack, Urashiki takes his sage chakra and leaves him unconscious.', { anime: 66 }),
            ],
          },
          {
            heading: 'Gone, and back', gate: { anime: 92 },
            text: [from('anime-only', 'In the anime he leaves the village, and Boruto and Sarada go after him; he comes back to Team 7 at the end of that arc.')],
          },
          {
            heading: 'Kara', gate: at(43, 220),
            text: [
              p('He goes with Boruto, Sarada and Kawaki into Kara’s hidden dimension to free Naruto, fights Boro beside them, and is knocked down before Boruto ends the fight.'),
            ],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [
              p('When Kawaki seals Naruto and Hinata away and tries to kill Boruto again, Mitsuki goes after Kawaki to kill him. Then Eida’s Omnipotence rewrites his memory: believing Boruto betrayed the Seventh, he turns his Sage Mode on his friend.'),
            ],
          },
          {
            heading: 'Three years later', gate: tbv(6),
            text: [
              p('Three years on he follows Kawaki as he once followed Boruto, and wonders whether Kawaki really is the sun to his moon. When Boruto returns, Mitsuki knocks Kawaki out with his venom so the two cannot clash, and attacks Boruto himself.'),
              p('When Boruto is captured, Shikamaru secretly gives Mitsuki the code to his cuffs. Mitsuki pretends to attack Boruto, frees him, and apologises for his “mistake” (chapters 13–16).', tbv(16)),
            ],
          },
          {
            heading: 'The Land of Wind', gate: tbv(24),
            text: [
              p('Sent with Sarada and Konohamaru after Ryū and Matsuri, he enters Sage Mode and pins Ryū with his chakra snakes, which break through Ryū’s Iron Sand. When Jura appears he recognises him at once as the Shinju’s leader (chapters 20–24).'),
            ],
          },
          {
            heading: 'The inquiry', gate: tbv(27),
            text: [
              p('Lord Kobu works out that Boruto’s cuffs were opened on purpose and presses Mitsuki to name who gave him the code. Konohamaru takes the blame to protect Shikamaru, but Kobu sees through it (chapters 26–27).'),
              p('He then fights Mamushi’s swarm with the secret team of those who accept Boruto as an ally.', tbv(33)),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [
          p('Calm, polite and frank, he does things at his own pace and says plainly what he thinks. He is devoted to Boruto and never hesitates to go to his teammates when they are in danger.'),
          reading('His story keeps returning to identity: whether a person made in a laboratory can choose who he is, and whose light he follows.'),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities and fighting style',
        text: [
          p('A gifted fighter with very large chakra reserves. His Soft Physique Modification lets him stretch and twist his body. He summons snakes, uses Wind and Lightning Release, and is a skilled sensor.'),
          p('A snake taught a scent can track a target for him (chapter 15).', G.mujina),
          p('He can see infrared and hear low-frequency sound (chapter 18).', at(18)),
          p('Through Sage Transformation he enters Sage Mode: a cyan shroud of chakra snakes surrounds him and a horn grows from his forehead.', at(80, 58)),
          p('Three years later his body can hold Sage Mode through long fights, and his snakes’ venom can put Kawaki down with one bite.', tbv(6)),
          from('anime', 'In the anime, holding the form too long breaks down his cells and damages his organs.', { anime: 167 }),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Orochimaru is the parent he chose to leave. Boruto is the friend he chose to follow, and Sarada his teammate.'),
          p('After Omnipotence, Kawaki takes Boruto’s place in his loyalty, and Boruto becomes the enemy he hunts.', G.omnipotence),
          p('Shikamaru trusts him enough to make him part of the secret plan to free Boruto.', tbv(16)),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters',
        text: [
          reading('Mitsuki is where Omnipotence cuts deepest: the friend most devoted to Boruto becomes his most determined hunter.', G.omnipotence),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', 15, 'A snake that tracks a scent', { ...PARTIAL, gate: G.mujina }),
        ch('manga', 18, 'Infrared sight', { ...PARTIAL, gate: at(18) }),
        ch('manga', 25, 'A modified clone of Orochimaru', { ...PARTIAL, gate: at(25) }),
        ch('tbv', 6, 'Venom; Sage Mode held longer', { ...PARTIAL, gate: tbv(6) }),
        ch('tbv', [13, 16], 'Freeing Boruto', { ...PARTIAL, gate: tbv(16) }),
        ch('tbv', 20, 'His snakes break Ryū’s Iron Sand', { ...PARTIAL, gate: tbv(24) }),
        ch('tbv', [26, 27], 'Kobu’s questions', { ...PARTIAL, gate: tbv(27) }),
      ],
      episodes: [
        { from: 72, to: 92, note: 'Mitsuki’s Disappearance', treatment: 'original', status: 'listed', gate: { anime: 92 } },
        { from: 167, note: 'What Sage Mode costs his body', treatment: 'original', status: 'partial', gate: { anime: 167 } },
      ],
      other: [{ work: 'Naruto Gaiden: The Road Illuminated by the Full Moon', note: 'How he left Orochimaru and mastered Sage Transformation.' }],
      differences: [from('anime', 'In the anime the exam finals go further and he fights a semi-final; in the manga the tournament stops before his.', { anime: 66 })],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Origin, body and techniques, and his story from the exams to Two Blue Vortex 33 (chapters 15, 18, 25; Two Blue Vortex 6, 15, 20)', status: 'partial' },
      { source: 'wp-episodes', covers: 'Episodes 72–92: his disappearance', status: 'listed' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'The anime’s long Mitsuki arcs (his disappearance, Ryūchi Cave) are summarised, not written up.',
        'Whether his memories of Boruto are ever set right is not covered.',
      ],
    },
    research: [
      'His Sage Mode in the manga is first clear in the Omnipotence chapters; earlier manga uses are not footnoted.',
      'Narutopedia’s footnotes for his anime material are mostly per episode and not all were followed.',
    ],
  },
];
