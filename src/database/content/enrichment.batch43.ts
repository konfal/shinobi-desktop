import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, at, now, read } from './enrichmentKit.ts';

/**
 * Batch 43 — biography audit (Dec 2026), "Needs improvement" group: the Ōtsutsuki of
 * the ancient past, the Ten-Tails, the Zetsu, and Madara's brother Izuna. Everything about
 * the ancient past is told late in the manga (ch. 670 on), so the Ōtsutsuki entries sit
 * behind their own late reveals. Each intro replaces the earlier one and keeps every
 * earlier fact at the same or a later gate.
 */
export const batch43: Enrichment = {
  characters: {
    'izuna-uchiha': {
      intro: [
        at(386, 'Madara\'s younger brother and rival in the days before Konoha, when the Uchiha and Senju were at constant war. The two pushed each other, and Madara\'s gifts grew with the competition. When Madara\'s Mangekyō left him blind, it was Izuna\'s eyes that gave him back his sight.', read(386, 'Madara\'s rise.'), read(386, 'A brother\'s eyes.')),
        at(399, 'Tobi told Sasuke that Izuna had given up his eyes willingly, for the sake of his brother.', read(399, 'Uchiha and Senju.')),
        at(624, 'As boys, he and Tobirama were the targets their fathers chose to strike at, to break Hashirama and Madara — the attack that ended Hashirama and Madara\'s childhood friendship. Years later Tobirama dealt him his fatal wound in the clan wars, and Madara, with Izuna\'s eyes, refused Hashirama\'s offer of peace.', read(624, 'Protecting brothers.'), read(624, 'Izuna\'s eyes.')),
      ],
    },
    'indra-otsutsuki': {
      intro: [
        now('The elder son of the Sage of Six Paths, a prodigy who believed power was the path to peace and the first to wield Susanoo.'),
        now('A solitary genius who needed no one, he was everything his father\'s younger son was not.', read(670, 'Two sons.')),
        now('Passed over in favour of his brother Asura, he turned against him; the feud passed to their descendants, the Uchiha and the Senju.'),
        now('His chakra was reborn in Madara and, later, in Sasuke.', read(671, 'Asura and Indra.')),
        animeOnly('In the anime he was the first to see that ninshū\'s chakra could be turned to practical use, and others followed his lead. Sent to save a land made sick by a God Tree sapling, he solved it in days by forcing its people with his Sharingan; when Hagoromo chose Asura instead, he attacked his brother and left.', anime('shippuden', 466, 'Indra_Ōtsutsuki', 'The two missions.')),
        at(686, 'When Kaguya returned, Hagoromo drew on the chakra of his two sons, still mixed in Madara\'s body, to reappear before the Hokage.', read(686, 'The Sage and the Hokage.')),
      ],
    },
    'asura-otsutsuki': {
      intro: [
        now('The younger son of the Sage of Six Paths. Without his brother\'s gifts, he grew strong through hard work and the bonds he formed with others.'),
        now('Dismissed as hopeless when he was young, he learned to rely on others, and his father agreed with his ideals.', read(670, 'Two sons.')),
        now('Chosen as his father\'s successor, he became the ancestor of the Senju. His chakra was reborn in Hashirama and, later, in Naruto.', read(671, 'Asura and Indra.')),
        animeOnly('In the anime, sent with his brother on a test to decide the Sage\'s successor, he spent months working beside the people of a struggling land, sharing their hardships, until he found a lasting source of water for them. His father chose him for that, and Indra turned on him; their fight began the feud carried on by their descendants.', anime('shippuden', 466, 'Asura_Ōtsutsuki', 'The two missions.')),
        at(686, 'When Kaguya returned, Hagoromo drew on the chakra of his two sons, still mixed in Madara\'s body, to reappear before the Hokage.', read(686, 'The Sage and the Hokage.')),
      ],
    },
    'hagoromo-otsutsuki': {
      intro: [
        now('The Sage of Six Paths: the founder of ninshū, the creed from which ninjutsu grew, and the first jinchūriki of the Ten-Tails.'),
        now('Long ago his mother ate the fruit of the God Tree. He and his brother fought the beast her power became in order to redeem her, and in time he split that power apart.', read(670, 'The Sage\'s story.')),
        now('He divided the Ten-Tails\' chakra into the nine tailed beasts and sealed its husk in the moon. With his brother Hamura he had sealed away their mother, Kaguya.'),
        now('He named his younger son Asura his successor over the gifted elder son, Indra, beginning a rivalry reborn generation after generation — in Hashirama and Madara, and in Naruto and Sasuke.'),
        at(673, 'He gave Naruto and Sasuke a share of his power to stop Madara.', read(671, 'The Sage\'s power.')),
        at(686, 'When Kaguya returned, he appeared to the reanimated Hokage through his sons\' chakra in Madara\'s remains and asked their help with a technique that needed more chakra than he had left.', read(683, 'The Hokage and the Sage.'), read(686, 'The Sage and the Hokage.')),
        at(691, 'Once she was sealed, he praised Team 7, honoured Kakashi as a mentor, and began releasing the Kage to the Pure Land.', read(691, 'Congratulations.'), read(691, 'Happy birthday.')),
        at(693, 'He told Kakashi of his sons, regretting that he had unintentionally set everything in motion.', read(693, 'The promise.')),
      ],
    },
    'hamura-otsutsuki': {
      intro: [
        now('The brother of Hagoromo, the Sage of the Six Paths. According to the databook he was the younger of Kaguya\'s twin sons, the first people born with chakra.'),
        now('When their mother\'s power turned into the monstrous Ten-Tails, he fought it beside his brother to redeem her.', read(670, 'The Sage\'s story.')),
        at(681, 'With Hagoromo he sealed away their mother, Kaguya. When Naruto and Sasuke later faced her, she saw her two sons in them, wept, and declared that she hated them.', read(681, 'Kaguya\'s tears.'), read(681, 'A shared resolve.')),
        at(690, 'Naruto and Sasuke sealed her again as the brothers once had, the sun and the moon covering her third eye.', read(690, 'Kaguya sealed.')),
        now('Afterwards, according to the databook, he and his clan went to the moon to guard their mother\'s sealed remains.'),
      ],
    },
    'kaguya-otsutsuki': {
      intro: [
        now('A princess who ate the fruit of the God Tree and became the first being with chakra, ruling the world with its power.'),
        now('She ended the wars of her time single-handedly and was worshipped for it, but her power so far exceeded humanity that people came to fear her as a demon with two terrible eyes.', read(670, 'The Sage\'s story.'), read(671, 'A feared goddess.')),
        now('Sealed long ago by her sons Hagoromo and Hamura, she returned through Black Zetsu\'s centuries of scheming: once the Infinite Tsukuyomi drained the world\'s chakra into Madara, Zetsu turned him into her vessel.', read(679, 'Kaguya revived.')),
        at(681, 'She treated the world as her nursery and all chakra as hers alone, weeping when Naruto and Sasuke reminded her of the sons she hated. Black Zetsu revealed that he was her will, created to bring her back.', read(679, 'A dimension of lava.'), read(681, 'Kaguya\'s tears.'), read(681, 'A shared resolve.')),
        at(682, 'She fought by shifting her enemies between whole dimensions — lava, ice, desert, and one of crushing gravity.', read(682, 'Frozen.'), read(686, 'Obito\'s sacrifice.')),
        at(691, 'Naruto and Sasuke sealed her away again.', read(690, 'Kaguya sealed.')),
      ],
    },
    'ten-tails': {
      intro: [
        at(467, 'In legend, a monster with ten tails once threatened the world until the Sage of the Six Paths defeated it, split its chakra into nine beasts and sealed its body away.', read(467, 'The legend of the Sage and the Ten-Tails.')),
        at(594, 'The Gold and Silver Brothers had once taken in some of its chakra, and Kurama knew exactly what it was.', read(594, 'Kurama speaks.')),
        at(610, 'In the war, Obito and Madara revived it from the statue that had swallowed the beasts. Having no feelings or ideals, it felt like natural energy; only Sage Mode could sense how strong it really was.', read(609, 'Too late.'), read(610, 'Undetectable.')),
        at(613, 'It grew by the minute, and one of its volleys destroyed the Alliance\'s headquarters.', read(609, 'Too late.'), read(613, 'The beast grows.')),
        at(614, 'Neji died shielding Naruto and Hinata from its wooden spikes.', read(614, 'Neji\'s sacrifice.')),
        at(632, 'The four reanimated Hokage trapped it in a barrier while the Alliance fought on.', read(632, 'Contained.')),
        at(646, 'Obito sealed it inside himself to become its jinchūriki, and later it took the form of a vast tree, the God Tree, draining the chakra of everyone on the battlefield.', read(638, 'Sealed inside.'), read(646, 'The God Tree.')),
        at(671, 'The Sage himself later revealed what it really was: his mother Kaguya, merged with the God Tree to take back the world\'s chakra.', read(670, 'The Sage\'s story.')),
      ],
    },
    'tobi-zetsu': {
      intro: [
        now('A White Zetsu with a spiral pattern on its face.'),
        at(603, 'The spiral-faced White Zetsu that looked after the crushed young Obito in Madara\'s hideout, chattering all the while and fascinated by bodily functions it did not need.', read(603, 'Strange companions.')),
        at(604, 'When Obito broke out of the cave, it wrapped itself around him as armour and relayed news of his friends as he ran.', read(604, 'Breaking out.'), read(604, 'What he saw.')),
        at(605, 'It watched him kill every Kirigakure ninja on the field after Rin\'s death, and understood why Madara had chosen him.', read(605, 'Obito\'s rage.')),
        at(662, 'In the war it attacked the Alliance with a small copy of Hashirama\'s wood techniques, and fought on until the Infinite Tsukuyomi began.', read(662, 'A Zetsu attack.'), read(663, 'Karin\'s chains.')),
        at(677, 'Then, saying its work was done, it broke off the fight and released Yamato, whom it had been holding.', read(677, 'Yamato released.')),
      ],
    },
    'white-zetsu': {
      intro: [
        now('The pale half of Akatsuki\'s plant-like spy, Zetsu.'),
        at(512, 'Tobi revealed that there are a hundred thousand of them — an army grown for the war.', read(512, 'A hundred thousand.')),
        at(520, 'In the war they moved underground to strike the Alliance by surprise.', read(520, 'Beneath them.')),
        at(514, 'Kabuto used Yamato\'s Wood Release to grow still more of them.', read(514, 'A new eye.')),
        at(545, 'They can copy a person down to their chakra, which made them perfect infiltrators. They were grown from the First Hokage\'s cells.', read(540, 'Tonton.'), read(545, 'The First Hokage\'s cells.')),
        at(559, 'Their disguises wrecked the Alliance\'s trust in its own ranks until Naruto, able to sense their hostility, went from division to division unmasking them.', read(544, 'Searching for a counter.'), read(559, 'Fuguki sealed.')),
        at(574, 'Sasuke killed the original White Zetsu — the pale half of Akatsuki\'s spy, sent to watch him — and burned many of its clones with Susanoo.', read(574, 'Sasuke and the clones.')),
        at(603, 'One of them found Obito crushed under a boulder and helped him recover for Madara.', read(603, 'Strange companions.')),
        at(679, 'Their true origin was darker: they were people caught in Kaguya\'s Infinite Tsukuyomi long ago.', read(679, 'Everyone\'s chakra.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
