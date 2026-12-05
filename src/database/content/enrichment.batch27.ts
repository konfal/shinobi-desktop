import type { CharacterEnrichment, Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read } from './enrichmentKit.ts';

/**
 * Batch 27 — biography audit (Dec 2026): Kakashi's eight ninja dogs and Might
 * Guy's tortoise. The pack always appears together, so the dogs share their
 * story; each entry adds what sets that dog apart (its look, its partner in the
 * hunt for Itachi). Method as in batch 19.
 */

/** The pack's shared manga history, gated where each mission happens. */
const pack = (first: string, itachi: string, extra?: ReturnType<typeof animeOnly>): CharacterEnrichment => ({
  intro: [
    now(first),
    at(235, 'When Naruto\'s team went after the defecting Sasuke, Kakashi summoned the pack again to track them down, though Sasuke was gone by the time they arrived.', read(228, 'Kakashi summons his dogs to follow Naruto\'s team.')),
    at(255, 'At the start of Part II the dogs tracked the Akatsuki member Sasori from a scrap of his clothing, leading Kakashi\'s team towards the abducted Gaara.', read(255, 'Tracking Gaara.')),
    at(355, itachi, read(355, 'Splitting the search.')),
    ...(extra ? [extra] : []),
  ],
});
const zabuza = (who: string) => `${who} one of the eight ninken — ninja dogs — bound to Kakashi Hatake by summoning contract, with a nose that can follow a target even underground. The pack first appeared in the Land of Waves, when Kakashi\'s Summoning: Earth Release: Tracking Fang Technique sent them burrowing up beneath Zabuza Momochi to bite down and pin him for Kakashi\'s finishing blow.`;
const youth = animeOnly('In the anime, the dogs helped the young Kakashi search for Rin Nohara when Kirigakure abducted her, acting as a diversion so the pair could escape.', anime('shippuden', 371, 'Ninken', 'The pack and Rin\'s rescue.'));

export const batch27: Enrichment = {
  characters: {
    pakkun: {
      intro: [
        now('Pakkun is a miniature pug, the smallest of Kakashi Hatake\'s eight ninja dogs and their leader — a gruff, deep-voiced old hand who speaks like an elderly man despite his cute looks. With the rest of the pack he first appeared pinning Zabuza Momochi in place for Kakashi on the bridge in the Land of Waves.'),
        at(117, 'During the invasion of Konoha, Kakashi summoned him to lead Naruto, Sakura and Shikamaru after Sasuke, who was chasing Gaara; Pakkun later watched Naruto\'s battle with Gaara alongside Gamakichi.', read(117, 'Kakashi\'s mission.'), read(129, 'A real monster.')),
        at(235, 'When Sasuke defected, the pack tracked Naruto\'s team, and it was Pakkun who led Kakashi to the Valley of the End — too late to stop Sasuke, whose scent was being washed away by the rain.', read(228, 'Kakashi\'s premonition.')),
        at(255, 'In Part II he tracked Sasori from a scrap of his clothing and guided Team Guy to join Kakashi in the rescue of Gaara.', read(255, 'Tracking Gaara.')),
        at(342, 'He later led Sai and Sakura to Shikamaru after Shikamaru\'s battle with Hidan.', arc(342, 'Akatsuki Suppression Mission')),
        at(355, 'In the hunt for Itachi Uchiha he worked at Kakashi\'s own side.', read(355, 'Splitting the search.')),
        animeOnly('The anime adds comic touches — he shares Sakura\'s brand of shampoo, to her horror — and has him help the young Kakashi rescue Rin Nohara.', anime('naruto', 72, 'Pakkun', 'Pakkun\'s shampoo.'), anime('shippuden', 371, 'Pakkun', 'Rin\'s rescue.')),
      ],
    },
    bull: pack(
      zabuza('Bull is the largest and loudest of the pack: a big black bulldog in a spiked collar who lets Pakkun ride on his head. He is'),
      'When the pack split up to hunt Itachi Uchiha, Bull was paired with Naruto, Hinata and Yamato — the group that ran into Kabuto Yakushi after he had absorbed Orochimaru\'s cells.',
      youth,
    ),
    akino: pack(
      zabuza('Akino is one of the ninja dogs who can speak. He is'),
      'In the hunt for Itachi Uchiha, Akino and Guruko were paired with Shino Aburame.',
      youth,
    ),
    guruko: pack(
      zabuza('Guruko is'),
      'In the hunt for Itachi Uchiha, Guruko and Akino were paired with Shino Aburame.',
      youth,
    ),
    bisuke: pack(
      zabuza('Bisuke is'),
      'In the hunt for Itachi Uchiha, Bisuke and Shiba were paired with Sakura.',
      youth,
    ),
    shiba: pack(
      zabuza('Shiba is'),
      'In the hunt for Itachi Uchiha, Shiba and Bisuke were paired with Sakura.',
      youth,
    ),
    uhei: pack(
      zabuza('Ūhei is'),
      'In the hunt for Itachi Uchiha, Ūhei and Urushi were paired with Sai, who gave Ūhei the pet name "Pochi" as they searched.',
      youth,
    ),
    'urushi-summon': pack(
      zabuza('Urushi is'),
      'In the hunt for Itachi Uchiha, Urushi and Ūhei were paired with Sai.',
      youth,
    ),
    ningame: {
      intro: [
        at(37, 'Ningame is Might Guy\'s summoned tortoise — stern and serious, yet as easily moved to tears as his master. Before the Chūnin Exams, when Rock Lee was about to use the forbidden Front Lotus on Sasuke, Ningame appeared and stopped him, scolding Lee for trying a technique Guy had forbidden; Guy himself then arrived riding on his shell, and Ningame wept as Lee tearfully apologised.', read(37, 'Ningame intervenes.'), read(38, 'Might Guy arrives.')),
        animeOnly('In the anime Guy also tried to have Tenten sign a contract with him, but she offended the tortoise and he refused.', anime('shippuden', 237, 'Ningame', 'Ningame and Tenten.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
