import type { Enrichment } from '../enrich.ts';

import { at, now, read } from './enrichmentKit.ts';

/**
 * Batch 7 — the most-seen characters that still had no biography: the tailed
 * beasts and the statue, the summons, Tsunade's and the Third's households,
 * the Land of Waves, the Sound genin, the clan heads, Kumogakure's envoys and
 * the reanimated Kage.
 *
 * Same rules as batches 1–6: our own words; every gated sentence cites the
 * chapter where it happens (SHINOBI Manga Archive breakdown), so nothing shows
 * before the reader reaches it. Unnamed until named: the tailed beasts are
 * called by number until ch. 572.
 */

export const batch7: Enrichment = {
  characters: {
    /* -------------------- Tailed beasts and the statue -------------------- */
    kurama: {
      tagline: 'The Nine-Tailed Fox sealed inside Naruto.',
      importance: 'major',
      intro: [
        now('The nine-tailed fox that ravaged Konoha twelve years before the story begins. The Fourth Hokage stopped it at the cost of his life by sealing it inside a newborn boy — Naruto.'),
        at(95, 'Naruto first met it face to face when Jiraiya pushed him into a ravine: behind a barred gate in his own mind, he talked the fox into lending him its chakra to survive.', read(95, 'Facing the Nine-Tails.')),
        at(256, 'Akatsuki hunts it, as it hunts all nine tailed beasts — and it means to take this one last.', read(256, 'The nine beasts.'), read(353, 'The last beast.')),
        at(296, 'Its chakra wraps Naruto in a cloak that grows a tail at a time with his anger. At four tails he no longer knew friend from foe and wounded Sakura.', read(293, 'Four tails.'), read(296, 'Sakura is hurt.')),
        at(440, 'At eight tails, during Pain\'s attack, it begged Naruto to tear off the seal; the Fourth Hokage, who had left part of himself inside it, stopped him — and told Naruto he was his father.', read(439, 'Eight tails.'), read(440, 'Why his son.')),
        at(503, 'With the key Jiraiya had left him, Naruto opened the seal and wrestled the fox\'s chakra away from it, helped by his mother Kushina — its host before him. That night sixteen years earlier, a masked man had torn the fox out of her and set it on the village.', read(499, 'The previous host.'), read(501, 'The fox is torn out.'), read(503, 'The fox is freed.')),
        at(572, 'In the war, after watching Naruto fight for the other beasts, it finally gave him its trust — and its name, Kurama.', read(570, 'A fist bump.'), read(572, 'Nine names.')),
        at(661, 'Madara later ripped Kurama out of Naruto, which nearly killed him.', read(661, 'Naruto falls.')),
      ],
      relationships: [
        now({ target: { kind: 'character' as const, id: 'naruto' }, type: 'ally' as const, note: 'Sealed inside him; in time a partner', inverseNote: 'The beast sealed inside him' }),
        at(499, { target: { kind: 'character' as const, id: 'kushina-uzumaki' }, type: 'ally' as const, note: 'Its previous host', inverseNote: 'The beast she carried' }, read(499, 'The previous host.')),
      ],
    },

    'ten-tails': {
      tagline: 'The ancient beast whose chakra became the nine tailed beasts.',
      intro: [
        at(467, 'In legend, a monster with ten tails once threatened the world until the Sage of the Six Paths defeated it, split its chakra into nine beasts and sealed its body away.', read(467, 'The legend of the Sage and the Ten-Tails.')),
        at(613, 'In the war, Obito and Madara revived it from the statue that had swallowed the beasts. It grew by the minute, and one of its volleys destroyed the Alliance\'s headquarters.', read(609, 'Too late.'), read(613, 'Headquarters struck.')),
        at(614, 'Neji died shielding Naruto and Hinata from its wooden spikes.', read(614, 'Neji\'s sacrifice.')),
        at(638, 'Obito sealed it inside himself to become its jinchūriki, and later it took the form of a vast tree.', read(638, 'Sealed inside.'), read(646, 'The God Tree.')),
        at(671, 'The Sage himself later revealed what it really was: his mother Kaguya, merged with the God Tree to take back the world\'s chakra.', read(670, 'The Sage\'s story.'), read(671, 'A feared goddess.')),
      ],
    },

    'demonic-statue-of-the-outer-path': {
      tagline: 'Akatsuki\'s vessel for the tailed beasts.',
      intro: [
        now('The giant statue Akatsuki summons to draw the tailed beasts out of their hosts and seal them away, a slow ritual that kills the jinchūriki.'),
        at(447, 'It is bound to Nagato\'s Rinnegan, and called the Outer Path.', read(447, 'The Outer Path.')),
        at(594, 'It was in fact the empty husk of the Ten-Tails. Once it had swallowed enough of the beasts, Obito woke it.', read(594, 'The Ten-Tails stirs.'), read(609, 'Too late.')),
      ],
    },

    shukaku: {
      tagline: 'The One-Tail of the sand, once sealed in Gaara.',
      intro: [
        at(134, 'The sand spirit sealed inside Gaara since before his birth. Its presence is why he cannot sleep: if he does, it takes over.', read(134, 'Shukaku.'), read(135, 'Gaara falls asleep.')),
        at(136, 'At the end of the Konoha invasion Gaara let it loose in full; Naruto, riding Gamabunta disguised as a fox, woke Gaara and broke the beast\'s hold.', read(135, 'The toad becomes a fox.'), read(136, 'Gaara wakes.')),
        at(261, 'Akatsuki captured Gaara and drew it out of him, which killed him until Chiyo gave her own life to revive him.', read(261, 'Extraction complete.'), read(278, 'Naruto\'s grief.')),
        at(660, 'Freed in the war, it fought Madara beside Gaara — and for the first time treated him as an equal.', read(655, 'Free.'), read(660, 'As equals.')),
      ],
    },

    isobu: {
      tagline: 'The Three-Tails, a beast of the lakes.',
      intro: [
        at(317, 'A huge turtle-like beast of the Land of Water, hostless when Deidara and Tobi tracked it down in a lake and captured it for Akatsuki.', read(317, 'The Three-Tails.'), read(329, 'Sealing the Three-Tails.')),
        at(572, 'Its name, Isobu, it gave to Naruto in the war.', read(572, 'Nine names.')),
        at(629, 'Years before, it had been sealed inside Rin Nohara in a plot against Konoha.', read(629, 'How Rin died.')),
      ],
    },

    'son-goku': {
      tagline: 'The Four-Tails, a beast of lava.',
      intro: [
        now('One of the nine tailed beasts: the Four-Tails.'),
        at(568, 'An ape-like beast of lava, sealed in Iwagakure\'s Rōshi before Akatsuki took it. Revived in the war as one of Tobi\'s puppets, it swallowed Naruto whole.', read(568, 'The Four-Tails.')),
        at(570, 'Naruto, inside it, pulled out the rod controlling it. The beast warned it would not trust him just for that — then gave him a share of its chakra.', read(569, 'Earn its trust.'), read(570, 'Son Gokū\'s gift.')),
        at(572, 'It insists on its name: Son Gokū.', read(572, 'Nine names.')),
      ],
    },

    gyuki: {
      tagline: 'The Eight-Tails, Killer B\'s partner.',
      intro: [
        at(413, 'The ox-headed, eight-tentacled beast sealed in Killer B of Kumogakure. B controls it fully; when Taka cornered him, B transformed and nearly crushed them.', read(413, 'The Eight-Tails.'), read(415, 'The beast burns.')),
        at(497, 'It lent its power to Naruto inside his own mind, holding off the Nine-Tails while Naruto worked to master it.', read(497, 'B\'s protection.')),
        at(572, 'In the war it fought beside Naruto and the Nine-Tails, and shared its name: Gyūki.', read(567, 'The beasts speak.'), read(572, 'Nine names.')),
        at(690, 'Taken into the statue with the others, it was freed again when the war ended.', read(655, 'Free.'), read(690, 'Brought home.')),
      ],
    },

    'white-zetsu': {
      tagline: 'Pale, plant-like soldiers in their thousands.',
      intro: [
        now('The pale half of Akatsuki\'s plant-like spy, Zetsu.'),
        at(512, 'Tobi revealed that there are a hundred thousand of them — an army grown for the war.', read(512, 'A hundred thousand.')),
        at(545, 'They can copy a person down to their chakra, which made them perfect infiltrators. They were grown from the First Hokage\'s cells.', read(540, 'Tonton.'), read(545, 'The First Hokage\'s cells.')),
        at(603, 'One of them found Obito crushed under a boulder and helped him recover for Madara.', read(602, 'Half a body.'), read(603, 'Rehabilitation.')),
        at(679, 'Their true origin was darker: they were people caught in Kaguya\'s Infinite Tsukuyomi long ago.', read(679, 'Everyone\'s chakra.')),
      ],
    },

    /* -------------------- Summons -------------------- */
    gamabunta: {
      tagline: 'The pipe-smoking chief of the toads.',
      intro: [
        now('The chief of Mount Myōboku\'s toads, a giant who carries a sword and a pipe and does not suffer fools.'),
        at(96, 'Naruto first summoned him by accident, and won his respect by clinging to his back for a whole day.', read(95, 'Gamabunta.'), read(96, 'Gamabunta acknowledges Naruto.')),
        at(136, 'Against Gaara\'s Shukaku he let Naruto transform him into a fox for the final clash.', read(134, 'Gamabunta joins.'), read(135, 'The toad becomes a fox.')),
        at(170, 'He fought Manda and Katsuyu when the three Sannin summoned at once.', read(170, 'Snake, slug and toad.')),
        at(503, 'Sixteen years earlier, he had pinned down the Nine-Tails for the Fourth Hokage.', read(503, 'Gamabunta holds it.')),
      ],
    },

    gamakichi: {
      tagline: 'Gamabunta\'s son.',
      intro: [
        at(131, 'A small orange toad, Gamabunta\'s son, and the first toad that took to Naruto as a friend.', read(131, 'Gamakichi.'), read(132, 'Naruto protects the toad.')),
        at(410, 'By Part II he had grown large, and he was there for Naruto\'s sage training on Mount Myōboku.', read(409, 'One with nature.')),
        at(633, 'In the war Naruto summoned him beside Sakura\'s slug and Sasuke\'s snake, as their teachers once had.', read(633, 'Three summons.')),
      ],
    },

    katsuyu: {
      tagline: 'The healing slug of Shikkotsu Forest.',
      intro: [
        now('A giant slug of Shikkotsu Forest, polite and gentle.'),
        at(170, 'Tsunade\'s summon, an enormous slug that can split into countless small ones.', read(170, 'Snake, slug and toad.')),
        at(441, 'During Pain\'s attack, small slugs spread across Konoha and passed Tsunade\'s healing chakra to the wounded.', read(422, 'Katsuyu spreads out.'), read(441, 'No one was harmed.')),
        at(650, 'In the war she did the same across the whole battlefield, carrying Tsunade\'s chakra to the Alliance.', read(633, 'Three summons.'), read(650, 'Katsuyu heals.')),
      ],
    },

    fukasaku: {
      tagline: 'The elder Toad Sage of Mount Myōboku.',
      intro: [
        now('An elderly toad of Mount Myōboku, small in size and great in standing.'),
        at(376, 'An old toad of Mount Myōboku, master of senjutsu and Jiraiya\'s teacher. He carried the Great Toad Sage\'s prophecy of a student who would change the world.', read(376, 'The sage toads.'), read(376, 'The prophecy.')),
        at(383, 'He and his wife Shima fought Pain at Jiraiya\'s side, and he escaped with Jiraiya\'s last message.', read(377, 'Absorbed.'), read(383, 'Fukasaku escapes.')),
        at(412, 'He then taught Naruto to gather natural energy and enter Sage Mode.', read(409, 'To Mount Myōboku.'), read(412, 'What it takes.')),
        at(435, 'He was killed defending Naruto in Konoha.', read(435, 'Fukasaku falls.')),
      ],
    },

    shima: {
      tagline: 'Fukasaku\'s wife, a Toad Sage.',
      intro: [
        now('An elderly toad of Mount Myōboku, small, sharp-tongued and fond of cooking.'),
        at(376, 'A Toad Sage of Mount Myōboku and Fukasaku\'s wife. With him she sat on Jiraiya\'s shoulders to fuse with him in Sage Mode against Pain.', read(376, 'The sage toads.'), read(377, 'Absorbed.')),
        at(437, 'She came back to Konoha with Naruto, and saw her husband die there.', read(430, 'Naruto returns.'), read(435, 'Fukasaku falls.')),
      ],
    },

    akamaru: {
      tagline: 'Kiba\'s ninja dog.',
      intro: [
        now('Kiba Inuzuka\'s ninja dog and constant companion, small enough as a pup to ride on his head.'),
        at(77, 'He fights in step with Kiba; in the preliminaries Naruto beat them both.', read(76, 'Three Kibas.'), read(77, 'Turned against each other.')),
        at(203, 'On the mission to bring Sasuke back he and Kiba fused into a two-headed wolf against the Sound\'s Sakon and Ukon.', read(203, 'The two-headed wolf.')),
        at(282, 'By Part II he had grown big enough for Kiba to ride.', read(282, 'Looking for members.')),
      ],
    },

    /* -------------------- Konoha -------------------- */
    shizune: {
      tagline: 'Tsunade\'s assistant and a skilled medical ninja.',
      intro: [
        now('Tsunade\'s assistant and travelling companion, never far from the pig Tonton.'),
        at(156, 'A medical ninja herself, she fights with poison needles fired from her sleeve.', read(156, 'Shizune strikes.')),
        at(166, 'She stood with Naruto against Orochimaru and Kabuto when Tsunade could not.', read(164, 'Changing ground.'), read(166, 'Snakes in the swamp.')),
        at(429, 'When Pain attacked Konoha she was killed protecting the secret of Naruto\'s whereabouts.', read(428, 'Shizune caught.'), read(429, 'Shizune\'s death.')),
        at(449, 'She was brought back to life with the rest of the fallen.', read(449, 'Everyone returns.')),
      ],
    },

    'konohamaru-sarutobi': {
      tagline: 'The Third Hokage\'s grandson, Naruto\'s self-appointed student.',
      intro: [
        at(2, 'The Third Hokage\'s grandson. Tired of being treated only as "the honourable grandson", he latched onto Naruto, the one person who called him by his name.', read(2, 'Wanting to be called by name.')),
        at(2, 'Naruto taught him that there is no shortcut to becoming Hokage — and the Sexy Technique, which he used on his tutor Ebisu.', read(2, 'No shortcut to Hokage.'), read(2, 'Harem Technique against Ebisu.')),
        at(139, 'He wept at his grandfather\'s funeral.', read(139, 'The funeral.')),
        at(428, 'When Pain attacked he stood his ground and defeated one of Pain\'s bodies with a Rasengan of his own.', read(427, 'Konohamaru fights.'), read(428, 'Konohamaru\'s Rasengan.')),
        at(700, 'Fifteen years later, with Naruto as Hokage, he remarks with Iruka on how alike Naruto and his son are.', read(700, 'The Seventh Hokage.')),
      ],
    },

    ebisu: {
      tagline: 'An elite tutor of Konoha.',
      intro: [
        at(2, 'A special jōnin who tutored Konohamaru — until Naruto\'s Sexy Technique floored him.', read(2, 'Harem Technique against Ebisu.')),
        at(90, 'Kakashi asked him to train Naruto for the finals; he lasted until Jiraiya knocked him out at the hot springs.', read(89, 'Kakashi passes Naruto on.'), read(90, 'The man at the hot springs.')),
        at(426, 'During Pain\'s attack he shielded Konohamaru until he could fight no more.', read(426, 'Ebisu holds out.')),
        at(668, 'Long ago he had been Might Guy\'s genin teammate.', read(668, 'Might Duy.')),
      ],
    },

    'anko-mitarashi': {
      tagline: 'The proctor of the Forest of Death, once Orochimaru\'s student.',
      intro: [
        now('A special jōnin of Konoha, loud, fearless and fond of dango.'),
        at(45, 'The brash proctor of the Chūnin Exams\' second stage, who welcomed the candidates to the Forest of Death with a kunai and a smile.', read(44, 'Anko takes over.'), read(45, 'Anko cuts Naruto\'s cheek.')),
        at(50, 'She was once Orochimaru\'s student, and carries his cursed seal. When she found him in the forest she tried to stop him alone, and failed.', read(49, 'Anko recognises Orochimaru.'), read(50, 'Anko confronts Orochimaru.')),
        at(517, 'Years later she tracked Kabuto down and was defeated by him.', read(516, 'Anko stays behind.'), read(517, 'Anko falls.')),
        at(593, 'Sasuke later used the seal on her body to bring Orochimaru back.', read(593, 'From Anko\'s seal.')),
      ],
    },

    'inoichi-yamanaka': {
      tagline: 'Head of the Yamanaka clan and Ino\'s father.',
      intro: [
        now('Ino\'s father and head of the Yamanaka clan, which reads and enters minds. With Shikaku and Chōza he formed the Ino–Shika–Chō trio.'),
        at(425, 'During Pain\'s attack he searched a captured Rain ninja\'s mind and found the memory of a dead woman\'s body — which turned out to be one of Pain\'s.', read(424, 'A woman\'s body.'), read(425, 'The woman from the memory.')),
        at(613, 'In the war he linked the Alliance\'s minds from headquarters, and died there with Shikaku when the Ten-Tails struck it — passing on their last plan as he did.', read(612, 'The Alliance strategy.'), read(613, 'Headquarters struck.'), read(614, 'No time to grieve.')),
      ],
    },

    'choza-akimichi': {
      tagline: 'Head of the Akimichi clan and Chōji\'s father.',
      intro: [
        now('Chōji\'s warm-hearted father and head of the Akimichi clan, the third of the Ino–Shika–Chō trio.'),
        at(427, 'Wounded in Pain\'s attack, he sent Chōji to carry the secret of Pain\'s bodies to Tsunade.', read(423, 'The secret of the Deva Path.'), read(427, 'Chōji\'s report.')),
        at(533, 'In the war he watched his son grow the clan\'s butterfly wings against the reanimated Asuma.', read(533, 'Butterfly wings.')),
      ],
    },

    'hiashi-hyuga': {
      tagline: 'Head of the Hyūga clan and Hinata\'s father.',
      intro: [
        now('The stern head of the Hyūga clan, father of Hinata and Hanabi, and uncle of Neji.'),
        at(105, 'His twin brother Hizashi, Neji\'s father, died in his place to settle a dispute with Kumogakure. After Neji\'s defeat by Naruto, Hiashi told him the truth — that Hizashi had chosen it — and bowed to him.', read(102, 'The Kumogakure incident.'), read(105, 'Hiashi\'s story.'), read(105, 'Hiashi bows.')),
        at(615, 'He fought in the war and saw Neji fall.', read(614, 'Hiashi\'s warning.'), read(615, 'So many dead.')),
      ],
    },

    /* -------------------- Land of Waves -------------------- */
    tazuna: {
      tagline: 'The bridge builder of the Land of Waves.',
      intro: [
        now('An old bridge builder from the Land of Waves, rarely without a bottle of sake.'),
        at(11, 'A hard-drinking bridge builder who hired Team 7 as a simple escort, hiding that the tycoon Gatō had sent killers after him.', read(9, 'From a stray cat to a C-rank escort.'), read(11, 'Tazuna explains Gatō.')),
        at(11, 'His bridge was meant to end Gatō\'s grip on the island; the village was too poor to pay for real protection.', read(11, 'The bridge and the fee.')),
        at(33, 'Once Gatō fell, the bridge was finished — and named after Naruto.', read(33, 'The bridge is finished.')),
      ],
    },

    inari: {
      tagline: 'Tazuna\'s grandson.',
      intro: [
        now('A sullen boy of the Land of Waves who lives with his mother Tsunami and grandfather Tazuna.'),
        at(20, 'Tazuna\'s young grandson. He stopped believing in heroes after Gatō publicly executed Kaiza, the man he loved as a father.', read(20, 'Kaiza, the man Inari loved.'), read(20, 'Gatō executes Kaiza.')),
        at(23, 'Naruto\'s stubbornness got through to him: when Gatō\'s thugs came for his mother, he stood up to them.', read(22, 'Naruto and Inari clash.'), read(23, 'Inari stands up.')),
        at(33, 'He then rallied the villagers to face Gatō\'s men on the bridge.', read(33, 'The villagers stand up.')),
      ],
    },

    /* -------------------- Sound genin -------------------- */
    'dosu-kinuta': {
      tagline: 'A Sound genin who fights with sound waves.',
      intro: [
        now('The bandaged leader of a Sound genin team, whose gauntlet turns sound into attacks on the inner ear.'),
        at(56, 'On Orochimaru\'s orders his team attacked Team 7 in the Forest of Death, and withdrew after Sasuke\'s cursed seal awoke.', read(51, 'The Sound genin confront Sakura.'), read(56, 'Sakura holds him back.')),
        at(87, 'He beat Chōji in the preliminaries, and realised his team had only been bait.', read(87, 'Dosu beats Chōji.'), read(87, 'Dosu sees the truth.')),
        at(91, 'He went after Gaara before the finals, and Gaara killed him.', read(91, 'Dosu hunts Gaara.')),
      ],
    },

    'zaku-abumi': {
      tagline: 'A Sound genin who blasts air from his palms.',
      intro: [
        now('A cocky Sound genin who fires blasts of compressed air from tubes in his palms.'),
        at(56, 'In the Forest of Death the cursed-seal-crazed Sasuke broke both his arms.', read(56, 'Sasuke breaks Zaku\'s arms.')),
        at(69, 'He refused to quit the preliminaries regardless and lost to Shino.', read(69, 'Zaku refuses pity.'), read(69, 'Shino\'s insects.')),
        at(123, 'Orochimaru later used his body as a vessel to bring back the First and Second Hokage.', read(123, 'Two souls sealed.')),
      ],
    },

    'kin-tsuchi': {
      tagline: 'A Sound kunoichi who fights with bells and needles.',
      intro: [
        now('The Sound team\'s kunoichi, who uses bells on threads to cast genjutsu.'),
        at(53, 'In the Forest of Death she held Sakura by the hair, until Sakura cut it off to break free.', read(53, 'Sakura cuts her hair.')),
        at(74, 'Shikamaru beat her in the preliminaries by steering her into a wall with his shadow.', read(74, 'Shadows along the strings.'), read(74, 'Head against the wall.')),
        at(123, 'Orochimaru later used her body as a vessel to bring back the First and Second Hokage.', read(123, 'Two souls sealed.')),
      ],
    },

    /* -------------------- Kumogakure -------------------- */
    omoi: {
      tagline: 'A Kumogakure genin who worries about everything.',
      intro: [
        now('A young shinobi of Kumogakure who carries a sword and a lollipop.'),
        at(419, 'A genin of Kumogakure on Team Samui with Karui, who thinks through the worst outcome of everything.', read(419, 'Team Samui departs.')),
        at(454, 'He came to Konoha seeking information on Sasuke after Killer B\'s capture.', read(452, 'Questions from Kumogakure.'), read(454, 'Nothing against Sasuke.')),
        at(518, 'In the war he fought in the Surprise Attack Division against the reanimated Sasori and Deidara.', read(517, 'Omoi\'s worries.'), read(518, 'Sasori and Deidara caught.')),
      ],
    },

    darui: {
      tagline: 'The Raikage\'s right hand, with black lightning.',
      intro: [
        now('A tall, sleepy-eyed jōnin of Kumogakure who finds most things a drag.'),
        at(461, 'A laid-back jōnin and bodyguard to the Fourth Raikage, wielding a cleaver and a rare black lightning. He fought Taka at the Kage Summit.', read(461, 'Kumogakure vs Taka.')),
        at(529, 'In the war he led the First Division and sealed the reanimated Gold and Silver Brothers with their own treasure.', read(526, 'The Gold and Silver Brothers.'), read(528, 'Ginkaku sealed.'), read(529, 'Golden bonds.')),
      ],
    },

    /* -------------------- Reanimated Kage -------------------- */
    mu: {
      tagline: 'The Second Tsuchikage, reanimated for the war.',
      intro: [
        now('A former Tsuchikage of Iwagakure.'),
        at(524, 'The Second Tsuchikage, brought back by Kabuto\'s reanimation: bandaged from head to toe, able to vanish from sight, and a master of Dust Release.', read(524, 'Mū uncovered.'), read(546, 'Old and new Kage.')),
        at(558, 'He had taught the current Tsuchikage, Ōnoki.', read(558, 'Mū\'s other half.')),
        at(560, 'One half of him was sealed, but the other used the reanimation itself to bring Madara Uchiha to the battlefield.', read(553, 'Mū sealed.'), read(558, 'Mū\'s other half.'), read(560, 'Madara Uchiha.')),
      ],
    },

    'a-third-raikage': {
      tagline: 'The Third Raikage, reanimated for the war.',
      intro: [
        now('A former Raikage of Kumogakure, remembered as one of its strongest leaders.'),
        at(553, 'The Third Raikage, predecessor of the Fourth, brought back by Kabuto. His body was the toughest shield in the shinobi world and his four-finger thrust its sharpest spear.', read(525, 'Four Kage.'), read(553, 'The Third Raikage.')),
        at(555, 'Naruto broke through by turning the Raikage\'s own spear against his shield.', read(555, 'His own technique.')),
      ],
    },

    'gengetsu-hozuki': {
      tagline: 'The Second Mizukage, reanimated for the war.',
      intro: [
        at(525, 'The Second Mizukage, brought back by Kabuto: a showman of the Hōzuki clan with a mastery of illusions and clones.', read(525, 'Four Kage.')),
        at(558, 'In the war he fought Gaara and Ōnoki with oil-laced water, a giant clam\'s mirage and a fast clone made of steam, until Gaara sealed him — having enjoyed himself, he said.', read(556, 'Oily water.'), read(557, 'Steam becomes a boy.'), read(558, 'The Mizukage sealed.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
