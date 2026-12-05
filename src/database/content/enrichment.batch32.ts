import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 32 — biography audit (Dec 2026), "Needs improvement" group: minor
 * characters (war extras, Kakashi Gaiden's Iwa ninja, Chūnin Exam bystanders,
 * the orphanage). Taji's killer is named only as the masked man, so the
 * unmasking at ch. 599 stays hidden. Method as in batch 19.
 */
export const batch32: Enrichment = {
  characters: {
    rashii: {
      intro: [
        now('Rashii is an old jōnin of Kumogakure who served in Darui\'s First Division in the Fourth Shinobi World War.'),
        at(559, 'He has long experience and wide knowledge of ninjutsu. When the reanimated Kinkaku took on his second form, Rashii explained how the Gold and Silver Brothers had long ago been swallowed by the Nine-Tails when Kumogakure tried to capture it.', arc(559, 'War: Confrontation')),
      ],
    },
    riichi: {
      intro: [
        now('Riichi works at an inn in Shukuba Town and dreams of one day owning a hotel of his own. When Sasuke came looking for Naruto and Jiraiya and described them to him, Riichi pointed him to the wrong pair of guests — Buna and Shimeji.'),
      ],
    },
    sagan: {
      intro: [
        now('Sagan is a shinobi of Iwagakure who served in the Allied Forces\' Fourth Division in the Fourth Shinobi World War.'),
        at(563, 'Calm and a sensor of some skill, he was one of the few in his division to survive Madara Uchiha\'s assault, found the gravely injured Tsuchikage still alive, and sensed Madara and Mū re-forming in time to warn the others — then watched in despair, sure it was all over, as Madara tore into what was left of the division, and in awe as the five Kage took him on.', wiki(561, 'Sagan', 'Sagan senses Madara.'), wiki(563, 'Sagan', 'The five Kage.')),
      ],
    },
    sari: {
      intro: [
        now('Sari is a genin of Sunagakure and a close friend of Matsuri, sharing her admiration for the Kazekage. She volunteered to join the villagers who went to rescue Gaara from Akatsuki, and, relieved to find him alive, told Ittetsu that a strong, silent elite like Gaara could never be killed so easily before she and Matsuri rushed to his side, knocking Naruto over on the way.'),
        at(455, 'When Gaara left for the Five Kage Summit, she was among the villagers who saw him off, telling Temari and Kankurō to take good care of him.', arc(483, 'Five Kage Summit'), wiki(455, 'Sari', 'Seeing Gaara off.')),
      ],
    },
    'shiba-kusagakure': {
      intro: [
        now('Shiba was a chūnin of Kusagakure, confident and not above dirty tricks to help his sponsor win a bet. During the finals of the Chūnin Exams, with daimyō wagering on the matches, he and his partner Midori tried to pressure Gaara into throwing his fight with Sasuke. Insulted, Gaara killed them both, soaking his sand in their blood — and, sated, passed Naruto and Shikamaru by.'),
      ],
    },
    'shibito-azuma': {
      intro: [
        now('Shibito Azuma was a jōnin of Iwagakure in the Third Shinobi World War, a cruel man who led a battalion against Konoha\'s forces. His men came close to breaking through Konoha\'s line — he had them toy with the surviving defenders rather than finish them — until the arrival of Minato Namikaze, Konoha\'s Yellow Flash, turned the battle and defeated him.', read(242, 'The Yellow Flash on the front line.')),
      ],
    },
    'shimon-hijiri': {
      intro: [
        now('Shimon Hijiri is a chūnin of Konoha and a member of the Analysis Team of the village\'s Intelligence Division — an earnest man who wants to see every job done properly, has little patience for fooling around in a crisis, and is quick to bicker with anyone who gets on his nerves. In the Chūnin Exams he was one of the chūnin who invigilated the written test under Ibiki Morino, recording the candidates\' actions and calling out those caught cheating.'),
        at(453, 'His skills are put to use helping Inoichi Yamanaka search the minds of captured enemies for information.', arc(453, 'Pain\'s Assault')),
        animeOnly('In the anime, Tsunade sends him with other chūnin to investigate a possible attack on Konoha — a scare that turns out to have been staged by Gennō.', anime('naruto', 0, 'Shimon_Hijiri', 'The Konoha Plans Recapture Mission.')),
      ],
    },
    'shinku-yuhi': {
      intro: [
        now('Shinku Yūhi is a jōnin of Konoha who trains the village\'s genin and chūnin, a swordsman and Kurenai Yūhi\'s father. A firm believer in the Will of Fire, he held that the young were the village\'s future and must be protected: when the Nine-Tails attacked, he kept the younger shinobi inside a barrier, out of the fight. When Kurenai protested, he told her that a shinobi may not live long, and asked her to live long enough to give him a grandchild to whom the Will of Fire could be passed on.'),
      ],
    },
    sumashi: {
      intro: [
        now('Sumashi was a confident special jōnin of Iwagakure in the Third Shinobi World War, skilled in Earth Release. He and his group attacked Team Minato after it broke into Iwa territory, praising the young shinobi for getting so far before trying to bury them alive with his Earth Release: Tearing Earth Turning Palm.'),
        at(244, 'He went after Kakashi and Rin as they escaped the cave-in that had buried Obito Uchiha — but Kakashi threw the special kunai Minato had given him, Minato teleported to their side, and Sumashi\'s squad was wiped out.', arc(244, 'Kakashi Gaiden')),
      ],
    },
    'suzaku-nara': {
      intro: [
        now('Suzaku Nara is a shinobi of Konoha\'s Nara clan. In the Fourth Shinobi World War he was one of the guards posted on the island turtle to keep Naruto inside the Tailed Beast Temple; when Naruto forced his way past Maruten and Shitō Akimichi, Suzaku caught him with the Shadow Imitation Technique — until Naruto entered Nine-Tails Chakra Mode and broke free.', wiki(534, 'Suzaku_Nara', 'Suzaku binds Naruto.')),
      ],
    },
    taji: {
      intro: [
        now('Taji was a kunoichi of Konoha\'s ANBU and a medical ninja, the disciple of Biwako Sarutobi. With her teacher she was chosen to help deliver Kushina Uzumaki\'s baby — a top-secret, dangerous birth — which made her one of the very few who knew its circumstances.', wiki(500, 'Taji', 'Taji at the delivery.')),
        at(500, 'Moments after the birth, the masked man who had come for the Nine-Tails killed both her and Biwako.', read(500, 'The masked man.')),
      ],
    },
    tajiki: {
      intro: [
        now('Tajiki was a shinobi of Kumogakure who admired the Fourth Raikage and trained hard with weights, fighting with his huge fists. Focused in battle but somewhat overconfident, he served in the Allied Forces\' Third Division in the Fourth Shinobi World War, and when the division met the reanimated Akatsuki army he charged Gari — who blew him apart before he could land a blow.', wiki(522, 'Tajiki', 'Tajiki against Gari.')),
      ],
    },
    tamae: {
      intro: [
        now('Tamae is an elderly woman of Konoha who looks after the village\'s cats. When Pain attacked, she was fleeing with her granddaughter Tami when Tami fell; Tamae stopped running to help her, and the two were cornered by Pain\'s giant centipede — until Sakura killed the beast with a single punch and healed Tami\'s scrape.'),
      ],
    },
    tango: {
      intro: [
        now('Tango is a shinobi of Kumogakure who served in the Allied Forces\' Surprise Attack Division in the Fourth Shinobi World War.'),
        at(517, 'Kankurō had him set up the chakra antenna linking the division to the Intelligence Division; when Akatsuki\'s ambush platoon struck, he caught Ranka after Omoi freed her from enemy control, then stayed in the rear with Hoheto to protect the medic Kiri.', wiki(517, 'Tango', 'Tango in the Surprise Attack Division.')),
        at(526, 'Later, fleeing the enemy\'s reinforcements, he and part of his division were paralysed by Ibuse\'s poison mist, and were carried to safety by the samurai of the Fifth Division.', wiki(526, 'Tango', 'Rescued by the samurai.')),
      ],
    },
    terubo: {
      intro: [
        now('Terubō is one of the children at the orphanage on the outskirts of Konoha where Kabuto grew up — a boy fond of clothes that look like paper dolls. He was there when the matron Nonō Yakushi was choosing a name for the newly arrived Kabuto, and was unimpressed by her idea of naming him after a helmet.'),
      ],
    },
    tessa: {
      intro: [
        now('Tessa is a chūnin of Sunagakure who served in the Allied Forces\' Fourth Division in the Fourth Shinobi World War. She was among the shinobi who heard the Fifth Kazekage\'s speech before the forces marched; entranced, she found it deeply inspiring, cheered Gaara enthusiastically, and showed open affection for him.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
