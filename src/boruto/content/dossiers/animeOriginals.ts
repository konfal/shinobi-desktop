import type { Dossier } from './schema.ts';
import { from, p, reading } from './kit.ts';

/**
 * The anime's own characters and squads. Research pass 12 (8 December 2026):
 * Narutopedia through its API (Deepa, Victor, Ōga, Kagura Karatachi, Tsubaki
 * Kurogane, Team 5, Denki Kaminarimon, Iwabee Yuino, and the School Trip,
 * Kara Actuation, Chūnin Re-Examination, Great Sea Battle of Kirigakure and
 * Labyrinth Game arc pages for their episode ranges).
 *
 * Everything here is anime material. Each paragraph is gated to the episode
 * its footnote names, or to the end of its arc when only the arc is known.
 * Victor is the exception: the manga has him too, so his anime story is
 * labelled and kept apart from the little the manga shows.
 */

/** Arc ends, from Narutopedia's arc pages. */
const ARC = {
  schoolTrip: { anime: 32 },
  karaActuation: { anime: 175 },
  ao: { anime: 187 },
  chuninReExam: { anime: 230 },
  seaBattle: { anime: 255 },
  labyrinth: { anime: 281 },
} as const;

export const animeOriginalDossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'deepa',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('An Inner of Kara who exists only in the anime, numbered VII, whose body Kara’s scientists modified like the others’. He kills on impulse, plays with the people he fights, eats what he kills, and thinks his carbon-hardened body is the most beautiful thing in the world.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'The Hashirama cell', gate: { anime: 166 },
            text: [
              p('When a sample of Hashirama Senju’s cells is stolen from Victor’s company, Deepa is sent after it. He slaughters looters for information, beats a team of Kumogakure jōnin without trying, and catches Team 7 — but Victor arrives and takes over the fight with the two jōnin, leaving Deepa the genin (episodes 162–166).'),
            ],
          },
          {
            heading: 'The puppet', gate: { anime: 169 },
            text: [p('Sent to the Land of Wind for one of Urashiki’s puppets, he beats Team 10 and Team Shinki, but Shinki destroys the puppet first (episode 169).')],
          },
          {
            heading: 'The tree', gate: ARC.karaActuation,
            text: [
              p('Victor grows his artificial tree early and without him. Deepa faces Boruto and Sarada at the site, then Mitsuki as well, and his carbon holds against everything until Boruto gets close with a new, compressed Rasengan. Deepa dies there.'),
            ],
          },
          {
            heading: 'After death', gate: ARC.ao,
            text: [p('Victor blames the whole affair on him. Jigen does not believe it, and has Deepa’s brain restored to question him — which is how Kara learns the traitor was Victor.')],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('He rearranges the carbon in his body so his skin turns dark, metallic and nearly unbreakable, his fingers into talons; Lightning Release, blades and even a Rasengan barely mark him (episodes 163–166).'),
          p('He can also shape raw carbon around him into barrages of projectiles, condensed enough to break Shinki’s Iron Sand wall, and as a last defence wrap himself in armour refined into diamond (episodes 166–175).'),
          p('He projects an image of himself to talk from afar, as Kara’s Inners do (episode 157).'),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Victor is his partner and his superior in the project, and the two despise each other.'),
          reading('He is Victor’s opposite: Victor hides behind a kindly public face, while Deepa does nothing to hide what he is.'),
        ],
      },
    ],
    references: {
      episodes: [
        { from: 157, to: 175, note: 'The Kara Actuation arc', treatment: 'original', status: 'partial', gate: ARC.karaActuation },
        { from: 176, to: 187, note: 'The Ao arc — his restored brain', treatment: 'expanded', status: 'partial', gate: ARC.ao },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Deepa (episodes 157–187) and the Kara Actuation arc page', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['The episode of his death is given by arc, not by episode.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'victor',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('In the manga, an aged Inner who attends Kara’s meetings by projection and keeps himself alive with a body that regenerates. The manga never names him; a V Jump profile calls him Victor (chapter 16).'),
          from('anime-expanded', 'The anime gives him a life: a war veteran who secretly took fragments of the great tree that died in the Fourth Shinobi World War and built a celebrated medical company in the Land of Valleys, presented as a gift to the sick.', { anime: 158 }),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'In the manga',
            text: [p('He appears only at Kara’s meetings before Kashin Koji kills him with a kunai and a fire that will not go out. The manga gives no reason.')],
          },
          {
            heading: 'The company', gate: { anime: 166 },
            text: [
              from('anime-only', 'When a research team goes missing he joins Team 7’s search, and quietly has the man they find killed when his body proves useless to him. When Deepa draws too much attention, Victor steps in himself and overwhelms Konohamaru and Mugino (episodes 158–166).'),
            ],
          },
          {
            heading: 'The tree', gate: ARC.karaActuation,
            text: [
              from('anime-only', 'With Hashirama’s cells he grows an artificial chakra tree, hiding the people it feeds on as patients in stasis and the truth from an inspecting daimyō behind genjutsu. Konohamaru, Mugino, Boruto and Sarada stop him; the tree is destroyed and so is his company.'),
            ],
          },
          {
            heading: 'Betrayal and death', gate: ARC.ao,
            text: [
              from('anime-only', 'He blames Deepa before Jigen and plans to steal the vessel for himself. Kara’s scientist warns him that the cursed seal keeping him alive is eating his body. Jigen, having learned the truth from Deepa’s restored brain, sends Kashin Koji to kill him.'),
            ],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('He regenerates, and can project himself to distant meetings (chapter 16).'),
          from('anime-only', 'In the anime he regrows limbs and even his head, pulls severed parts back with tendrils of blood, grows two extra giant arms that weave hand seals, and uses all five natures. He holds his own against Orochimaru (episodes 166–175).', ARC.karaActuation),
          from('anime-only', 'His life is held up by a cursed seal of his own making, and each regeneration costs him; overuse finally takes his right eye and leg for good (episode 179).', { anime: 179 }),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          from('anime-only', 'Deepa is his partner, whom he cannot control and finally blames. Jigen distrusts him from the start.', ARC.karaActuation),
          reading('In both versions he is the Inner who wants Kara’s power for himself.'),
        ],
      },
    ],
    references: {
      chapters: [{ series: 'manga', from: 16, note: 'The Inners meet', precision: 'chapter', status: 'partial' }],
      episodes: [
        { from: 157, to: 175, note: 'The Kara Actuation arc — his company and his tree', treatment: 'original', status: 'partial', gate: ARC.karaActuation },
        { from: 176, to: 187, note: 'The Ao arc — his death', treatment: 'expanded', status: 'partial', gate: ARC.ao },
      ],
      other: [{ work: 'V Jump, November 2019', note: 'The name Victor' }],
      differences: [
        p('The manga gives no reason for his death; the anime makes it Jigen’s order, after his betrayal.'),
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Victor (chapter 16; episodes 158–179) and the Kara Actuation arc page', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['The chapter in which Koji kills him is not pinned.'],
    },
    research: [
      'Narutopedia says both that the war cost him his leg and eye (Background, no footnote) and that his regeneration took them (episode 179). The app keeps the footnoted version.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'oga',
    sections: [
      {
        dimension: 'background', title: 'Who she is',
        text: [
          p('Kara’s eighth Inner, who exists only in the anime. Kara’s chief scientist augmented her brain — only her brain — to make her his research partner on the human heart. When the research stalled she tried to study Jigen’s heart; he called it treason and destroyed part of her brain before she escaped. Since then she has had no will to live (episode 281).'),
        ],
      },
      {
        dimension: 'biography', title: 'Her story',
        parts: [
          {
            heading: 'The abductions',
            text: [
              p('Having seen in Jigen how desire keeps a body alive, she abducts passengers from the Thunder Rail and puts them through experiments that force them to fight to survive — hoping that watching them will bring her own will back. The scale of it draws the Five Great Nations’ joint investigation team (episodes 280–281).'),
            ],
          },
          {
            heading: 'The labyrinth',
            text: [
              p('Boruto is among the captives. She hides among them as a young woman named Yatsume and speaks to them through an old man’s puppet, setting test after test. As Yatsume she saves Boruto when he nearly falls (episodes 274–281).'),
            ],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('She is no fighter, by her own account, but strong and quick: she holds Boruto and another captive up with one hand (episode 276). She channels Lightning Release into weapons (episode 278).'),
          p('Her real weapon is genjutsu: she holds whole groups in one seamless illusion, sustained through a scroll, while their bodies lie in suspended animation, and layers a new one over it whenever someone sees through it. She works a puppet from afar (episode 281).'),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around her',
        text: [
          p('Kara’s chief scientist was her partner. Jigen is the reason she is broken.'),
          reading('She considers herself better than the other Inners because she does not kill — a claim her experiments make hollow.'),
        ],
      },
    ],
    references: {
      episodes: [{ from: 274, to: 281, note: 'The Labyrinth Game arc', treatment: 'original', status: 'partial', gate: ARC.labyrinth }],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Ōga (episodes 276–281) and the Labyrinth Game arc page', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['How the labyrinth ends, and what becomes of her, was cut off in the article extract.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'kagura-karatachi',
    sections: [
      {
        dimension: 'background', title: 'The Fourth Mizukage’s grandson',
        text: [
          p('Grandson of Yagura, the Mizukage of the “Bloody Mist” years. People kept away from him, and for his safety he was raised in a small village outside Kirigakure, where he practised with his sword on a tree and pulled pranks until the other children let him play (episode 243).'),
          p('At the Academy, in his first sword training, he fell into a trance and killed classmates. It left him afraid of his own blade and convinced he was truly Yagura’s heir.', ARC.schoolTrip),
          p('He became a chūnin and the Sixth Mizukage’s aide. The Mizukage offers to make him his successor and gives him Hiramekarei, one of the Seven Swords (episode 28).'),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'The school trip',
            text: [
              p('He guides Boruto’s class through Kirigakure (episode 26). When Denki is kidnapped by Tsurushi, an old classmate, he helps the students free him, and his past comes out.'),
              p('Shizuma, who wants the Bloody Mist back, persuades him that the Fifth and Sixth Mizukage rule by assassination and makes him the figurehead of a coup. When the lie comes out he turns on Shizuma, and Boruto’s faith in him brings him back to himself (episodes 25–32).', ARC.schoolTrip),
            ],
          },
          {
            heading: 'Warden', gate: { anime: 244 },
            text: [
              p('Years later he is the warden of a top-level prison. When the Funato clan go to war with Kirigakure, he takes Hiramekarei and three swordsmen-prisoners bound by his cursed seals to help Team 7 and Team 5, and promises them a pardon. Before the battle he removes the seals so that his death would not kill them.'),
              p('Funamushi of the Funato wounds him mortally. He gives the swordsmen his signed request for their release, and dies asking his friends to protect the village.'),
            ],
          },
          {
            heading: 'What he left', gate: ARC.seaBattle,
            text: [
              p('He is buried under the tree he trained on as a boy. Kirigakure approves his petition and pardons the swordsmen, and the villagers he died for help the shinobi defend them.'),
            ],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('A prodigy with the sword who beats Boruto easily, and with Hiramekarei is thought able to beat the whole of the new Seven Swordsmen (episode 28).'),
          p('He raises a strong Water Release shield without a water source, and places and lifts cursed seals that restrict what a person can do (episode 244).', { anime: 244 }),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Boruto, who treats him as a friend rather than Yagura’s grandson, is the reason he finds himself.'),
          p('Chōjūrō, the Sixth Mizukage, is his mentor.', { anime: 66 }),
          p('Iwabee’s grandfather was killed by Yagura, and Iwabee says so to his face.', ARC.schoolTrip),
          reading('He is one of the anime’s clearest pictures of what the series is about: a child judged by an ancestor, freed by being seen as himself.'),
        ],
      },
    ],
    references: {
      episodes: [
        { from: 25, to: 32, note: 'The School Trip arc', treatment: 'original', status: 'listed', gate: ARC.schoolTrip },
        { from: 233, to: 255, note: 'The Great Sea Battle of Kirigakure arc — his death (episode 244)', treatment: 'original', status: 'partial', gate: ARC.seaBattle },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Kagura Karatachi (episodes 26, 28, 233–244) and the two arc pages', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['The years between the two arcs (his training under Chōjūrō) are summarised in a line.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'tsubaki-kurogane',
    sections: [
      {
        dimension: 'background', title: 'Who she is',
        text: [
          p('A samurai of the Land of Iron, trained by its general, Mifune. When Sumire leaves Team 15 for the Scientific Ninja Weapons Team, the Seventh Hokage asks the Land of Iron for a replacement, to bring samurai and shinobi closer, and Tsubaki is sent.'),
          p('She once beat a senior pupil, Sazanka, in a tournament; it set him on the road to becoming a criminal, and she still blames herself.', { anime: 231 }),
        ],
      },
      {
        dimension: 'biography', title: 'Her story',
        parts: [
          {
            heading: 'Team 15',
            text: [p('At first she finds Konoha undisciplined, and turns every mission into a contest with her teammates, which makes the team worse. She learns, rescuing Team 5 from bandits with Wasabi and Namida, that they win by working together.')],
          },
          {
            heading: 'The re-examination', gate: ARC.chuninReExam,
            text: [
              p('Though she is not a shinobi, she enters the second Chūnin Exam to prove a samurai’s worth. A letter calls her home to a leadership post, and she hears too late how her teammates feel about it. She reaches the final and loses to Denki, whose suit lets him knock her out (episodes 221–227).'),
            ],
          },
          {
            heading: 'Sazanka', gate: { anime: 231 },
            text: [p('Investigating attacks on merchants, she finds Sazanka among the bandits. She cannot draw her sword on him until her teammates make her face it.')],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('A quick-draw swordswoman who fights with blade and scabbard together and mixes in kicks and strikes without warning. Konoha rates her at chūnin level; she beats two criminals from the Bingo Book on her own (episode 221).'),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around her',
        text: [
          p('Wasabi and Namida are her teammates; she secretly loves fries. Denki is the rival who beat her.'),
          reading('She is the anime’s bridge between samurai and shinobi: a girl who arrives sure of her way and learns to fight as one of a team.'),
        ],
      },
    ],
    references: {
      episodes: [
        { from: 221, to: 230, note: 'The Chūnin Re-Examination arc', treatment: 'original', status: 'listed', gate: ARC.chuninReExam },
        { from: 231, note: 'Sazanka', treatment: 'original', status: 'partial', gate: { anime: 231 } },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Tsubaki Kurogane (episode 221 on) and the Chūnin Re-Examination arc page', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Whether she finally returns to the Land of Iron is not settled in the extract.'],
    },
    research: [
      'Narutopedia places her arrival in the Time Slip arc; the record opens at episode 221, her first footnoted episode. Her early Team 15 stories are therefore shown only from there.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'team-5',
    sections: [
      {
        dimension: 'history', title: 'Its missions',
        parts: [
          {
            heading: 'First steps',
            text: [p('Its first mission, from the Seventh Hokage himself, is farm work. Later it joins the hunt for the Byakuya Gang, and is suspended when Iwabee disobeys the order not to engage and Metal is hurt.')],
          },
          {
            heading: 'The Chūnin Exams', gate: { anime: 66 },
            text: [p('It is knocked out in the second round by Team Shinki’s Magnet Release. When Momoshiki attacks, Denki plots the arena’s escape routes and Iwabee leads spectators out.')],
          },
          {
            heading: 'Mitsuki’s disappearance', gate: { anime: 92 },
            text: [p('During the lockdown it patrols the village, then talks its way into the Hokage’s rescue party to help Team 7 at Iwagakure.')],
          },
          {
            heading: 'The re-examination', gate: ARC.chuninReExam,
            text: [p('Denki carries the team through the written test and reaches the final, which he wins; he is made a chūnin. Kawaki is attached to the team for a D-rank test of his own and sleeps through it.')],
          },
          {
            heading: 'Dotō Island', gate: ARC.seaBattle,
            text: [
              p('Its first B-rank mission takes it to a mine in the Land of Water with Katasuke’s new puppets — and into the Funato clan’s war on Kirigakure. It fights beside Team 7, Kagura and the swordsmen, sees Kagura die, and helps end the war (episodes 233–255).'),
              p('Denki, now a chūnin, captains the team, which becomes a squad of three.', { anime: 251 }),
            ],
          },
        ],
      },
      {
        dimension: 'relationships', title: 'Around it',
        text: [
          p('Udon was Konohamaru’s and Moegi’s childhood teammate, so the team grows up beside Team 7 and Team 10. Denki and Iwabee are Boruto’s Academy friends; Metal is Rock Lee’s son.'),
        ],
      },
    ],
    references: {
      episodes: [
        { from: 38, note: 'Team 5 formed', treatment: 'original', status: 'partial', gate: { anime: 38 } },
        { from: 57, to: 61, note: 'The exam rounds', treatment: 'expanded', status: 'listed', gate: { anime: 61 } },
        { from: 221, to: 230, note: 'The Chūnin Re-Examination arc', treatment: 'original', status: 'listed', gate: ARC.chuninReExam },
        { from: 233, to: 255, note: 'The Great Sea Battle of Kirigakure arc', treatment: 'original', status: 'partial', gate: ARC.seaBattle },
      ],
      differences: [p('The squad belongs to the anime and the novels; in the manga Metal Lee has other teammates.')],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Team 5, Denki and Iwabee, and the arc pages', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['The Byakuya Gang arc is not dated to episodes.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'denki-kaminarimon',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('The shy heir to the Kaminarimon Company, small for his age and easily bullied, who wants to stand up to his father and choose his own path. Boruto stands up for him on the first day, and they become friends (episode 1).'),
          p('Something possessed him then: the bullied boy’s anger, which Boruto helps him let go of.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'The Academy and Team 5', gate: { anime: 38 },
            text: [p('He struggles with the basics until his friends help him through, then joins Team 5 under Udon with Iwabee and Metal Lee.')],
          },
          {
            heading: 'The re-examination', gate: ARC.chuninReExam,
            text: [
              p('Knowing he cannot match the other finalists in a straight fight, he builds a Lightning Release suit with a motion sensor that reads attacks before they land. He beats Tsubaki in the final and is made a chūnin (episodes 221–227).'),
            ],
          },
          {
            heading: 'Dotō Island', gate: ARC.seaBattle,
            text: [p('On Team 5’s first B-rank mission he keeps their crippled ship running, pilots the boat that carries everyone to the final battle, and holds his own in close combat against the swordsman Kyohō (episodes 233–255).')],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('Small chakra reserves, but a sharp mind: he runs his team’s missions from a laptop, keeps files on other shinobi, maps routes and hacks systems when he must (episode 62).'),
          p('He uses sealing techniques together with others to bind a target (episode 37), and Lightning Release to strengthen and paralyse (episode 226).'),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Boruto is his first friend; Iwabee, who once bullied him, becomes his closest one.'),
          p('Katasuke lets him use the lab for his suit.', { anime: 226 }),
          reading('He is the anime’s picture of a new kind of shinobi, who wins with engineering rather than chakra.'),
        ],
      },
    ],
    references: {
      episodes: [
        { from: 1, note: 'Boruto steps in for him', treatment: 'original', status: 'listed', gate: { anime: 1 } },
        { from: 221, to: 230, note: 'The Chūnin Re-Examination arc', treatment: 'original', status: 'listed', gate: ARC.chuninReExam },
        { from: 233, to: 255, note: 'The Great Sea Battle of Kirigakure arc', treatment: 'original', status: 'partial', gate: ARC.seaBattle },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Denki Kaminarimon (episodes 1–251)', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['What possessed him in episode 1 (Narutopedia names it Nue) is not explained here.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'iwabee-yuino',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('Held back twice, he is older and bigger than his classmates and the best of them at anything physical. He resents Boruto as a privileged Hokage’s son until their fight; after that he is loyal to his friends and works, with help, at the studies he used to skip (episodes 2–16).'),
          p('He has an older grievance too: his grandfather was killed by Yagura of Kirigakure, and he distrusts the Mist for it.', ARC.schoolTrip),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'Team 5', gate: { anime: 38 },
            text: [p('After graduation he joins Udon’s Team 5 with Denki and Metal Lee. His disobedience gets the team suspended during the Byakuya Gang affair.')],
          },
          {
            heading: 'Medical training', gate: { anime: 152 },
            text: [p('When every team is required to have a medical-nin, he takes the training, and shows a gift for it.')],
          },
          {
            heading: 'The Mist again', gate: { anime: 238 },
            text: [p('Fighting alongside Kirigakure’s shinobi against the Funato, he comes to accept that the village has really changed.')],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('Strong in close combat, with heavy kicks and throws (episode 5), and a staff that hides a sword (episode 30).'),
          p('Earth Release is his element: walls, weapons, and even huge likenesses of people (episode 114), raised without earth to start from (episode 236).'),
          p('He has learned basic maintenance on Denki’s machines (episode 232), and cooks well.'),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Boruto, his rival turned friend; Denki, whom he once bullied and now protects; Metal Lee, his teammate. He admires Naruto above all shinobi, for rising from nothing.'),
        ],
      },
    ],
    references: {
      episodes: [
        { from: 2, note: 'He fights Boruto', treatment: 'original', status: 'listed', gate: { anime: 2 } },
        { from: 25, to: 32, note: 'The School Trip arc', treatment: 'original', status: 'listed', gate: ARC.schoolTrip },
        { from: 233, to: 255, note: 'The Great Sea Battle of Kirigakure arc', treatment: 'original', status: 'partial', gate: ARC.seaBattle },
      ],
    },
    provenance: [{ source: 'narutopedia-api', covers: 'Iwabee Yuino (episodes 2–251)', status: 'partial' }],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['His part in the Funato war is summarised in a line.'],
    },
  },
];

