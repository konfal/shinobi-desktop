import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv } from './kit.ts';

/**
 * Sumire, Shikamaru and Konohamaru: the people who keep Konoha running while
 * Boruto is a fugitive. Research pass 5 (8 December 2026): Narutopedia's
 * footnoted article wikitext through its API, read against the Chronicle's
 * accounts. Footnoted chapters are `partial`; anime-only material is marked.
 */

const PARTIAL = { status: 'partial' as const };

export const konohaDossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'sumire-kakei',
    sections: [
      {
        dimension: 'background', title: 'The class representative',
        text: [
          p('Sumire was the quiet, dutiful representative of Boruto’s Academy class.'),
          p('After graduation she joins Team 15 with Wasabi and Namida.', at(1, 38)),
          from('anime-only', 'In the anime her real name is Sumire Shigaraki. Her family belonged to Danzō’s Root and was shunned when it was exposed; her father raised her for revenge and put a summoning seal for the creature Nue on her back. The friendships of her Academy class, and Boruto’s refusal to give up on her, bring her to turn herself in.', { anime: 14 }),
        ],
      },
      {
        dimension: 'biography', title: 'Her story so far',
        parts: [
          {
            heading: 'The science team', gate: at(19),
            text: [p('When she could have entered the Chūnin Exams, she joins the Scientific Ninja Weapons Team instead and becomes one of Katasuke’s best workers (chapter 19).')],
          },
          {
            heading: 'Amado’s assistant', gate: at(59),
            text: [p('After the battle with Isshiki she is made Amado’s assistant, watching the defector closely and doubting his promises.')],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [
              p('She sits in on Team 7’s briefing about Eida and keeps Delta in check with her shutdown command. When Omnipotence rewrites everyone’s memories of Boruto and Kawaki, Sumire and Sarada are the only ones in Konoha left untouched, and they find each other over the mind-link.'),
            ],
          },
          {
            heading: 'Three years later', gate: tbv(16),
            text: [
              p('She still works beside Amado, who works out on his own that his memories were altered. She fights Hidari beside Sarada and Boruto, and with Sarada she presses Shikamaru about Boruto’s interrogation.'),
            ],
          },
          {
            heading: 'Rivals, and friends', gate: tbv(25),
            text: [p('Sarada apologises for having overlooked Sumire’s feelings for Boruto and calls her by her name for the first time instead of “Class Rep”. The two agree to an open, friendly rivalry.')],
          },
          {
            heading: 'Against Mamushi', gate: tbv(33),
            text: [
              p('Eida concludes that Sumire and Sarada were never under her charm at all: without knowing it, she wanted friends who liked her for herself.'),
              p('Boruto asks Sumire to repair and upgrade Sasuke’s sword with plans drawn from Kashin Koji’s foresight, designs she would have invented herself one day. She joins the secret team that accepts Boruto as an ally and returns the sword before Mamushi attacks.'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who she is',
        text: [
          p('Kind, methodical and observant. She grows from a meek girl into a calm, confident scientist who says what she thinks, and blushes when her feelings for Boruto come up.'),
          reading('Her arc is about choosing her own life over the one prepared for her, first a family’s revenge, later the lie everyone else believes.', G.omnipotence),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('A capable kunoichi, fast and stealthy, who uses Water Release and shurikenjutsu. Her real strength is her mind: she is one of the science team’s most valued workers and skilled at general medical care.'),
          from('anime', 'In the anime she can still summon Nue, now small enough to keep as a pet, through a remnant of the seal on her palm.', { anime: 34 }),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around her',
        text: [
          p('Boruto, who reached out to her when she was at her lowest, is the boy she likes. Wasabi and Namida are her teammates; Sarada becomes her closest friend and her rival.'),
          p('Katasuke and then Amado are the scientists she works under.', at(59)),
        ],
      },
      {
        dimension: 'significance', title: 'Why she matters',
        text: [reading('Sarada keeps the truth about Boruto alive in the open; Sumire keeps it alive in the lab, close to the people who might confirm it.', tbv(16))],
      },
    ],
    references: {
      chapters: [
        ch('manga', 19, 'The science team; a new look', { ...PARTIAL, gate: at(19) }),
        ch('tbv', 25, '“Sumire”, not “Class Rep”', { ...PARTIAL, gate: tbv(25) }),
        ch('tbv', 28, 'The sword upgraded', { ...PARTIAL, gate: tbv(28) }),
      ],
      episodes: [{ from: 1, to: 15, note: 'The Nue arc: her past and her surrender', treatment: 'original', status: 'partial', gate: { anime: 15 } }],
      differences: [from('anime', 'Her Root past and the Nue story belong to the anime; the manga introduces her as a classmate and Team 15 member.', { anime: 14 })],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'Her anime origin (episodes 12–14), her science work (chapter 19), Omnipotence and Two Blue Vortex to the Mamushi attack', status: 'partial' },
    ],
    review: {
      completeness: 'partial', reviewed: '2026-12-08',
      gaps: ['The anime’s Jūgo arc and her time with Kawaki in the lab are not written up.', 'Chapter numbers in Two Blue Vortex are mostly not footnoted.'],
    },
    research: ['Whether the manga ever shows Nue is not established by the pages read; the dossier keeps Nue to the anime.'],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'shikamaru-nara',
    sections: [
      {
        dimension: 'background', title: 'The Hokage’s right hand',
        text: [p('Naruto’s friend since the Academy and the strategist of his generation. In the Boruto era he is the Seventh Hokage’s advisor, taking on paperwork so Naruto can see his family, and Shikadai’s father.')],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'The exams', gate: G.momoshiki,
            text: [p('He designs the exams’ first stage and bets Naruto on whose son will win. When Momoshiki and Kinshiki attack the finals, his shadow fails to hold them, and he sees the rescue team off.')],
          },
          {
            heading: 'Distrust of Kawaki', gate: G.kawaki,
            text: [
              p('When Kawaki wakes in Konoha and tries to run, Shikamaru pins him with his shadow. From the start he argues that keeping a Kara vessel in the Hokage’s home is too risky.'),
              p('When Jigen takes Naruto away, Shikamaru detains Kawaki behind a barrier and interrogates him, saying openly that he never trusted him.', at(43, 205)),
            ],
          },
          {
            heading: 'Amado', gate: at(47, 220),
            text: [p('Amado defects by holding Shikadai hostage with a bomb, and Shikamaru only calms down when Amado admits it was a bluff. During Isshiki’s attack he directs Konoha’s forces from a shelter where Kawaki is hidden.')],
          },
          {
            heading: 'Code’s hostage', gate: at(67),
            text: [p('Going with Naruto to bring Kawaki back from Code, he is taken hostage, and watches Boruto let Kawaki strike him down.')],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [p('He handles Eida’s arrival with care, paralysing her with his shadow while warning everyone off her charm. When Kawaki seals Naruto and Hinata away he declares that Kawaki will be treated as Konoha’s enemy if he does not surrender. Then Omnipotence rewrites his memory too.')],
          },
          {
            heading: 'Acting Eighth Hokage', gate: tbv(16),
            text: [
              p('Three years on he governs as the Eighth Hokage, under pressure from the elders to take the post for good. Noticing that Amado doubts his own memories, he works out alone that his memories cannot be trusted.'),
              p('With Boruto captured, he decides to trust him, secretly gives Mitsuki the code to Boruto’s cuffs, and lets him escape (chapters 13–16).'),
            ],
          },
          {
            heading: 'Koji’s ally', gate: tbv(24),
            text: [p('Through Eida he confirms that Boruto’s hidden ally is Kashin Koji, who leaves him a toad for contact. On Koji’s intelligence he sends Team 7 to the Land of Wind and tells Konohamaru to use Matsuri’s feelings for him.')],
          },
          {
            heading: 'The court closes in', gate: tbv(38),
            text: [
              p('The elders and the Fire Daimyō’s advisor Kobu sit in judgment of him. Koji warns him beforehand and helps him survive the first round. Shikamaru admits to Konohamaru that he freed Boruto.'),
              p('When Mamushi attacks he coordinates the secret team through Inojin’s mind link, leading the copies to Eida so they can be destroyed together. Kobu, with Nishi’s evidence of the torn notebook page, finally has proof against him (chapters 26–38).'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [
          p('Lazy in manner, careful in judgment: Shikamaru plans for the worst and does not trust easily, but he acts once he has decided.'),
          reading('Two Blue Vortex turns his caution into its own kind of courage: the man in charge of hunting Boruto secretly risks his office to help him.', tbv(16)),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [p('A master of his clan’s shadow techniques, from the Shadow Paralysis to long-range binding, and above all a strategist. He leads by coordinating others, often through Ino’s or Inojin’s mind links.')],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Naruto is his closest friend, whose burden he shares. Shikadai is his son and Mirai his student.'),
          p('Kashin Koji becomes his secret source; Konohamaru and Mitsuki the people he trusts with the truth about Boruto. Kobu is the adversary who wants him gone.', tbv(38)),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters',
        text: [reading('With Naruto sealed away, Shikamaru is the one who has to choose between what he remembers and what he can work out, and his choice keeps Boruto free.', tbv(16))],
      },
      {
        dimension: 'mysteries', title: 'Still unresolved', gate: tbv(39),
        text: [p('Whether the Fire Daimyō removes him as Hokage on Kobu’s evidence is not settled by chapter 39.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [5, 10], 'The exams and the attack', { precision: 'volume', gate: G.momoshiki }),
        ch('tbv', [13, 16], 'Boruto’s interrogation and escape', { ...PARTIAL, gate: tbv(16) }),
        ch('tbv', [26, 27], 'Kobu’s inquiry', { ...PARTIAL, gate: tbv(27) }),
        ch('tbv', [28, 33], 'Directing the fight against Mamushi', { ...PARTIAL, gate: tbv(33) }),
      ],
      other: [{ work: 'Shikamaru Hiden and Shikamaru Shinden', note: 'His work as Naruto’s advisor and his ties to the Fire Daimyō, in the novels.' }],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'His Boruto-era story from the exams to Two Blue Vortex 38', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['His anime-only work (the Kara Actuation investigations, the second Chūnin Exam) is not written up.', 'Few Two Blue Vortex chapter numbers are footnoted.'],
    },
    research: ['The torn notebook page that convicts him: Narutopedia places it after the Mamushi attack; the exact chapter (around 37–38) is not footnoted.'],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'konohamaru-sarutobi',
    sections: [
      {
        dimension: 'background', title: 'The Third’s grandson',
        text: [
          p('Grandson of the Third Hokage, Konohamaru grew up resenting being known only as “the Hokage’s grandson” and took Naruto as his rival and model. Naruto taught him the Rasengan.'),
          p('Now one of Konoha’s top jōnin, he leads Team 7 and is moved to teach Naruto’s son as Naruto once taught him.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'Leading Team 7', gate: G.mujina,
            text: [p('He coaches his team through earpieces on their missions, and introduces Boruto to Tento Madoka, the Fire Daimyō’s son (chapter 13).')],
          },
          {
            heading: 'Ao and Koji', gate: G.kara,
            text: [p('Investigating a crashed airship with Mugino, he is caught by Ao. When Kashin Koji appears and traps the team in a seal, a counter-seal on Konohamaru’s chest frees him to fight Koji alone (chapter 23).')],
          },
          {
            heading: 'Kara comes to Konoha', gate: G.isshikiEnd,
            text: [p('Jigen disables him in moments, and later he is among the first to face Isshiki and is beaten at once, saved by Naruto’s arrival.')],
          },
          {
            heading: 'Omnipotence', gate: G.omnipotence,
            text: [p('Eida’s charm floors him the moment he sees her. After Omnipotence he believes, like almost everyone, that Boruto attacked the Seventh, and grows hard-headed whenever Boruto is mentioned.')],
          },
          {
            heading: 'Three years later', gate: tbv(16),
            text: [p('He leads the defence when Hidari comes for Sarada. Boruto explains that Hidari was made from Sasuke, which is what the Shinju did to Moegi, and Konohamaru fights beside him, then still puts chakra-suppressing cuffs on him as a wanted man.')],
          },
          {
            heading: 'Matsuri', gate: tbv(25),
            text: [
              p('Sent to the Land of Wind, he follows Shikamaru’s plan and plays on Matsuri’s feelings for him. When she sees she cannot have him and her tears give her away, he asks to hold her hand and strikes; Boruto finishes her. Her Thorn Soul Bulb frees Moegi (chapters 20–25).'),
              p('After Boruto saves his life against Matsuri, he stops treating Boruto as an enemy.'),
            ],
          },
          {
            heading: 'Taking the blame', gate: tbv(27),
            text: [p('When Kobu presses Mitsuki over Boruto’s escape, Konohamaru claims he forgot to lock the cuffs, to shield Shikamaru, and admits to Kobu that he no longer sees Boruto as an enemy. Kobu sees through the lie (chapters 26–27).')],
          },
        ],
      },
      {
        dimension: 'personality', title: 'Who he is',
        text: [
          p('Warm and devoted to his students, Boruto above all, who calls him “big brother”. He has carried Naruto’s idea of the Will of Fire into adulthood.'),
          p('His feelings for Moegi, which he keeps behind his duty, are what make him hesitate against Matsuri.', tbv(24)),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('A gifted jōnin of the Sarutobi clan. He uses Fire and Wind Release, expands his Rasengan with wind, summons toads, and is skilled at sealing techniques.'),
          p('He can wrap his Rasengan in a wind barrier strong enough to stop Hidari’s Chidori, and later forms a Rasengan in each hand, enough to badly hurt a Shinju.', tbv(24)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Naruto is his rival and model, and Boruto, Sarada and Mitsuki his students. Moegi and Udon were his childhood teammates.'),
          p('Shikamaru, who confides that he freed Boruto, asks for his help in protecting Boruto and his allies.', tbv(33)),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters',
        text: [reading('Konohamaru stands for how Omnipotence worked on good people: Boruto’s most loving teacher turned against him, then won back by what Boruto did rather than what anyone told him.', tbv(25))],
      },
    ],
    references: {
      chapters: [
        ch('manga', 13, 'Tento introduced', { ...PARTIAL, gate: G.mujina }),
        ch('manga', 23, 'The counter-seal against Koji', { ...PARTIAL, gate: G.kara }),
        ch('tbv', [11, 12], 'Wind barrier against Hidari', { ...PARTIAL, gate: tbv(12) }),
        ch('tbv', 20, 'A Rasengan in each hand', { ...PARTIAL, gate: tbv(24) }),
        ch('tbv', [26, 27], 'Taking the blame', { ...PARTIAL, gate: tbv(27) }),
      ],
      other: [{ work: 'Boruto: Naruto the Movie', note: 'His joy at teaching Naruto’s son.' }],
    },
    provenance: [
      { source: 'narutopedia-api', covers: 'His abilities (chapters 1, 23; Two Blue Vortex 11–12, 20) and his story to Two Blue Vortex 27', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Anime-only missions (Hyōgo, the Jūgo arc) are not written up.'],
    },
    research: ['The chapter in which Konohamaru stops treating Boruto as an enemy is not footnoted; it is placed after Matsuri’s defeat.'],
  },
];
