import type { Enrichment } from '../enrich.ts';
import type { Character } from '../types.ts';

import { arc, at, now, title, wiki } from './enrichmentKit.ts';

/**
 * Batch 6 — biographies for Team 7's mentors and minders, Part I's
 * antagonists, the rest of Akatsuki, the Uchiha household and the elders
 * of Suna, Ame and the Nara clan.
 *
 * Same rules as batches 3–5: our own words, cited chapters, gates that lean late.
 */

type Section = Character['sections'][number];
const sec = (key: string, titleText: string, kanji: string, ...paragraphs: Section['paragraphs']): Section => ({ key, title: titleText, kanji, paragraphs });

const EARLY = ['early-life', 'Early life', '幼少期'] as const;
const BACK = ['background', 'Background', '経歴'] as const;
const P1 = ['part-1', 'Part I', '第一部'] as const;
const P2 = ['part-2', 'Part II', '第二部'] as const;
const WAR = ['war', 'Fourth Shinobi World War', '第四次忍界大戦'] as const;
const PERS = ['personality', 'Personality', '性格'] as const;
const ABIL = ['abilities', 'Abilities', '能力'] as const;

export const batch6: Enrichment = {
  characters: {
    /* -------------------- Mentors and minders -------------------- */
    'iruka-umino': {
      sections: [
        sec(...EARLY,
          at(503, 'His parents died fighting the Nine-Tails. Alone, he became a class clown to get attention, as Naruto later would.', wiki(1, 'Iruka_Umino', 'A prankster.'), wiki(503, 'Iruka_Umino', 'His parents.')),
        ),
        sec(...P1,
          at(2, 'When the traitor Mizuki tricked Naruto into stealing the Scroll of Seals, Iruka shielded him with his own body. He told Naruto he was not the fox, then gave him his own forehead protector.', wiki(1, 'Iruka_Umino', 'Iruka and Naruto.')),
          now('He went on teaching at the Academy, and remained the person Naruto most wanted to make proud.'),
        ),
        sec(...PERS,
          at(1, 'Big-hearted and soft-hearted, he scolds his students loudly and cares for them even more.', wiki(1, 'Iruka_Umino', 'His personality.')),
          at(139, 'He used to visit the memorial stone where his parents\' names were carved.', wiki(139, 'Iruka_Umino', 'The memorial.')),
        ),
      ],
    },

    'asuma-sarutobi': {
      sections: [
        sec(...BACK,
          at(320, 'The son of the Third Hokage, he left Konoha for a time to serve among the Twelve Guardian Ninja that protected the Fire Daimyō.', wiki(320, 'Asuma_Sarutobi', 'Guardian Ninja.')),
        ),
        sec(...P1,
          now('The jōnin leader of Team 10: Shikamaru, Ino and Chōji.'),
          at(107, 'He was the first to see that lazy Shikamaru was actually a genius.', wiki(107, 'Asuma_Sarutobi', 'Shikamaru\'s genius.')),
          at(118, 'During the invasion he cut down a squad of Sound ninja on his own.', wiki(118, 'Asuma_Sarutobi', 'The invasion.')),
          at(171, 'He and Kurenai were the first to face Itachi and Kisame when they slipped into Konoha.', arc(171, 'Search for Tsunade')),
        ),
        sec(...P2,
          at(330, 'Hunting Akatsuki, he faced Hidan and Kakuzu. Hidan\'s ritual turned every wound back onto Asuma, and he died with his students around him.', title(322), title(330)),
        ),
        sec(...WAR,
          at(531, 'Revived in the war, he was finally laid to rest by the three students he had taught.', title(531)),
        ),
        sec(...PERS,
          at(321, 'Laid-back and blunt, he only got involved when he had to, but he cared deeply for his students.', wiki(321, 'Asuma_Sarutobi', 'Laid-back.'), wiki(328, 'Asuma_Sarutobi', 'His students.')),
          at(314, 'He clashed with his father when he was young, but came to respect him as Hokage.', wiki(314, 'Asuma_Sarutobi', 'His father.')),
        ),
        sec(...ABIL,
          at(141, 'Konoha\'s finest close-range fighter, he channels wind chakra through his trench knives to sharpen their reach.', wiki(141, 'Asuma_Sarutobi', 'Close combat.'), wiki(317, 'Asuma_Sarutobi', 'Wind Release.')),
          at(323, 'He can also breathe out a cloud of burning ash.', wiki(323, 'Asuma_Sarutobi', 'Fire Release.')),
        ),
      ],
    },

    'kurenai-yuhi': {
      sections: [
        sec(...BACK,
          at(78, 'A jōnin only recently promoted when Team 8 was formed, she took Hinata under her wing after Hinata\'s own father gave up on her.', wiki(43, 'Kurenai_Yūhi', 'Promoted.'), wiki(78, 'Kurenai_Yūhi', 'Hinata.')),
        ),
        sec(...P1,
          now('The leader of Team 8: Hinata, Kiba and Shino.'),
          at(171, 'With Asuma she faced Itachi and Kisame on Konoha\'s streets.', arc(171, 'Search for Tsunade')),
        ),
        sec(...P2,
          at(342, 'She was expecting Asuma\'s child when he was killed.', wiki(330, 'Kurenai_Yūhi', 'Waiting for Asuma.'), arc(342, 'Akatsuki Suppression Mission')),
        ),
        sec(...PERS,
          at(77, 'Caring and brave, she takes a close interest in each of her students.', wiki(77, 'Kurenai_Yūhi', 'Her students.')),
        ),
        sec(...ABIL,
          at(141, 'A genjutsu master, she earned praise even from Itachi.', wiki(141, 'Kurenai_Yūhi', 'Genjutsu.')),
        ),
      ],
    },

    sai: {
      sections: [
        sec(...BACK,
          at(305, 'Raised in Root, Danzō\'s secret wing of the ANBU, he was trained to erase his feelings, and carried out many killings on Danzō\'s orders.', wiki(305, 'Sai', 'Root.')),
        ),
        sec(...P2,
          at(310, 'Assigned to Team Kakashi in Sasuke\'s place, he was secretly ordered to kill Sasuke. Naruto\'s loyalty to his friend shook him, and he chose his new team over his orders.', title(300), title(305), arc(310, 'Tenchi Bridge Reconnaissance Mission')),
          at(481, 'The seal Danzō had placed on his tongue to keep him silent vanished when Danzō died.', wiki(452, 'Sai', 'The seal.'), wiki(488, 'Sai', 'Freed.')),
        ),
        sec(...WAR,
          at(520, 'In the war he faced his own revived brother from Root, Shin.', wiki(517, 'Sai', 'Shin.'), title(520)),
        ),
        sec(...PERS,
          now('Expressionless and tactless, he learned about friendship from books, often with awkward results.'),
        ),
        sec(...ABIL,
          at(518, 'He brings ink drawings to life: birds to fly on, lions to attack, snakes to bind and mice to scout.', wiki(516, 'Sai', 'Birds.'), wiki(518, 'Sai', 'Lions.')),
          at(304, 'Though it is not his speciality, he is quick and strong hand-to-hand.', wiki(283, 'Sai', 'Taijutsu.'), wiki(304, 'Sai', 'Subduing Kabuto.')),
        ),
      ],
    },

    yamato: {
      sections: [
        sec(...EARLY,
          at(291, 'As an infant he was the only survivor of sixty children Orochimaru implanted with Hashirama\'s cells. He graduated from the Academy and made chūnin at six.', wiki(291, 'Yamato', 'Childhood.')),
          at(321, 'Under the code name Tenzō, he served in the ANBU under Kakashi and built the best record in the corps.', wiki(285, 'Yamato', 'Record.'), wiki(321, 'Yamato', 'Under Kakashi.')),
        ),
        sec(...P2,
          at(310, 'He took command of Team Kakashi while Kakashi recovered, keeping Naruto\'s fox chakra in check.', arc(310, 'Tenchi Bridge Reconnaissance Mission')),
          at(342, 'He helped Naruto develop the Rasenshuriken, using his wood clones to speed up the training.', arc(342, 'Akatsuki Suppression Mission')),
        ),
        sec(...WAR,
          at(559, 'Captured by Kabuto before the war, his Wood Release was used to grow an army of White Zetsu.', arc(559, 'Fourth Shinobi World War: Confrontation')),
        ),
        sec(...PERS,
          at(496, 'Stricter than Kakashi, he sometimes keeps Naruto in line with a well-timed scary face.', wiki(286, 'Yamato', 'Fear tactics.'), wiki(496, 'Yamato', 'Stricter.')),
          at(286, 'He loves architecture.', wiki(286, 'Yamato', 'Architecture.')),
        ),
        sec(...ABIL,
          at(316, 'He is the only one in his generation who can use the First Hokage\'s Wood Release, growing cages, shelters or whole houses in an instant.', wiki(286, 'Yamato', 'Structures.'), wiki(316, 'Yamato', 'Wood Release.')),
          at(301, 'His wood clones can spy, and can be turned into seeds to track a target.', wiki(301, 'Yamato', 'Wood clones.')),
        ),
      ],
    },

    /* ------------------------ Part I antagonists ------------------------ */
    'zabuza-momochi': {
      sections: [
        sec(...BACK,
          at(30, 'One of Kirigakure\'s Seven Swordsmen, he tried and failed to assassinate the Fourth Mizukage. He fled, and became a mercenary.', wiki(30, 'Zabuza_Momochi', 'Failed coup.')),
          at(30, 'He found Haku as a boy and raised him as his weapon.', wiki(30, 'Zabuza_Momochi', 'Haku.')),
        ),
        sec(...P1,
          at(33, 'Hired by the shipping tycoon Gatō, he fought Kakashi in the Land of Waves. When Haku died shielding him and Gatō betrayed him, Naruto\'s words broke through. Zabuza killed Gatō with his last strength and died beside Haku.', title(32), title(33), arc(33, 'Land of Waves')),
        ),
        sec(...WAR,
          at(523, 'Revived in the war, he fought Kakashi again, and Kakashi defeated him.', title(523), arc(559, 'Fourth Shinobi World War: Confrontation')),
        ),
        sec(...PERS,
          at(30, 'Cold, cruel and ambitious, he claimed to see Haku as nothing more than a tool.', wiki(30, 'Zabuza_Momochi', 'Personality.')),
          at(521, 'He later credited Naruto, not Kakashi, with his defeat.', wiki(521, 'Zabuza_Momochi', 'Naruto.')),
        ),
        sec(...ABIL,
          at(13, 'A master of silent killing, he strikes from within a thick mist.', wiki(13, 'Zabuza_Momochi', 'Silent killing.')),
          at(15, 'He wields the enormous Executioner\'s Blade as if it weighed nothing.', wiki(11, 'Zabuza_Momochi', 'The sword.'), wiki(15, 'Zabuza_Momochi', 'Strength.')),
        ),
      ],
    },

    haku: {
      sections: [
        sec(...BACK,
          at(32, 'An orphan of the Land of Water, he was found by Zabuza and devoted his life to him.', title(32)),
        ),
        sec(...P1,
          at(33, 'In the Land of Waves he trapped Sasuke and Naruto in his ice mirrors, but would not kill them. He died throwing himself in front of Kakashi\'s attack to protect Zabuza.', wiki(32, 'Haku', 'Sparing them.'), title(32), arc(33, 'Land of Waves')),
        ),
        sec(...WAR,
          at(559, 'Revived in the war, he again tried to shield Zabuza.', wiki(522, 'Haku', 'Revived.'), arc(559, 'Fourth Shinobi World War: Confrontation')),
        ),
        sec(...PERS,
          now('Gentle and polite, he believed that a person grows strong by protecting someone precious.'),
        ),
        sec(...ABIL,
          at(26, 'His rare kekkei genkai fuses wind and water into ice. From his ice mirrors he can strike faster than the eye can follow.', wiki(18, 'Haku', 'Speed.'), wiki(26, 'Haku', 'Ice mirrors.')),
          at(24, 'He can make hand seals with a single hand, and his senbon find a body\'s vital points with deadly accuracy.', wiki(24, 'Haku', 'One-handed seals.'), wiki(16, 'Haku', 'Knowledge of the body.')),
        ),
      ],
    },

    kimimaro: {
      sections: [
        sec(...BACK,
          at(216, 'The last of the Kaguya clan, he was locked in a cage by his own clan because they feared his power. Orochimaru found him after the clan was wiped out, and Kimimaro gave him total devotion.', wiki(216, 'Kimimaro', 'The Kaguya.')),
        ),
        sec(...P1,
          at(217, 'Terminally ill, he rose from his sickbed to bring Sasuke to Orochimaru. He held off Naruto, then Rock Lee and Gaara, and died mid-attack.', title(216), title(217)),
        ),
        sec(...ABIL,
          at(216, 'He can grow his bones and harden them, using them as blades, spears and armour.', wiki(216, 'Kimimaro', 'Shikotsumyaku.')),
          at(351, 'He was the only one before Sasuke who could calm Jūgo.', wiki(351, 'Kimimaro', 'Jūgo.')),
        ),
      ],
    },

    /* --------------------------- Akatsuki --------------------------- */
    sasori: {
      sections: [
        sec(...BACK,
          at(253, 'His parents were killed by Kakashi\'s father, Sakumo, when he was small. His grandmother Chiyo taught him puppetry.', wiki(253, 'Sasori', 'His parents.')),
          at(267, 'He left Sunagakure, turned his own body into a puppet, and joined Akatsuki, at first as Orochimaru\'s partner.', wiki(267, 'Sasori', 'Leaving Suna.')),
        ),
        sec(...P2,
          at(275, 'Partnered with Deidara, he helped capture Gaara. Chiyo and Sakura defeated him, and before he died he told Sakura where to find his spy inside Orochimaru\'s ranks.', title(266), title(275)),
        ),
        sec(...WAR,
          at(518, 'Revived in the war, he was beaten by Kankurō, using the puppets that had once been Sasori\'s.', wiki(518, 'Kankurō', 'Against Sasori.')),
        ),
        sec(...PERS,
          at(265, 'He hates waiting, and quarrelled constantly with Deidara over what art is: for Sasori, it was what lasts forever.', wiki(264, 'Sasori', 'With Deidara.'), wiki(265, 'Sasori', 'Impatience.')),
          at(584, 'His dream was to become a perfect work of art himself.', wiki(584, 'Sasori', 'His dream.')),
        ),
        sec(...ABIL,
          at(251, 'The deadliest puppet master Suna ever produced, he killed the Third Kazekage and turned him into his finest puppet.', wiki(251, 'Sasori', 'The Third Kazekage.')),
          at(264, 'By the end he had 298 human puppets.', wiki(264, 'Sasori', 'His collection.')),
        ),
      ],
    },

    hidan: {
      sections: [
        sec(...BACK,
          at(314, 'A shinobi of Yugakure, he left when his village gave up war for tourism, and joined the cult of Jashin, which worships slaughter.', wiki(314, 'Hidan', 'Yugakure.')),
        ),
        sec(...P2,
          at(330, 'He and Kakuzu killed the monk Chiriku and then Asuma.', wiki(327, 'Hidan', 'Asuma.'), title(330)),
          at(342, 'Shikamaru lured him into a trap, blew him apart and buried him alive in the Nara forest.', title(337), arc(342, 'Akatsuki Suppression Mission')),
        ),
        sec(...PERS,
          at(332, 'Foul-mouthed and devout, he treats every killing as a religious offering.', wiki(313, 'Hidan', 'Slaughter.'), wiki(332, 'Hidan', 'Foul-mouthed.')),
        ),
        sec(...ABIL,
          at(326, 'He cannot die by ordinary means. Even his severed head goes on talking, though Kakuzu has to stitch it back on.', wiki(325, 'Hidan', 'Dismemberment.'), wiki(326, 'Hidan', 'Kakuzu.')),
          at(322, 'Once he tastes an opponent\'s blood and stands inside his ritual circle, every wound he takes is inflicted on them instead.', wiki(322, 'Hidan', 'The ritual.')),
        ),
      ],
    },

    kakuzu: {
      sections: [
        sec(...BACK,
          at(336, 'As an elite ninja of Takigakure he was sent to assassinate Hashirama, and failed. Punished by his village, he killed its elders, stole its forbidden technique and fled.', wiki(336, 'Kakuzu', 'Takigakure.')),
        ),
        sec(...P2,
          at(342, 'With Hidan he killed Asuma. Naruto then destroyed most of his hearts with the Rasenshuriken, and Kakashi finished him.', title(334), arc(342, 'Akatsuki Suppression Mission')),
        ),
        sec(...PERS,
          at(332, 'A greedy, pragmatic bounty hunter, he was so short-tempered that he killed his partners, until Akatsuki paired him with the unkillable Hidan.', wiki(322, 'Kakuzu', 'Partners.'), wiki(332, 'Kakuzu', 'Pragmatism.')),
        ),
        sec(...ABIL,
          at(337, 'His body is held together by dark threads and carries hearts torn from his victims, each with its own nature. As long as one heart beats, he lives.', wiki(336, 'Kakuzu', 'Threads.'), wiki(337, 'Kakuzu', 'Hearts.')),
          at(333, 'He can harden his skin like stone.', wiki(333, 'Kakuzu', 'Earth Spear.')),
        ),
      ],
    },

    'black-zetsu': {
      sections: [
        sec(...P2,
          at(280, 'Inside Akatsuki, Zetsu was its spy and scavenger, retrieving the rings and disposing of the bodies of fallen members.', wiki(261, 'Black_Zetsu', 'Bodies.'), wiki(280, 'Black_Zetsu', 'Rings.')),
        ),
        sec('truth', 'The truth', '真実',
          at(681, 'Black Zetsu was the will of Kaguya Ōtsutsuki, created just before her sons sealed her. For a thousand years it manipulated history to free her: it turned Indra against Asura, corrupted Madara, and steered him into casting the Infinite Tsukuyomi.', title(681), wiki(681, 'Black_Zetsu', 'Kaguya\'s will.')),
          at(699, 'At the moment of victory it betrayed Madara and used his body to revive Kaguya. Naruto threw it into her as she was sealed.', arc(699, 'Kaguya Ōtsutsuki Strikes')),
        ),
        sec(...PERS,
          at(681, 'Cold and contemptuous of nearly everyone, it is devoted only to the one it calls mother.', wiki(681, 'Black_Zetsu', 'Contempt.'), wiki(690, 'Black_Zetsu', 'Devotion.')),
        ),
        sec(...ABIL,
          at(676, 'It can cover another body and control it.', wiki(657, 'Black_Zetsu', 'Possession.'), wiki(676, 'Black_Zetsu', 'Control.')),
        ),
      ],
    },

    /* ---------------------------- The Uchiha ---------------------------- */
    shisui: {
      sections: [
        sec(...BACK,
          at(459, 'A prodigy of the Uchiha known as Shisui of the Body Flicker, feared even in Kirigakure.', wiki(459, 'Shisui_Uchiha', 'Reputation.')),
          at(550, 'He was like an older brother to Itachi, and taught him the ideal of a nameless shinobi who protects peace from the shadows.', wiki(222, 'Shisui_Uchiha', 'Itachi.'), wiki(550, 'Shisui_Uchiha', 'The ideal.')),
        ),
        sec('coup', 'The coup', 'クーデター',
          at(590, 'He meant to stop the Uchiha coup by casting Kotoamatsukami on the clan head, but Danzō stole his right eye. Fearing Danzō would come for the other, he gave it to Itachi and threw himself into the river, leaving no body.', title(550), title(590)),
        ),
        sec(...PERS,
          at(550, 'Devoted to Konoha and to his clan alike, he shared Naruto\'s ideals, according to Itachi.', wiki(550, 'Shisui_Uchiha', 'Like Naruto.')),
        ),
        sec(...ABIL,
          at(550, 'His Mangekyō\'s Kotoamatsukami plants thoughts in a target\'s mind so convincingly that they believe the thoughts are their own.', title(550), wiki(550, 'Shisui_Uchiha', 'Kotoamatsukami.')),
        ),
      ],
    },

    fugaku: {
      sections: [
        sec(...BACK,
          at(222, 'Head of the Uchiha and commander of the Konoha Military Police, he pinned his hopes on his eldest son Itachi.', wiki(222, 'Fugaku_Uchiha', 'Itachi.')),
          at(224, 'When Itachi drifted from the clan, Fugaku turned to Sasuke and finally praised him, telling him to follow his brother\'s example no longer.', wiki(223, 'Fugaku_Uchiha', 'Falling out.'), wiki(224, 'Fugaku_Uchiha', 'Sasuke.')),
        ),
        sec('massacre', 'The massacre', 'うちは一族滅亡',
          at(225, 'He was found dead beside his wife Mikoto on the night the clan was destroyed.', title(225)),
          at(590, 'He did not resist when Itachi came. Fugaku told his son he understood, and asked him to look after Sasuke.', title(590)),
        ),
        sec(...PERS,
          at(590, 'Strict and distant on the surface, he cared deeply for both his sons.', wiki(590, 'Fugaku_Uchiha', 'A father.')),
        ),
      ],
    },

    'rin-nohara': {
      sections: [
        sec(...BACK,
          at(244, 'The medical-nin of Team Minato. On the Kannabi Bridge mission she transplanted Obito\'s eye into Kakashi.', arc(244, 'Kakashi Gaiden')),
        ),
        sec('death', 'Death', '死',
          at(606, 'Kirigakure captured her and sealed the Three-Tails inside her, meaning for it to break loose in Konoha. Rather than let that happen, she threw herself in front of Kakashi\'s Chidori. Obito saw it happen.', title(604), title(606)),
          at(675, 'Much later it emerged that Madara had arranged it all to break Obito.', wiki(675, 'Rin_Nohara', 'Madara\'s scheme.')),
        ),
        sec(...PERS,
          at(244, 'Sweet and caring, she often kept the peace between her two teammates.', wiki(244, 'Rin_Nohara', 'Peacemaker.')),
          at(607, 'Kakashi visited her grave for years afterwards.', wiki(607, 'Rin_Nohara', 'Kakashi\'s visits.')),
        ),
      ],
    },

    /* ------------------------------ Elders ------------------------------ */
    chiyo: {
      sections: [
        sec(...BACK,
          at(253, 'With her brother Ebizō, she was one of Sunagakure\'s honoured siblings, a poison and puppet expert who fought in the great wars. Her son and his wife died at Sakumo Hatake\'s hands.', wiki(252, 'Chiyo', 'Honoured siblings.'), wiki(253, 'Chiyo', 'Her son.')),
          at(262, 'On the Fourth Kazekage\'s orders she sealed Shukaku into the unborn Gaara.', wiki(262, 'Chiyo', 'Sealing Shukaku.')),
        ),
        sec(...P2,
          at(275, 'She came out of retirement to rescue Gaara and, with Sakura, faced her own grandson, Sasori.', title(275)),
          at(280, 'She gave her own life to revive Gaara, trusting the future to the young.', title(279), title(280)),
        ),
        sec(...ABIL,
          at(275, 'A master puppeteer, she can control ten puppets at once.', title(275)),
          at(257, 'She has experience countering genjutsu, from fighting the Uchiha.', wiki(257, 'Chiyo', 'Genjutsu.')),
        ),
      ],
    },

    'shikaku-nara': {
      sections: [
        sec(...BACK,
          at(502, 'He defended the village with his teammates on the night of the Nine-Tails\' attack.', wiki(502, 'Shikaku_Nara', 'The Nine-Tails.')),
        ),
        sec(...WAR,
          at(616, 'Appointed the Allied Shinobi Forces\' chief strategist, he ran the war from headquarters. When the Ten-Tails struck, he spent his last moments relaying a plan to the front.', wiki(525, 'Shikaku_Nara', 'Strategist.'), wiki(612, 'Shikaku_Nara', 'The plan.'), wiki(616, 'Shikaku_Nara', 'His death.')),
        ),
        sec(...ABIL,
          at(342, 'Even sharper than his genius son, he beats Shikamaru at shōgi without trying.', wiki(235, 'Shikaku_Nara', 'Intellect.'), wiki(342, 'Shikaku_Nara', 'Shōgi.')),
        ),
      ],
    },

    rasa: {
      sections: [
        sec(...BACK,
          at(131, 'As Fourth Kazekage, with his village\'s budget cut, he had Shukaku sealed into his unborn son to give Suna a weapon. When Gaara proved uncontrollable, he sent assassins against him, including Gaara\'s uncle.', wiki(97, 'Gaara', 'Suna\'s weapon.'), title(131)),
          at(139, 'Orochimaru murdered him before the invasion and used his face to lead Suna into the attack.', arc(138, 'Konoha Crush'), wiki(139, 'Rasa', 'Murdered.')),
        ),
        sec(...WAR,
          at(547, 'Revived in the war, he faced Gaara, told him the truth about his mother\'s love, and acknowledged him as Kazekage.', title(547)),
        ),
        sec(...ABIL,
          at(546, 'He fought with Gold Dust, Magnet Release that he learned by studying the Third Kazekage\'s Iron Sand.', wiki(546, 'Rasa', 'Gold Dust.')),
        ),
      ],
    },

    hanzo: {
      sections: [
        sec(...BACK,
          at(532, 'As a child he implanted himself with the venom gland of a deadly salamander, making his own body poisonous.', wiki(532, 'Hanzō', 'The salamander.')),
          at(369, 'In the Second Shinobi World War he spared three Konoha shinobi, Jiraiya, Orochimaru and Tsunade, and named them the Sannin.', wiki(369, 'Hanzō', 'The Sannin.')),
          at(447, 'Feeling threatened by the first Akatsuki, he joined forces with Danzō to trap its leaders, causing Yahiko\'s death.', wiki(446, 'Hanzō', 'Danzō.'), wiki(447, 'Hanzō', 'Nagato.')),
          at(369, 'Pain later overthrew him and killed him along with his guards.', wiki(369, 'Hanzō', 'Overthrown.')),
        ),
        sec(...WAR,
          at(532, 'Revived in the war, he fought Mifune of the Land of Iron, who reminded him of the ideals he had once held.', title(532)),
        ),
        sec(...PERS,
          at(531, 'He once dreamed of peace through unity, then decided that only fear could keep it.', wiki(531, 'Hanzō', 'His ideals.')),
        ),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
