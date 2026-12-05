import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, at, epilogue, now, read, sequel, wiki } from './enrichmentKit.ts';

/**
 * Batch 49 — biography audit (Dec 2026), the last "Needs improvement" group: the toads
 * of Mount Myōboku, Katsuyu, Mifune, the Fire Daimyō, and two characters of the sequel
 * era (limited to its opening). Each intro replaces the earlier one and keeps every earlier
 * fact at the same or a later gate.
 */
export const batch49: Enrichment = {
  characters: {
    fukasaku: {
      intro: [
        now('An elderly toad of Mount Myōboku, small in size and great in standing.'),
        at(376, 'An old toad of Mount Myōboku, master of senjutsu and Jiraiya\'s teacher. He carried the Great Toad Sage\'s prophecy of a student who would change the world.', read(376, 'The sage toads.'), read(376, 'The prophecy.')),
        at(383, 'He and his wife Shima fought Pain at Jiraiya\'s side, working out that the Paths shared their sight, and he escaped with Jiraiya\'s last message, written on his back.', read(377, 'Shared sight.'), read(382, 'The last message.'), read(383, 'Fukasaku escapes.')),
        at(405, 'He brought Konoha the news of Jiraiya\'s death and the coded message.', read(404, 'The news.'), read(405, 'Naruto blames Tsunade.')),
        at(412, 'He then taught Naruto to gather natural energy and enter Sage Mode: to be perfectly still, become one with nature, and never give up.', read(408, 'Fukasaku\'s offer.'), read(410, 'Perfect stillness.'), read(412, 'What it takes.')),
        at(425, 'He meant to fuse with Naruto so he could keep Sage Mode in battle, but the Nine-Tails rejected him every time.', read(420, 'A flaw and a fix.'), read(425, 'Fusion rejected.')),
        at(435, 'In Konoha he summoned Naruto\'s reserve clones to restore his Sage Mode, and he was killed defending Naruto while preparing the sound genjutsu that had beaten Pain once before.', read(433, 'The reserve clone.'), read(435, 'Fukasaku falls.')),
      ],
    },
    gamakichi: {
      intro: [
        at(131, 'A small orange toad, Gamabunta\'s son, and the first toad that took to Naruto as a friend.', read(131, 'Gamakichi.')),
        at(134, 'When Naruto shielded him from Gaara, Gamakichi told his reluctant father, and Gamabunta joined the fight.', read(132, 'Naruto protects the toad.'), read(134, 'Gamabunta joins.')),
        at(170, 'He turned up again in the battle of the three Sannin with his little brother Gamatatsu, greeting their father.', read(165, 'Snakes and a small toad.'), read(170, 'Snake, slug and toad.')),
        at(410, 'By Part II he had grown large, and he was there for Naruto\'s sage training on Mount Myōboku — telling him, unhelpfully, that he would have to start by dying.', read(409, 'One with nature.'), read(410, 'Perfect stillness.')),
        at(431, 'During Pain\'s attack, Naruto had him carry the exhausted Tsunade to safety.', read(431, 'Tsunade to safety.')),
        at(633, 'In the war Naruto summoned him beside Sakura\'s slug and Sasuke\'s snake, as their teachers once had.', read(633, 'Three summons.')),
        at(642, 'Naruto was amazed at how much he had grown and sent him against the Ten-Tails; he struck Obito with his sticky oil before the summoning ran out.', read(634, 'Three tasks.'), read(642, 'The title of Hokage.')),
      ],
    },
    gamatatsu: {
      intro: [
        at(166, 'Gamakichi\'s little brother: a small, sleepy toad Naruto summoned when he was trying for something bigger. Always hungry, he asked whether they had to wait for the injured Naruto to die before they got snacks.', read(166, 'Gamatatsu.'), wiki(166, 'Gamatatsu', 'Snacks.')),
        at(170, 'He greeted his father in the middle of the battle of the three Sannin, too busy to notice the giant snake Manda staring at him until Gamakichi told him to run.', read(170, 'Snake, slug and toad.'), wiki(170, 'Gamatatsu', 'Manda.')),
        animeOnly('In the anime he is naive and curious, calls his father "daddy", and is still waiting, years later, for the snacks Naruto promised him.', anime('naruto', 0, 'Gamatatsu', 'Gamatatsu in the anime.')),
      ],
    },
    gamamaru: {
      intro: [
        now('The ancient Great Toad Sage of Mount Myōboku, who dreams prophecies. He foretold that Jiraiya would find a student who would change the world.'),
        at(379, 'Old and forgetful but wise, he respected Jiraiya, and urged the bickering Fukasaku and Shima to work with him.', wiki(379, 'Gamamaru', 'Gamamaru and Jiraiya.')),
        at(449, 'After Pain\'s defeat he realised that the children of the prophecy were both of Jiraiya\'s pupils — Nagato and Naruto.', wiki(449, 'Gamamaru', 'Children of the Prophecy.')),
        at(489, 'Asked whether Naruto should be given the key to the Nine-Tails\' seal, he foresaw that Naruto would meet a creature with octopus tentacles and fight a young man with powerful eyes, and let the key be given.', wiki(489, 'Gamamaru', 'The key to the seal.')),
        at(671, 'Long before, he had foretold to the Sage of the Six Paths that a mischievous blue-eyed boy would one day unite the tailed beasts.', wiki(671, 'Gamamaru', 'The prophecy to Hagoromo.')),
      ],
    },
    katsuyu: {
      intro: [
        now('A giant slug of Shikkotsu Forest, polite and gentle.'),
        at(170, 'Tsunade\'s summon, an enormous slug that can split into countless small ones. In the battle of the three Sannin she carried the wounded Naruto to Shizune.', read(170, 'Snake, slug and toad.')),
        at(441, 'During Pain\'s attack, small slugs spread across Konoha and passed Tsunade\'s healing chakra to the wounded. She told Naruto afterwards that in his rampage he had harmed no one, and that Hinata was safe.', read(422, 'Katsuyu spreads out.'), read(441, 'No one was harmed.')),
        at(601, 'When Madara cut Tsunade in two, Tsunade summoned her and sent her to bring the other fallen Kage to her first.', read(601, 'The fallen Kage.')),
        at(635, 'Sakura summoned her to heal the Alliance, and she was wary when Orochimaru came to restore Tsunade.', read(634, 'Three tasks.'), read(635, 'Tsunade restored.')),
        at(650, 'In the war she did the same across the whole battlefield, carrying Tsunade\'s chakra to the Alliance; many of her clones died when the God Tree drained everyone\'s chakra, and Tsunade and Sakura summoned a tenth of her body for the shinobi to recover on.', read(647, 'Shikamaru falls.'), read(650, 'Katsuyu heals.')),
      ],
    },
    mifune: {
      intro: [
        now('The aged general of the Land of Iron\'s samurai, a neutral country with no hidden village. Calm and disciplined, he keeps the Kage on track as a neutral mediator.'),
        at(458, 'He hosted the Five Kage Summit, and proposed Danzō as commander of the allied shinobi forces — until Danzō was caught using Shisui\'s eye to sway him. He took responsibility for his words rather than blame them all on Danzō.', read(458, 'Mifune\'s proposal.'), read(459, 'Shisui\'s eye.'), wiki(461, 'Mifune', 'Mifune takes responsibility.')),
        at(465, 'When Sasuke burst into the hall, Mifune drew on him at once.', read(465, 'Mifune\'s blade.')),
        at(532, 'In the war he led the samurai against the reanimated Hanzō of Amegakure, who had once spared his life. Long ago, the only samurai to stand his ground against Hanzō, he had lain poisoned until Hanzō gave him the antidote; now he cut through Hanzō\'s ninjutsu between hand signs. Reminded of that, Hanzō broke free of Kabuto\'s control long enough to be sealed.', read(531, 'Between the seals.'), read(532, 'An old kindness.'), read(532, 'Hanzō\'s will.')),
        at(650, 'His samurai joined the Kage in the assault on the God Tree.', read(650, 'The assault on the tree.')),
      ],
    },
    'fire-daimyo-part-i-ii': {
      intro: [
        now('The ruling lord of the Land of Fire, whom Konoha serves. Fickle and indecisive, he leaves hard choices to his advisers.'),
        at(450, 'After the Third Hokage\'s death his council chose Jiraiya as the next Hokage. With Tsunade in a coma after Pain\'s attack, he had to choose a new Hokage; he liked Shikaku\'s suggestion of Kakashi, but Danzō talked him round.', wiki(140, 'Fire_Daimyō_(Part_I–II)', 'Jiraiya chosen.'), read(450, 'The Sixth Hokage.')),
        at(488, 'He was about to appoint Kakashi when word came that Tsunade had woken.', read(488, 'Not yet Hokage.')),
        at(536, 'In the war he and the other daimyō were hidden away, bored and playing cards, when Black Zetsu came for them.', read(536, 'Defending the daimyō.')),
      ],
    },
    'doshu-goetsu': {
      intro: [
        now('A Konoha genin of the generation after the war.'),
        at(700, 'In the sequel he is one of Boruto Uzumaki\'s classmates at the Academy, a responsible boy loyal to his friends and skilled in sealing techniques and teamwork ninjutsu. He was there when Boruto crashed a train into the Hokage Monument on entrance day, and with the rest of the class he took on Kakashi in the graduation test.', epilogue, sequel('Dōshu at the Academy.')),
      ],
    },
    misuno: {
      intro: [
        now('A bodyguard to the Mizukage in the generation after the war.'),
        at(700, 'After the war she guards the Sixth Mizukage, Chōjūrō, and escorted him to the Kage Summits held in Konoha, where she heard Sasuke report what he had learned of Kaguya and the White Zetsu army. Devoted to Kirigakure and her duty, she is an analytical fighter with a quick tantō, her face half-covered by a mask.', epilogue, sequel('Misuno, the Mizukage\'s bodyguard.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
