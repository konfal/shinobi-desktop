import type { Enrichment } from '../enrich.ts';

import { at, now, read } from './enrichmentKit.ts';

/**
 * Batch 8 — the next most-seen characters without a biography: the samurai,
 * the Kage Summit's escorts and Kumogakure's envoys, the exam proctors and
 * Konoha's special jōnin, Tsunade's lost love, the Sand's minders, the Gold
 * and Silver Brothers, and Kabuto's past.
 *
 * Rules as batch 7: our own words, every gated sentence cites the chapter of
 * the event (SHINOBI Manga Archive breakdown); each entry opens with a line
 * that is safe at the character's first appearance.
 */

export const batch8: Enrichment = {
  characters: {
    /* -------------------- Land of Iron and the Summit -------------------- */
    mifune: {
      tagline: 'The samurai general of the Land of Iron.',
      intro: [
        now('The aged general of the Land of Iron\'s samurai, a neutral country with no hidden village.'),
        at(458, 'He hosted the Five Kage Summit, and proposed Danzō as commander of the allied shinobi forces — until Danzō was caught using Shisui\'s eye to sway him.', read(458, 'Mifune\'s proposal.'), read(459, 'Shisui\'s eye.')),
        at(532, 'In the war he led the samurai against the reanimated Hanzō of Amegakure, who had once spared his life. Reminded of that, Hanzō broke free of Kabuto\'s control long enough to be sealed.', read(530, 'Mifune and Hanzō.'), read(532, 'An old kindness.'), read(532, 'Hanzō\'s will.')),
      ],
    },

    ao: {
      tagline: 'The Mizukage\'s veteran bodyguard, with a stolen Byakugan.',
      intro: [
        now('A gruff veteran of Kirigakure and bodyguard to the Fifth Mizukage, with a patch over his right eye.'),
        at(459, 'Under the patch is a Byakugan taken from the Hyūga. With it he saw that Danzō was using Shisui Uchiha\'s eye on the Summit.', read(459, 'Shisui\'s eye.')),
        at(473, 'Danzō\'s agent Fū entered his body to steal that eye; the Mizukage saw through it and saved him.', read(469, 'Ao trapped.'), read(473, 'Captures and rescues.')),
        at(566, 'In the war he served as a sensor at headquarters.', read(566, 'The Eight-Tails.')),
      ],
    },

    'fu-yamanaka': {
      tagline: 'A Yamanaka agent of Danzō\'s Root.',
      intro: [
        now('A member of Root, Danzō\'s private force, and one of his two bodyguards.'),
        at(473, 'A Yamanaka, he can move into another person\'s body. He took over Ao to get at his Byakugan, and was forced out when the Mizukage noticed.', read(469, 'Ao trapped.'), read(473, 'Captures and rescues.')),
        at(475, 'He and Torune Aburame fought Tobi to protect Danzō; their attacks passed straight through him, and both were warped away.', read(475, 'Fū and Torune.')),
      ],
    },

    samui: {
      tagline: 'The cool-headed leader of Kumogakure\'s Team Samui.',
      intro: [
        now('A calm, blunt kunoichi of Kumogakure who leads Team Samui, with Karui and Omoi.'),
        at(453, 'The Raikage sent her team to Konoha for information on Sasuke after Killer B\'s capture.', read(419, 'Team Samui departs.'), read(452, 'Questions from Kumogakure.')),
        at(527, 'In the war she and her brother Atsui were sucked into the Gold and Silver Brothers\' gourd.', read(527, 'Sealed in the gourd.')),
        at(699, 'They were freed when the Infinite Tsukuyomi ended.', read(699, 'Everyone wakes.')),
      ],
    },

    karui: {
      tagline: 'A hot-tempered kunoichi of Kumogakure.',
      intro: [
        now('A fiery, red-haired kunoichi of Kumogakure on Team Samui.'),
        at(454, 'In Konoha she beat Naruto badly when he would not give up what he knew about Sasuke; he took the blows without fighting back.', read(454, 'Nothing against Sasuke.'), read(454, 'Taking the blows.')),
      ],
    },

    motoi: {
      tagline: 'Killer B\'s childhood friend.',
      intro: [
        now('A Kumogakure shinobi and an old friend of Killer B, sent with Naruto to the island where he trained.'),
        at(494, 'His father died when an earlier Eight-Tails jinchūriki lost control. Hating the beast, he once tried to kill B, and could not go through with it. B never knew; when he found out, he did not care.', read(494, 'The Eight-Tails\' cost.'), read(494, 'A friend\'s betrayal.'), read(494, 'B never knew.')),
        at(512, 'He warned the Kage when Kisame slipped away with their intelligence.', read(508, 'A trap.'), read(512, 'The leak.')),
      ],
    },

    dodai: {
      tagline: 'A veteran shinobi of Kumogakure.',
      intro: [
        now('A heavy-set, veteran jōnin of Kumogakure.'),
        at(554, 'In the war he knew the Third Raikage\'s fighting style, and raised and reinforced the earth walls that held off his strongest attack.', read(553, 'The Third Raikage.'), read(554, 'Brace for it.')),
      ],
    },

    /* -------------------- Gold and Silver Brothers -------------------- */
    kinkaku: {
      tagline: 'The elder of Kumogakure\'s Gold and Silver Brothers.',
      intro: [
        now('A notorious shinobi of Kumogakure\'s past, one of the Gold and Silver Brothers.'),
        at(527, 'Swallowed by the Nine-Tails long ago, the brothers survived inside it by eating its flesh, and came out with its chakra. They wield the treasured tools of the Sage of the Six Paths.', read(526, 'The Gold and Silver Brothers.'), read(527, 'The brothers\' past.')),
        at(529, 'Reanimated in the war, he went on a rampage after his brother was sealed, and was sealed in turn.', read(529, 'Kinkaku rampages.'), read(529, 'Golden bonds.')),
      ],
    },

    ginkaku: {
      tagline: 'The younger of Kumogakure\'s Gold and Silver Brothers.',
      intro: [
        now('A notorious shinobi of Kumogakure\'s past, one of the Gold and Silver Brothers.'),
        at(527, 'Their red gourd sucks in anyone who answers its holder the wrong way; Samui and Atsui fell into it.', read(527, 'A cursed word.'), read(527, 'Sealed in the gourd.')),
        at(528, 'Darui turned the gourd\'s own trick against him and sealed him.', read(528, 'Changing the word.'), read(528, 'Ginkaku sealed.')),
      ],
    },

    /* -------------------- Konoha's exam proctors and special jōnin -------------------- */
    'ibiki-morino': {
      tagline: 'Konoha\'s head of interrogation.',
      intro: [
        at(40, 'A scarred jōnin, head of Konoha\'s interrogation and torture force, and proctor of the Chūnin Exams\' written test.', read(40, 'Ibiki takes charge.')),
        at(44, 'The test\'s real point was its last question: whether the candidates would take a risk with everything at stake. Naruto\'s refusal to back down carried the whole room.', read(43, 'Naruto refuses to back down.'), read(44, 'What the tenth question tested.')),
      ],
    },

    'hayate-gekko': {
      tagline: 'The sickly proctor of the preliminaries.',
      intro: [
        at(65, 'A pale, coughing special jōnin who refereed the Chūnin Exam preliminaries.', read(65, 'Preliminaries announced.')),
        at(92, 'Spying on Sand jōnin Baki and Kabuto, he overheard their plan to invade Konoha and was killed.', read(92, 'Hayate is killed.'), read(92, 'Two villages, one plot.')),
      ],
    },

    'genma-shiranui': {
      tagline: 'A special jōnin who keeps a senbon in his mouth.',
      intro: [
        now('A relaxed special jōnin of Konoha who is never without a senbon between his teeth.'),
        at(185, 'He and Raidō were beaten by the Sound Four as the Sound Four left with Sasuke.', read(185, 'Raidō and Genma fall.')),
        at(562, 'In the war he guarded the Fire Daimyō, and with Raidō used the Fourth Hokage\'s teleportation formation to send the Mizukage to the front.', read(536, 'Defending the daimyō.'), read(562, 'A dangerous transfer.')),
        at(668, 'He had been Might Guy\'s genin teammate.', read(668, 'Might Duy.')),
      ],
    },

    'raido-namiashi': {
      tagline: 'A scarred special jōnin of Konoha.',
      intro: [
        now('A special jōnin of Konoha with a burn scar across his face.'),
        at(185, 'He and Genma were beaten by the Sound Four as the Sound Four left with Sasuke.', read(185, 'Raidō and Genma fall.')),
        at(327, 'He and Aoba arrived in time to stop Kakuzu from killing Izumo and Kotetsu.', read(327, 'Reinforcements.')),
        at(562, 'In the war he guarded the Fire Daimyō, and helped send the Mizukage to the front with the Fourth Hokage\'s teleportation formation.', read(536, 'Defending the daimyō.'), read(562, 'A dangerous transfer.')),
      ],
    },

    'kotetsu-hagane': {
      tagline: 'A chūnin of Konoha, always paired with Izumo.',
      intro: [
        now('A chūnin of Konoha, nearly always seen with his partner Izumo.'),
        at(322, 'The two joined Asuma\'s team hunting Akatsuki and faced the immortal Hidan.', read(320, 'Following the bounty.'), read(322, 'Hidan won\'t die.')),
        at(327, 'Kakuzu nearly killed them both before reinforcements arrived.', read(327, 'Reinforcements.')),
      ],
    },

    'izumo-kamizuki': {
      tagline: 'A chūnin of Konoha, always paired with Kotetsu.',
      intro: [
        now('A chūnin of Konoha, nearly always seen with his partner Kotetsu.'),
        at(322, 'The two joined Asuma\'s team hunting Akatsuki and faced the immortal Hidan.', read(320, 'Following the bounty.'), read(322, 'Hidan won\'t die.')),
        at(327, 'Kakuzu nearly killed them both before reinforcements arrived.', read(327, 'Reinforcements.')),
      ],
    },

    pakkun: {
      tagline: 'Kakashi\'s pug ninja dog.',
      intro: [
        now('A small, gruff pug, the leader of the ninja dogs Kakashi summons to track by scent.'),
        at(117, 'During the invasion of Konoha Kakashi sent him to back Sasuke up in his chase after Gaara.', read(117, 'Kakashi\'s mission.')),
        at(255, 'He later tracked the Akatsuki who had taken Gaara.', read(255, 'Tracking Gaara.')),
      ],
    },

    'dan-kato': {
      tagline: 'Tsunade\'s lost love.',
      intro: [
        at(160, 'A Konoha shinobi who, like Tsunade\'s brother Nawaki, dreamed of becoming Hokage to protect the people he loved. She gave him the First Hokage\'s necklace, and he too died in the war — bleeding out while she could not save him.', read(160, 'Dan.')),
        at(168, 'His death left Tsunade afraid of blood, and turned her away from the village until Naruto won her necklace.', read(164, 'The fear of blood.'), read(168, 'The necklace.')),
        at(591, 'Reanimated in the Fourth War, he took back control of himself and used his spirit technique to reach Tsunade and save her from Madara.', read(530, 'Kakuzu returns.'), read(591, 'Dan returns to Tsunade.')),
      ],
    },

    /* -------------------- Suna -------------------- */
    baki: {
      tagline: 'The Sand jōnin who led Gaara\'s team.',
      intro: [
        now('The Sunagakure jōnin who led Gaara, Kankurō and Temari to the Chūnin Exams, half of his face hidden under his headcloth.'),
        at(92, 'He was the Sand\'s link in the plot to invade Konoha, and killed Hayate when he overheard it.', read(92, 'Hayate is killed.'), read(92, 'Two villages, one plot.')),
        at(138, 'When the invasion failed he pulled the Sand forces out.', read(138, 'Orochimaru retreats.')),
        at(252, 'Later, in Suna, he went to Chiyo for an antidote to save Kankurō.', read(252, 'Chiyo.')),
      ],
    },

    yashamaru: {
      tagline: 'Gaara\'s uncle, who raised him.',
      intro: [
        now('Gaara\'s gentle uncle, a medical ninja of Suna, his mother\'s younger brother and the person who cared for him as a child.'),
        at(130, 'He told the young Gaara that wounds of the heart can only be healed by love.', read(130, 'Love as the cure.')),
        at(131, 'Then he tried to kill him. He had volunteered, he said: he had never loved Gaara, whose birth had cost his sister her life. He died trying to take Gaara with him — and Gaara took from it that he could love only himself.', read(130, 'The night attack.'), read(131, 'Yashamaru\'s confession.'), read(131, 'A love for himself.')),
      ],
    },

    /* -------------------- Others -------------------- */
    manda: {
      tagline: 'Orochimaru\'s giant snake.',
      intro: [
        now('A colossal purple snake, summoned by Orochimaru.'),
        at(170, 'The vast, arrogant snake Orochimaru summons, who demands human sacrifices for his help. He fought Gamabunta and Katsuyu when the three Sannin met in battle.', read(170, 'Snake, slug and toad.')),
        at(363, 'Sasuke summoned him against Deidara\'s final explosion and swapped places with him; Manda died in the blast.', read(363, 'Manda\'s sacrifice.')),
      ],
    },

    'izuna-uchiha': {
      tagline: 'Madara Uchiha\'s younger brother.',
      intro: [
        at(386, 'Madara\'s younger brother and rival in the days before Konoha. When Madara\'s Mangekyō left him blind, it was Izuna\'s eyes that gave him back his sight.', read(386, 'Madara\'s rise.'), read(386, 'A brother\'s eyes.')),
        at(624, 'Tobirama Senju dealt him his fatal wound in the clan wars.', read(624, 'Izuna\'s eyes.')),
      ],
    },

    'nono-yakushi': {
      tagline: 'The matron who raised Kabuto.',
      intro: [
        now('A woman from Kabuto\'s past.'),
        at(583, 'The kind woman who ran the orphanage where Kabuto grew up, and the one who gave him his glasses and his name.', read(583, 'The orphanage.')),
        at(584, 'Danzō blackmailed her into Root\'s service. Root then tricked her and Kabuto, both spies, into a fight to the death — she did not recognise him, and died.', read(583, 'Taken by Root.'), read(584, 'Root\'s plan.'), read(584, 'Nonō\'s bargain.')),
      ],
    },

    doki: {
      tagline: 'The three ogres Tayuya summons.',
      intro: [
        now('Monstrous summoned creatures of the Sound.'),
        at(203, 'Three giant ogres that the Sound Four\'s Tayuya summons and controls with her flute.', read(203, 'The flute.')),
        at(208, 'Temari ended the fight against them by cutting through the forest with her wind.', read(207, 'Aiming at the player.'), read(208, 'Doing his work for him.')),
      ],
    },

    'tobi-zetsu': {
      tagline: 'The spiral-faced White Zetsu who helped Obito.',
      intro: [
        now('A White Zetsu with a spiral pattern on its face.'),
        at(603, 'The spiral-faced White Zetsu that looked after the crushed young Obito in Madara\'s hideout, chattering all the while.', read(603, 'Strange companions.'), read(603, 'Rehabilitation.')),
        at(662, 'In the war it attacked the Alliance with a small copy of Hashirama\'s wood techniques.', read(662, 'A Zetsu attack.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
