import type { Dossier } from './schema.ts';
import { G, at, ch, from, p, reading, tbv } from './kit.ts';

/**
 * Kara and Ōtsutsuki dossiers. Research pass 2 (8 December 2026): the
 * Chronicle's chapter-checked accounts, cross-checked against Narutopedia's
 * article wikitext (read through its MediaWiki API; most claims there carry a
 * footnote with the chapter or episode) and Wikipedia's character list.
 * The manga and anime were not read directly. A point that rests on a
 * Narutopedia footnote alone is referenced `partial`.
 */

const VOL = { precision: 'volume' as const };
const PARTIAL = { status: 'partial' as const };

export const karaDossiers: Dossier[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'kashin-koji',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('A masked Inner of Kara who fights with toads, fire and sage techniques, and who seems, from his first appearance, to be watching Boruto for reasons of his own.'),
          p('He is not what Kara believes. Amado made him — a clone of Jiraiya of the Sannin, in his prime — as a weapon against Isshiki, and his loyalty to Kara was a cover from the start.', G.isshikiEnd),
          p('Like every Inner, his body carries Shibai Ōtsutsuki’s DNA. That graft is where his foresight comes from.', tbv(13)),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'The Ao mission',
            text: [
              p('After a meeting of the Inners he kills one of them, the aged man later named Victor, with a kunai and a fire that does not go out. When Boruto defeats Ao, Koji drops a giant toad on Ao, then trades Rasengan for Rasengan with Konohamaru and leaves (chapters 17–23).'),
            ],
          },
          {
            heading: 'Inside the walls', gate: at(31),
            text: [p('He walks into Konoha past its sensing barrier, unseen, and leaves Delta there with orders to take Kawaki back. He watches more than he acts (chapters 28–31).')],
          },
          {
            heading: 'Against Jigen', gate: G.isshikiEnd,
            text: [
              p('He and Amado had planned Jigen’s death together, and caused the crash of the airship carrying the vessel (chapter 45).'),
              p('With Jigen weakened after his fight with Naruto and Sasuke, Koji lures him into a wall of flame he knows the Karma cannot absorb: fire with no chakra in it. Jigen dies — and Isshiki rises in his body. Koji fights him and is left for dead (chapters 46–47).'),
            ],
          },
          {
            heading: 'The teacher in exile', gate: tbv(13),
            text: [
              p('Near death in that fight, his foresight awoke. Remembering the truth despite Omnipotence because he had seen it coming, he reaches Boruto through a toad, brings him to one of Orochimaru’s old hideouts and trains him for two years, steering the training with what he foresees.'),
            ],
          },
          {
            heading: 'Guiding from the shadows', gate: tbv(33),
            text: [
              p('Through his toads and Inojin’s mind-link he works with Shikamaru in secret, warns of Mamushi a week ahead, and has Inojin learn the technique that will end the swarm (chapters 26–33).'),
            ],
          },
          {
            heading: 'Three futures', gate: tbv(34),
            text: [
              p('As Boruto sets out to free Bug from Mamushi’s Thorn Soul Bulb, Koji warns him that Code will be waiting. He sees three ways it can go: Boruto kills Code; Code escapes and later takes Sarada hostage; or Code escapes and joins the fight against the Shinju — the last of which he thinks unlikely.'),
              p('Code’s ambush fails, but the bulb rots before Boruto can use it and Bug dies. Koji tells him Bug was the enemy, and to watch what a soul burning out looks like.'),
            ],
          },
          {
            heading: 'Taken', gate: tbv(36),
            text: [p('Amado sends him a data scroll through Inojin; Kawaki rides it in, shrunk, carrying a toad. Through it Amado uses Koji’s own shut-down command, takes him back to his lab, alters his foresight so the visions come more often, and shows him a blank clone of his daughter (chapters 35–36).')],
          },
          {
            heading: 'Sarada and Code', gate: tbv(39),
            text: [
              p('Back at his base he asks Ada to look into his past for anything else Amado did to him. A vision then shows him that Boruto’s plan to find Code through Sarada will fail; Code carries her off.'),
              p('With Boruto shut out of the mind-link for a moment, he tells the others that Momoshiki shares Boruto’s mind and knows all he knows, and that he now sees a future in which Momoshiki takes Boruto over.'),
              p('Knowing Boruto will go after Sarada whatever he says, he helps instead: he tells Shikamaru that Jura is in the village again, buying books, and tells Boruto to follow his heart. As Boruto reaches her, Koji asks Kawaki for help, conceding that Kawaki’s hard line on the Ōtsutsuki was not wrong.'),
              p('He also tells Shikamaru what he believes Kobu is after: not just a new Hokage but an end to the shinobi system, with figureheads loyal to Kobu in every village until then.'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'How he thinks',
        text: [
          p('Stoic, blunt and perceptive, with a single goal at a time. He will do cruel things to keep his cover.'),
          p('When Jigen calls him a tool for giving his life to one task, he answers that this is the way of the shinobi.', G.isshikiEnd),
          p('He keeps most of what he foresees to himself: the more people who know a future, he says, the less likely it is to happen, because they stop acting as they would.', tbv(27)),
          reading('He weighs lives against outcomes. Boruto accuses him of letting comrades be hurt in the Land of Wind so that Sarada’s Mangekyō would awaken — and Koji does not deny it.', tbv(28)),
        ],
      },
      {
        dimension: 'appearance', title: 'How he looks',
        text: [
          p('A tall man with long white hair tied in a topknot, his face hidden behind a mask.'),
          p('Unmasked he has Jiraiya’s face in its prime, without the wrinkles and with straighter hair.', G.isshikiEnd),
          p('Three years on he has put the broken mask away, though he keeps it. He wears his hair down and a red-and-black jacket under a long cloak.', tbv(13)),
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities',
        text: [
          p('Konoha’s techniques at a Sannin’s level: Rasengan, shadow clones, a mastery of fire that includes a flame that never goes out and can burn through regeneration, and sealing pillars that freeze a whole team.'),
          p('Toad summoning, from tiny scouts to giants; he also uses the toads to move people to him from far away.', at(31)),
          p('Sage Mode, which he enters instantly and in perfect balance.', G.isshikiEnd),
          p('He knows Konoha’s clan techniques too, well enough to undo them on others.', tbv(31)),
          p('Ten Directions: visions of possible futures. They come rarely and without warning, which leaves blind spots, until Amado’s changes make them more frequent.', tbv(13)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Delta is the fellow Inner he brings into Konoha.', at(31)),
          p('Amado is his maker and his co-conspirator.', G.isshikiEnd),
          p('Boruto is his student, and the person he bets the future on. Shikamaru and Inojin become his partners in secret.', tbv(33)),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters', gate: tbv(13),
        text: [reading('Koji links the two halves of the story: built to kill Isshiki, he spends Two Blue Vortex steering events toward futures only he can see.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', [17, 23], 'The Ao mission; Victor killed', VOL),
        ch('manga', [28, 31], 'Volume 8 — Koji and Delta in the village', { ...VOL, gate: at(31) }),
        ch('manga', 45, 'The plan with Amado', { ...PARTIAL, gate: G.isshikiEnd }),
        ch('manga', [46, 47], 'Jigen killed; Isshiki rises', { ...VOL, gate: G.isshikiEnd }),
        ch('tbv', 13, '“Prescience” — the training in exile', { gate: tbv(13) }),
        ch('tbv', [26, 33], 'The secret network against Mamushi', { ...PARTIAL, gate: tbv(33) }),
        ch('tbv', [33, 34], 'The three futures; Bug', { ...PARTIAL, gate: tbv(34) }),
        ch('tbv', [35, 36], 'Amado takes him', { ...PARTIAL, gate: tbv(36) }),
        ch('tbv', [37, 39], 'Sarada taken; Kobu’s aim; the call to Kawaki', { ...PARTIAL, gate: tbv(39) }),
      ],
      differences: [
        from('anime-expanded', 'In the anime he kills Victor on Jigen’s orders, for betraying Kara; the manga gives no reason.', { anime: 193 }),
        from('anime-expanded', 'The anime adds scenes of him watching Kawaki’s escape attempt at Kara’s base and Ao’s rehabilitation with Victor.', { anime: 188 }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'The Ao mission, the village infiltration, Jigen’s death, Two Blue Vortex chapter 13', status: 'listed' },
      { source: 'narutopedia-api', covers: 'Victor’s killing, the airship plan (chapter 45), the flames (46–47), Ten Directions and its limits, the toads (Two Blue Vortex 26), Hiden knowledge (31), Amado’s changes; the three futures, Bug, Sarada and Kobu (arc summaries, batch 6)', status: 'partial' },
      { source: 'geekiary', covers: 'Two Blue Vortex 26–30, 35–36', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'The Two Blue Vortex arc summaries carry few chapter footnotes: the three futures, the Sarada rescue and Kobu’s aim are dated by arc (chapters 33–39), not chapter.',
        'Kobu’s aim is Koji’s account to Shikamaru; Kobu has not said it himself in the sources read.',
      ],
    },
    research: [
      'The Chronicle had said Koji gave Boruto Jippō. Narutopedia, footnoted to Two Blue Vortex 13, makes Ten Directions Koji’s own power from Shibai’s cells; he shares what it shows. Corrected in the Chronicle and the Boruto dossier.',
      'Narutopedia cites a V Jump interview (August 2026) for a trait inherited from Jiraiya; not used.',
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'amado',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('Kara’s chief scientist: the mind behind its implants, its cyborgs and its weapons. He is not a ninja and does not fight; his leverage is what he knows.'),
        ],
      },
      {
        dimension: 'origin', title: 'Why he joined', gate: tbv(36),
        text: [
          p('His daughter Akebi died of a disease no doctor could treat. He chose to give her a new body rather than look for a cure, preserved her memories and cloned her — but every clone woke as someone else. Delta is one of them.'),
          p('Isshiki offered to bring her back with the chakra fruit, and that was his price.'),
        ],
      },
      {
        dimension: 'biography', title: 'His story so far',
        parts: [
          {
            heading: 'In Kara', gate: at(59),
            text: [
              p('He helps Jigen place the Karma in fifteen boys. He also builds cyborgs stronger than Jigen — strong enough that Jigen orders them destroyed (chapter 56).'),
            ],
          },
          {
            heading: 'The defection', gate: at(47),
            text: [
              p('Learning that Isshiki’s plan would consume the whole planet, he conspires with Kashin Koji. As Koji moves against Jigen, Amado flees to Konoha, holding Shikadai hostage with an explosive collar, and trades what he knows for amnesty and a place in the village (chapters 44–47). The collar was a fake.'),
            ],
          },
          {
            heading: 'Konoha’s scientist', gate: at(71),
            text: [
              p('He grows Kawaki a new arm from his own cells, and gives Naruto pills that weaken the Byakugan in the hope of slowing Momoshiki. In secret he restores Kawaki’s Karma; when Konoha questions him for it, Code kidnaps him and forces him to remove his limiters (chapters 56–71).'),
            ],
          },
          {
            heading: 'After Omnipotence', gate: tbv(36),
            text: [
              p('His memories do not fit what he sees — the Karma he remembers placing on Boruto is in Kawaki’s palm — and he works out that someone rewrote them.'),
              p('He had turned Kawaki’s strength almost entirely into defence to keep him alive. When Kawaki demands it back before the fight with Jura, Amado asks a price first: the finished Karma, moved into the clone body grown for Akebi. Kawaki will agree only once every Ōtsutsuki threat is gone, and Amado makes the change anyway (chapter 20).'),
              p('Afterwards he studies the footage of Kawaki’s fight and judges Jura almost impossible to kill. He upgrades Kawaki again — though, he later admits, only to 85% offence — then builds a toad that lets him change Kawaki’s settings from afar. Through it he shuts down Kashin Koji and takes him (chapters 27–36).'),
            ],
          },
        ],
      },
      {
        dimension: 'personality', title: 'How he thinks',
        text: [
          p('Composed, blunt and businesslike. He apologises for what he does and does it anyway.'),
          reading('His loyalties all serve one aim, his daughter. He betrayed Kara when it threatened that aim, and he keeps secrets from Konoha for the same reason.', tbv(36)),
        ],
      },
      {
        dimension: 'capabilities', title: 'What he can do', gate: at(47),
        text: [
          p('He designed Kara’s body modifications, implants and autonomous puppets, and knows the Karma well enough to predict what it will do. Konoha’s own tool developer, Katasuke, admits Amado is far beyond him.'),
          p('He clones people, and made Kashin Koji from Jiraiya.', G.isshikiEnd),
          p('He grafts Ōtsutsuki cells into his cyborgs, though he can neither promise that a power will awaken nor choose which one; once one does, he can refine it.', at(75)),
          p('He carries his own tools: collars, needles that knock people out, devices that block techniques, and engineered toads he controls remotely.', tbv(35)),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Kawaki is his work and, more and more, his responsibility. Shikamaru never trusts him.', at(71)),
          p('He made Eida and Daemon; Eida’s presence frightens him.', G.eida),
          p('Delta is a clone of his daughter.', tbv(36)),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [44, 47], 'The defection', { ...VOL, gate: at(47) }),
        ch('manga', 56, 'The cyborgs Jigen ordered destroyed', { ...PARTIAL, gate: at(59) }),
        ch('manga', [69, 71], 'Kidnapped by Code', { ...VOL, gate: at(71) }),
        ch('tbv', 20, 'Kawaki’s limiters and the price', { ...PARTIAL, gate: tbv(36) }),
        ch('tbv', [35, 36], 'Akebi; Koji taken', { ...PARTIAL, gate: tbv(36) }),
      ],
      differences: [
        from('anime-expanded', 'The anime shows him earlier, at Kara’s base, and adds an attempt by men of the Land of Rivers to buy his services, which he refuses.', { anime: 220 }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'The defection, the kidnapping, the volume summaries', status: 'listed' },
      { source: 'narutopedia-api', covers: 'Akebi and the clones; the Karma experiments; the cyborgs (chapter 56); Shibai’s DNA (57, 75); his changes to Kawaki and Koji', status: 'partial' },
      { source: 'geekiary', covers: 'Two Blue Vortex 35–36', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: [
        'What he means to do with Koji’s foresight, and with Akebi’s clone before Kawaki agrees, is not yet shown in the sources read.',
        'The Akebi condition is dated to chapter 20 from the arc order in Narutopedia’s summaries; no footnote gives its chapter.',
      ],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'jigen',
    sections: [
      {
        dimension: 'background', title: 'Who he is',
        text: [
          p('The leader of Kara: calm, courteous to his own, and stronger than any of them.'),
          p('He is a vessel. He was a novice monk in the age when Kaguya and Isshiki came to Earth; Isshiki, left for dead, shrank himself and entered him, and over time took the body over entirely. Isshiki’s Karma kept it young for more than a thousand years.', at(47, 220)),
        ],
      },
      {
        dimension: 'biography', title: 'His story',
        parts: [
          {
            heading: 'The vessel hunt', gate: G.kawaki,
            text: [
              p('He bought Kawaki from his abusive father, called himself the boy’s new father, and trained him harshly as a vessel.'),
              p('Kawaki was one of fifteen boys given the Karma. He alone took it; Code survived with a White Karma; thirteen died.', at(59)),
            ],
          },
          {
            heading: 'Against Naruto and Sasuke', gate: at(39, 205),
            text: [p('He comes to Konoha for Kawaki, defeats Naruto and Sasuke together and seals Naruto away — but the strain breaks down his body, and he has to withdraw to recover (chapters 36–39).')],
          },
          {
            heading: 'Death', gate: at(47, 220),
            text: [p('Weakened, he is killed by Kashin Koji with flames the Karma cannot absorb. His death triggers the Karma’s last stage, and Isshiki is reborn in his body (chapters 46–47).')],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities', gate: at(39, 205),
        text: [
          p('His Karma absorbs ninjutsu, even Naruto’s Rasengan and Sasuke’s Amaterasu, and can open a portal to wherever Kawaki is. Fully released, it lets him defeat the two strongest ninja alive.'),
          p('Through it he uses Isshiki’s techniques: Daikokuten, which draws objects out of a pocket dimension, and Sukunahikona, which shrinks things to nothing and back.', G.isshikiReveal),
          p('His body cannot carry that power for long. Every full use damages it.'),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him',
        text: [
          p('Kawaki, his “son”, whom he treated as nothing but a vessel.', G.kawaki),
          p('Amado and Kashin Koji, who served him while planning his death.', at(47, 220)),
          p('Code, who worships the will inside him.', G.code),
        ],
      },
      {
        dimension: 'significance', title: 'Why he matters', gate: at(47, 220),
        text: [reading('Jigen is the story’s first great disguise: the leader everyone fought was a shell, and his death was what the real enemy needed.')],
      },
    ],
    references: {
      chapters: [
        ch('manga', 24, 'Kawaki’s account', { gate: G.kawaki }),
        ch('manga', 27, 'The vessels', { ...PARTIAL, gate: G.kawaki }),
        ch('manga', [36, 39], 'Jigen in Konoha', { ...VOL, gate: at(39, 205) }),
        ch('manga', [46, 47], 'The monk; his death', { ...VOL, gate: at(47, 220) }),
      ],
      differences: [
        from('anime-expanded', 'In the anime his recovery after the fight takes ten days, not two.', { anime: 205 }),
        from('anime-only', 'The anime adds Ōga, an Inner whose study of his heart he treated as treason.', { anime: 281 }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'His attack, the sealing, his death', status: 'listed' },
      { source: 'narutopedia-api', covers: 'The monk (chapter 46), Kawaki’s purchase (24), the fifteen boys (27, 55), the Karma’s powers (36–37), the recovery (39; episode 205)', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['Who Jigen was as a monk, before Isshiki, is not told.'],
    },
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'isshiki-otsutsuki',
    sections: [
      {
        dimension: 'background', title: 'Who he is', gate: G.isshikiReveal,
        text: [
          p('An Ōtsutsuki of higher rank than Kaguya, and the will behind Jigen and Kara.'),
          p('He came to Earth with Kaguya to plant a Divine Tree. She betrayed him and left him dying; to survive he shrank himself into a monk, Jigen, and lived on in him.', at(51, 220)),
        ],
      },
      {
        dimension: 'objectives', title: 'What he wanted', gate: at(55, 220),
        text: [
          p('A Divine Tree, and its fruit. The tree only blooms by consuming an Ōtsutsuki, and with Kaguya gone he had no one to sacrifice but himself.'),
          p('So he planned to make Jigen’s body as Ōtsutsuki as possible and feed that to the Ten-Tails — then, when time ran short, a Karma bearer instead: Kawaki or Boruto. The Inners were each promised something from the fruit.'),
          p('Dying, he passed the task to Code: plant the tree, eat the fruit, and carry on the clan’s way across other worlds.', G.code),
        ],
      },
      {
        dimension: 'history', title: 'His story',
        parts: [
          { heading: 'Behind Kara', gate: G.isshikiReveal, text: [p('Through Jigen he founded Kara, bought Kawaki and branded him with his Karma.')] },
          {
            heading: 'Reborn, and dying', gate: G.isshikiEnd,
            text: [
              p('Koji’s killing of Jigen brings him back in Jigen’s body, imperfectly: it cannot hold him, and he has days to live. Even so he outclasses Naruto and Sasuke (chapters 47–49).'),
              p('He comes for Kawaki and dies to Naruto’s Baryon Mode (chapters 53–55).'),
            ],
          },
        ],
      },
      {
        dimension: 'abilities', title: 'Abilities', gate: G.isshikiReveal,
        text: [
          p('Sukunahikona shrinks anything he sees — himself included — and restores it at will; Daikokuten draws objects out of a pocket dimension. He fights with a staff well enough to match Sasuke’s sword, and has a dimension of his own.'),
          p('His right eye, a Kokugan, sees life force as shadows of fire.', at(55, 220)),
          p('Amado judged that in a perfect vessel he could destroy the Earth, and no one could stop him.', at(47, 220)),
        ],
      },
      {
        dimension: 'personality', title: 'How he thinks', gate: at(55, 220),
        text: [
          p('Proud, cautious and secretive: he hid the full extent of his powers from his own followers, and knew of Koji’s and Amado’s treachery long before he acted on it.'),
          reading('He believed fate is written in the genes. To him, valuing peace was cowardice.'),
        ],
      },
      {
        dimension: 'relationships', title: 'The people around him', gate: G.isshikiReveal,
        text: [
          p('Jigen was his vessel, and Kawaki the vessel meant to replace him.'),
          p('Code was his most loyal disciple.', G.code),
          p('Kaguya was his partner, then his betrayer.', at(51, 220)),
        ],
      },
    ],
    references: {
      chapters: [
        ch('manga', [44, 47], 'Isshiki revealed', { ...VOL, gate: at(47, 220) }),
        ch('manga', [48, 52], 'Reborn; Kaguya’s betrayal', { ...VOL, gate: at(55, 220) }),
        ch('manga', [53, 55], 'Isshiki’s end', { ...VOL, gate: G.isshikiEnd }),
      ],
    },
    provenance: [
      { source: 'wp-chapters', covers: 'His revelation, rebirth and death', status: 'listed' },
      { source: 'narutopedia-api', covers: 'The plan (chapters 39, 45, 51), his rank, his powers (37, 46–49), the order to Code', status: 'partial' },
    ],
    review: {
      completeness: 'substantial', reviewed: '2026-12-08',
      gaps: ['What remains of him after death, through Code’s White Karma, is not written beyond the order he gives.'],
    },
  },
];
