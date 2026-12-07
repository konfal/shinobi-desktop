import type { Enrichment } from '../../enrich.ts';
import { at, epilogue, now, read, reveal, sequel } from '../enrichmentKit.ts';

import { S } from './kit.ts';

/**
 * Squads: the genin teams of Konoha and the other villages, and the older
 * teams whose students became the story's leaders. Members are derived from
 * character data, so facts name only the core line-up as the manga gives it.
 */
const v = (id: string) => ({ kind: 'village' as const, id });
const o = (id: string) => ({ kind: 'organization' as const, id });
const p = (id: string) => ({ kind: 'location' as const, id });

export const teams: Pick<Enrichment, 'jutsu' | 'archive'> = {
  jutsu: {},
  archive: {
    'team-7': {
      aliases: [now('Team Kakashi (first incarnation)')],
      facts: [
        now({ label: 'Leader', value: 'Kakashi Hatake' }),
        now({ label: 'Members', value: 'Naruto Uzumaki, Sasuke Uchiha, Sakura Haruno' }),
        at(700, { label: 'Next generation', value: 'Konohamaru Sarutobi leads Boruto, Sarada and Mitsuki' }, epilogue, sequel('The new Team 7.')),
      ],
      sections: [
        S('history',
          at(8, 'Kakashi\'s first test was a fight over two bells among three students: whoever failed to grab one would go back to the Academy. The real test was whether they would set that rule aside and work together. They failed it — and passed only when they shared their lunch with the student tied to a post.', read(4, 'Two bells, three students.'), read(8, 'The point of the test.')),
          at(33, 'Their first serious mission, guarding a bridge-builder in the Land of Waves, put them against the rogue ninja Zabuza and his partner Haku, and showed each of them what being a shinobi could cost.', read(33, 'The bridge.')),
          at(234, 'The team broke apart when Sasuke left the village to seek power from Orochimaru. Naruto left to train with Jiraiya, Sakura became Tsunade\'s student.', read(234, 'Sasuke goes.')),
        ),
      ],
      related: [now(v('konoha')), at(250, o('team-kakashi'), read(250, 'The team re-formed.')), at(33, p('land-of-waves'), read(33, 'Their first real mission.'))],
    },

    'team-kakashi': {
      tagline: 'Team 7 re-formed, with Sai and Yamato.',
      overview: [at(250, 'The name Team 7 goes by after Naruto\'s return from training: Naruto and Sakura under Kakashi, later joined by Sai and by Yamato, who leads the team while Kakashi recovers. Its long mission is to bring Sasuke back.', read(250, 'New team, first mission.'), read(284, 'Yamato.'))],
      facts: [
        at(250, { label: 'Leader', value: 'Kakashi Hatake (Yamato standing in)' }, read(250, 'Kakashi.'), read(284, 'Yamato.')),
        at(284, { label: 'Members', value: 'Naruto Uzumaki, Sakura Haruno, Sai' }, read(284, 'The new line-up.')),
      ],
      sections: [
        S('history',
          at(253, 'Its first mission was to rescue the abducted Kazekage, Gaara, from Akatsuki.', read(253, 'To Suna.')),
          at(284, 'With Kakashi exhausted after using his Mangekyō Sharingan, Yamato took charge and Sai — sent by Root — filled the empty place, with secret orders of his own.', read(284, 'Yamato.'), read(285, 'Sai.')),
          at(690, 'The original three — Naruto, Sasuke and Sakura with Kakashi — fought side by side again at the end of the war.', read(690, 'Brought home.')),
        ),
      ],
      related: [now(o('team-7')), at(285, o('root'), read(285, 'Sai and Root.')), at(253, o('kazekage-rescue-team'), read(253, 'The Kazekage rescue.'))],
    },

    'team-8': {
      tagline: 'Kurenai\'s squad of trackers.',
      overview: [at(58, 'A Konoha genin squad led by Kurenai Yūhi: Hinata Hyūga, Kiba Inuzuka with his dog Akamaru, and Shino Aburame. With Hinata\'s eyes, Kiba\'s nose and Shino\'s insects, it is built for tracking and reconnaissance.', read(58, 'Team 8.'))],
      facts: [
        at(58, { label: 'Leader', value: 'Kurenai Yūhi' }, read(58, 'Team 8.')),
        at(58, { label: 'Members', value: 'Hinata Hyūga, Kiba Inuzuka (with Akamaru), Shino Aburame' }, read(58, 'Team 8.')),
        now({ label: 'Specialty', value: 'Tracking and reconnaissance' }),
      ],
      sections: [
        S('history',
          at(59, 'In the Chūnin Exams\' Forest of Death, the team witnessed Gaara kill the Amegakure genin of Team Shigure, and escaped only because his siblings talked him out of attacking them too.', read(58, 'Eyewitnesses.'), read(59, 'Team 8 is spared.')),
          at(365, 'Later it joined Team Kakashi in an eight-man squad to track Sasuke.', read(365, 'The eight set out.')),
        ),
      ],
      related: [now(v('konoha')), at(365, o('eight-man-squad'), read(365, 'The eight-man squad.')), at(58, o('team-shigure'), read(58, 'What they witnessed.'))],
    },

    'team-10': {
      tagline: 'Asuma\'s squad and the new Ino–Shika–Chō.',
      overview: [at(53, 'A Konoha genin squad led by Asuma Sarutobi: Ino Yamanaka, Shikamaru Nara and Chōji Akimichi — the newest generation of the Ino–Shika–Chō trio, whose clans have fought together for generations.', read(53, 'Team 10.'))],
      facts: [
        at(53, { label: 'Leader', value: 'Asuma Sarutobi' }, read(53, 'Team 10.')),
        at(53, { label: 'Members', value: 'Ino Yamanaka, Shikamaru Nara, Chōji Akimichi' }, read(53, 'Team 10.')),
        at(700, { label: 'Next generation', value: 'Inojin, Shikadai and Chōchō' }, epilogue, sequel('The next Ino–Shika–Chō.')),
      ],
      sections: [
        S('history',
          at(55, 'In the Forest of Death, Ino dragged her reluctant teammates into the fight to help Sakura against the Sound genin — their first fight together.', read(54, 'Ino drags Team 10 in.'), read(55, 'Team 10 attacks.')),
          at(330, 'Asuma was killed by Akatsuki\'s Hidan. His students — Shikamaru above all — avenged him, and carried on what he taught them about the "King" a village protects.', read(328, 'Asuma falls.'), read(330, 'The King.'), read(338, 'Shikamaru\'s trap.')),
          at(534, 'In the war, the three faced their reanimated teacher and defeated him together.', read(534, 'The final formation.')),
        ),
      ],
      related: [now(v('konoha')), at(137, o('ino-shika-cho'), read(137, 'The formation.')), at(317, o('twenty-platoons'), read(317, 'The hunt for Hidan and Kakuzu.'))],
    },

    'team-guy': {
      tagline: 'Guy\'s squad: Lee, Neji and Tenten.',
      overview: [at(36, 'A Konoha genin squad led by Might Guy, a year ahead of Naruto\'s class: Rock Lee, Neji Hyūga and Tenten. Lee and Neji are rivals — the boy who can use nothing but taijutsu and the Hyūga prodigy who believes in destiny.', read(36, 'Team Guy.'))],
      facts: [
        at(38, { label: 'Leader', value: 'Might Guy' }, read(38, 'Guy.')),
        at(36, { label: 'Members', value: 'Rock Lee, Neji Hyūga, Tenten' }, read(36, 'Team Guy.')),
      ],
      sections: [
        S('history',
          at(103, 'In the Chūnin Exams Neji nearly killed his cousin Hinata in the preliminaries and was then beaten by Naruto, who challenged his belief that fate is fixed. Lee lost to Gaara after opening the Eight Gates and was crippled.', read(80, 'Neji and Hinata.'), read(86, 'Lee and Gaara.'), read(103, 'Naruto beats Neji.')),
          at(255, 'It later backed up Team Kakashi in the rescue of Gaara, where Guy faced Kisame again.', read(253, 'Team Guy sent.'), read(255, 'Kisame\'s grudge.')),
          at(614, 'Neji died in the Fourth Shinobi World War, shielding Naruto and Hinata.', read(614, 'Neji\'s sacrifice.')),
        ),
      ],
      related: [now(v('konoha')), at(253, o('kazekage-rescue-team'), read(253, 'The rescue.'))],
    },

    'team-minato': {
      tagline: 'Minato\'s squad: Kakashi, Obito and Rin.',
      overview: [at(239, 'The genin squad of Minato Namikaze during the Third Shinobi World War: a young Kakashi Hatake, Obito Uchiha and Rin Nohara. What happened to it shaped Kakashi for the rest of his life.', read(239, 'Mission start.'))],
      facts: [
        at(239, { label: 'Leader', value: 'Minato Namikaze' }, read(239, 'The teacher.')),
        at(239, { label: 'Members', value: 'Kakashi Hatake, Obito Uchiha, Rin Nohara' }, read(239, 'The team.')),
        at(239, { label: 'Defining mission', value: 'Destroying the Kannabi Bridge' }, read(239, 'The Kannabi Bridge.')),
      ],
      sections: [
        S('history',
          at(241, 'Newly promoted to jōnin, Kakashi led the mission to destroy the Kannabi Bridge while Minato fought on the front lines. When Rin was captured, Kakashi insisted the mission came first; Obito said that those who abandon their friends are worse than scum, and went alone.', read(241, 'Worse than scum.')),
          at(243, 'Kakashi followed him. In the rescue, a cave-in crushed Obito, who gave Kakashi his Sharingan eye before he was left for dead. Kakashi took Obito\'s words as his own creed.', read(242, 'Kakashi comes back.'), read(243, 'The gift.')),
          at(599, 'Obito had survived — and he returned as the masked man behind Akatsuki.', read(599, 'The mask breaks.')),
        ),
      ],
      related: [now(v('konoha'))],
    },

    'team-hiruzen': {
      tagline: 'The Third Hokage\'s students: the future Sannin.',
      overview: [at(170, 'The genin squad taught by Hiruzen Sarutobi, before he became the Third Hokage: Jiraiya, Tsunade and Orochimaru, who later became known as the Legendary Sannin.', read(170, 'The three students.'))],
      facts: [
        at(170, { label: 'Leader', value: 'Hiruzen Sarutobi' }, read(170, 'Hiruzen.')),
        at(170, { label: 'Members', value: 'Jiraiya, Tsunade, Orochimaru' }, read(170, 'The three.')),
      ],
      sections: [
        S('history',
          at(170, 'Hiruzen saw Orochimaru as the most gifted of the three and long hoped he would succeed him. Instead the brightest student became the village\'s worst traitor, while the boisterous Jiraiya became its greatest protector.', read(170, 'The three students.')),
        ),
      ],
      related: [at(170, o('sannin'), read(170, 'The Sannin.')), now(v('konoha'))],
    },

    'team-tobirama': {
      tagline: 'The Second Hokage\'s students.',
      overview: [at(481, 'The young Konoha shinobi taught by Tobirama Senju, the Second Hokage: among them Hiruzen Sarutobi, who would become the Third, and Homura Mitokado and Koharu Utatane, later the village elders.', read(481, 'Tobirama\'s students.'))],
      facts: [
        at(481, { label: 'Leader', value: 'Tobirama Senju' }, read(481, 'Tobirama.')),
        at(481, { label: 'Members', value: 'Hiruzen Sarutobi, Homura Mitokado, Koharu Utatane' }, read(481, 'His students.')),
      ],
      sections: [
        S('history',
          at(481, 'Ambushed by Kumogakure\'s Gold and Silver Brothers, Tobirama stayed behind as a decoy so his students could escape, naming Hiruzen the next Hokage.', read(481, 'The decoy.')),
        ),
      ],
      related: [at(481, o('escort-unit'), read(481, 'The ambush.')), now(o('konoha-council'), read(140, 'The elders.'))],
    },

    'three-sand-siblings': {
      tagline: 'Gaara, Kankurō and Temari of Sunagakure.',
      aliases: [now('Sand Siblings'), at(95, 'Team Baki', read(95, 'Team Baki.'))],
      overview: [at(58, 'The children of the Fourth Kazekage — Temari, Kankurō and Gaara — who came to Konoha as Sunagakure\'s team for the Chūnin Exams under their teacher Baki. Temari fights with a giant fan, Kankurō with puppets, and Gaara with sand that moves on its own to protect him.', read(35, 'They arrive.'), read(58, 'In the forest.'))],
      facts: [
        now({ label: 'Members', value: 'Gaara, Kankurō, Temari' }, read(35, 'The Sand genin.')),
        at(95, { label: 'Leader', value: 'Baki' }, read(95, 'Team Baki.')),
        now({ label: 'Village', value: 'Sunagakure' }),
      ],
      sections: [
        S('history',
          at(95, 'They were part of Suna\'s plan, with Orochimaru, to invade Konoha during the exam finals — a plan Gaara\'s monstrous power was meant to drive.', read(95, 'Orders for the invasion.')),
          at(138, 'After Naruto defeated Gaara and the invasion failed, the siblings slowly grew closer. They returned as allies to help bring back Sasuke.', read(138, 'Retreat.'), read(216, 'The Sand arrives.')),
          at(280, 'Gaara became Kazekage, with his brother and sister at his side.', read(280, 'Gaara returns.')),
        ),
      ],
      related: [now(v('sunagakure')), at(216, o('sasuke-recovery-team'), read(216, 'Allies.'))],
    },

    'team-kabuto': {
      tagline: 'Kabuto, Yoroi and Misumi — Orochimaru\'s spies.',
      overview: [at(66, 'A team of Konoha examinees in the Chūnin Exams — Kabuto Yakushi, Yoroi Akadō and Misumi Tsurugi — who were in fact spies working for Orochimaru.', read(63, 'Kabuto reports.'), read(66, 'Orochimaru\'s agents.'))],
      facts: [
        at(66, { label: 'Members', value: 'Kabuto Yakushi, Yoroi Akadō, Misumi Tsurugi' }, read(66, 'Kabuto\'s team.')),
        at(66, { label: 'Secret master', value: 'Orochimaru' }, read(66, 'Orochimaru\'s agents.')),
      ],
      sections: [
        S('history',
          now('Kabuto befriended Team 7, offered them information and fought beside them — while reporting everything about Sasuke to Orochimaru.', read(63, 'Kabuto reports to Orochimaru.')),
          at(70, 'In the preliminaries, Sasuke beat Yoroi, who drained chakra through his hands, and Kankurō beat Misumi, whose body could stretch and bind like a snake. Kabuto withdrew before his match.', read(68, 'Sasuke beats Yoroi.'), read(70, 'Kankurō and Misumi.')),
        ),
      ],
      related: [now(v('konoha')), at(66, v('otogakure'), read(66, 'Orochimaru.'))],
    },

    'team-dosu': {
      tagline: 'Dosu, Zaku and Kin of the Sound.',
      overview: [at(40, 'Otogakure\'s team in the Chūnin Exams — Dosu Kinuta, Zaku Abumi and Kin Tsuchi — sound-wave specialists with orders from Orochimaru to kill Sasuke.', read(40, 'The Sound genin.'), read(51, 'Their orders.'))],
      facts: [
        at(40, { label: 'Members', value: 'Dosu Kinuta, Zaku Abumi, Kin Tsuchi' }, read(40, 'Team Dosu.')),
        now({ label: 'Village', value: 'Otogakure' }),
        at(51, { label: 'Weapons', value: 'Sound and air: Dosu\'s arm amplifier, Zaku\'s air tubes, Kin\'s bell needles' }, read(51, 'The Sound genin.'), read(69, 'Zaku\'s tubes.'), read(74, 'Kin\'s bells.')),
      ],
      sections: [
        S('history',
          at(56, 'In the Forest of Death they attacked the exhausted Team 7, until Sasuke awoke with the cursed seal active and broke Zaku\'s arms; Dosu surrendered his scroll and retreated.', read(55, 'Sasuke wakes.'), read(56, 'Sasuke breaks Zaku\'s arms.')),
          at(87, 'Dosu later realised Orochimaru had never meant them to succeed: they had been sent only to test what the cursed seal had done to Sasuke.', read(87, 'Dosu sees the truth.')),
          at(123, 'All three were discarded. Dosu died going after Gaara, and Kin and Zaku\'s bodies were used as sacrifices for Orochimaru\'s reanimation of the First and Second Hokage.', read(99, 'Dosu has died.'), read(123, 'Two souls sealed.')),
        ),
      ],
      related: [at(40, v('otogakure'), read(40, 'The Sound.'))],
    },

    'team-oboro': {
      tagline: 'Amegakure examinees who hunted Team 7 with illusions.',
      overview: [at(62, 'An Amegakure team in the Chūnin Exams — Oboro, Mubi and Kagari — who stalked Team 7 in the Forest of Death with illusory clones.', read(62, 'Team Oboro.'))],
      facts: [
        at(62, { label: 'Members', value: 'Oboro, Mubi, Kagari' }, read(62, 'Team Oboro.')),
        now({ label: 'Village', value: 'Amegakure' }),
      ],
      sections: [
        S('history',
          at(63, 'Their mist clones seemed to strike, while the real team hid and threw weapons in time with the illusions. Sasuke\'s Sharingan saw through the trick, and Naruto beat them with an all-night battle of shadow clones.', read(62, 'Seeing through the trick.'), read(63, 'Naruto beats Team Oboro.')),
        ),
      ],
      related: [now(v('amegakure')), now(p('forest-of-death'), read(45, 'The forest.'))],
    },

    'team-shigure': {
      tagline: 'The Amegakure team Gaara killed in the forest.',
      overview: [at(58, 'An Amegakure team in the Chūnin Exams — Shigure, Baiu and Midare — whose fight with the Sand siblings in the Forest of Death showed what Gaara was.', read(58, 'Team Shigure.'))],
      facts: [
        at(58, { label: 'Members', value: 'Shigure, Baiu, Midare' }, read(58, 'Team Shigure.')),
        now({ label: 'Village', value: 'Amegakure' }),
        at(59, { label: 'Fate', value: 'Killed by Gaara' }, read(59, 'Gaara kills Shigure.')),
      ],
      sections: [
        S('history',
          at(59, 'Shigure attacked with a rain of needles from his umbrellas; Gaara\'s sand stopped every one. Gaara then crushed him, and killed his teammates even after they surrendered their scroll — the exam was never what he wanted. Team 8 watched from hiding.', read(58, 'Shigure attacks Gaara.'), read(59, 'Surrender is not enough.')),
        ),
      ],
      related: [now(v('amegakure')), at(58, o('three-sand-siblings'), read(58, 'The Sand siblings.')), at(58, o('team-8'), read(58, 'The witnesses.'))],
    },

    'team-samui': {
      tagline: 'Kumogakure\'s Samui, Karui and Omoi.',
      overview: [at(419, 'A Kumogakure squad — Samui, Karui and Omoi — sent by the Fourth Raikage to carry a message to Konoha about Sasuke.', read(417, 'A summit called.'), read(419, 'Team Samui departs.'))],
      facts: [
        at(419, { label: 'Members', value: 'Samui, Karui, Omoi' }, read(419, 'Team Samui.')),
        now({ label: 'Village', value: 'Kumogakure' }),
        now({ label: 'Teacher', value: 'Killer B' }, read(417, 'B\'s students.')),
      ],
      sections: [
        S('history',
          at(454, 'Hoping to save Killer B, their teacher, they demanded what Konoha knew about Sasuke. Naruto refused to give up his friend, and let Karui beat him without fighting back.', read(452, 'Questions from Kumogakure.'), read(454, 'Taking the blows.')),
          at(700, 'Karui later marries Chōji Akimichi.', epilogue, sequel('Karui and Chōji.')),
        ),
      ],
      related: [now(v('kumogakure'))],
    },

    'konoha-special-mission-platoon': {
      tagline: 'The Konoha four the Sound Four ambushed.',
      overview: [at(185, 'A four-person Konoha platoon — Raidō Namiashi, Genma Shiranui, Iwashi Tatami and Shizune — that crossed the Sound Four\'s path as they carried Sasuke away.', read(185, 'Raidō and Genma fall.'))],
      facts: [at(185, { label: 'Members', value: 'Raidō Namiashi, Genma Shiranui, Iwashi Tatami, Shizune' }, read(185, 'The platoon.'))],
      sections: [
        S('history',
          at(185, 'The Sound Four, using the first level of their cursed seals, left Raidō and Genma badly beaten. Iwashi and Shizune found them close to death.', read(185, 'Raidō and Genma fall.'), read(185, 'Found near death.')),
        ),
      ],
      related: [now(v('konoha')), at(185, o('sound-four'), read(185, 'The Sound Four.'))],
    },

    'team-choza': {
      reveal: reveal(599, read(599, 'Guy, Ebisu and Genma as genin.')),
      tagline: 'Guy\'s genin team, with Ebisu and Genma.',
      overview: [at(599, 'The genin squad of Might Guy, Ebisu and Genma Shiranui, seen in Obito\'s memory of the Chūnin Exams. SHINOBI\'s imported records name it after a teacher the manga does not confirm, so that point is left open.', read(599, 'The Chūnin Exams flashback.'))],
      facts: [at(599, { label: 'Members', value: 'Might Guy, Ebisu, Genma Shiranui' }, read(599, 'Guy, Ebisu and Genma.'))],
      sections: [
        S('history',
          at(668, 'Guy\'s father, Might Duy, gave his life protecting Guy and his teammates Ebisu and Genma from the Seven Ninja Swordsmen of the Mist.', read(668, 'Might Duy.')),
        ),
      ],
      related: [now(v('konoha')), at(668, o('seven-ninja-swordsmen-of-the-mist'), read(668, 'The swordsmen.'))],
    },

    'team-ebisu': {
      reveal: reveal(34, read(34, 'Konohamaru, Moegi and Udon together.')),
      tagline: 'Ebisu and the Konohamaru Corps.',
      overview: [now('Konohamaru Sarutobi with his friends Moegi and Udon — the self-styled Konohamaru Corps — and their tutor Ebisu. SHINOBI\'s imported records treat them as a team; the manga shows them together but does not clearly present Ebisu as their squad leader.')],
      facts: [now({ label: 'Members', value: 'Konohamaru Sarutobi, Moegi, Udon' })],
      sections: [
        S('history',
          at(426, 'When Pain attacked Konoha, Ebisu stood in front of Konohamaru to buy him time; Konohamaru stayed, and beat one of the Paths himself.', read(426, 'Ebisu holds out.'), read(426, 'Konohamaru stays.')),
        ),
      ],
      related: [now(v('konoha'))],
    },

    'team-komugi': {
      tagline: 'Konoha examinees from SHINOBI\'s imported records.',
      overview: [now('A team of examinees — Komugi, Inaho and Gennai — listed in SHINOBI\'s imported records. The manga gives them no story of their own, so nothing more is presented as established.')],
      facts: [now({ label: 'Members', value: 'Komugi, Inaho, Gennai' })],
    },

    'team-shibire': {
      tagline: 'Examinees from SHINOBI\'s imported records.',
      overview: [now('A team of examinees — Shibire, Minoji and Tanzō — listed in SHINOBI\'s imported records. The manga gives them no story of their own, so nothing more is presented as established.')],
      facts: [now({ label: 'Members', value: 'Shibire, Minoji, Tanzō' })],
    },
  },
};
