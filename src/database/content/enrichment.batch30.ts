import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 30 — biography audit (Dec 2026), "Needs improvement" group: more minor
 * characters (Kabuto's orphanage, Nagato's father, war-era clan members, the
 * Tanzaku Quarters bystanders). Harine was wrongly called a caretaker; the wiki
 * shows him as one of the orphans. Ise's death moves to the chapter that shows it.
 */
export const batch30: Enrichment = {
  characters: {
    harine: {
      intro: [
        now('Harine is one of the children at the orphanage on the outskirts of Konoha where Kabuto grew up — a boy very proud of his hair, so thick that it cannot be combed. He was there when the matron Nonō Yakushi was choosing a name for the newly arrived Kabuto, and was unimpressed by her idea of naming him after a helmet.'),
      ],
    },
    'head-ninja-of-kumogakure': {
      intro: [
        now('The Head Ninja of Kumogakure was a self-confident man who listened to no one but himself. Years before the story, he came to Konoha with an envoy to sign a peace treaty — a pretext for slipping into the village to steal the Byakugan. In the night he crept into the Hyūga estate and carried off the young Hinata, but her father Hiashi caught him as he fled and killed him. Kumogakure then demanded Hiashi\'s life under the treaty, and Konoha handed over the body of his twin brother Hizashi instead.', read(102, 'The Hyūga affair.')),
      ],
    },
    'hikaku-uchiha': {
      intro: [
        now('Hikaku Uchiha was a member of the Uchiha clan in the warring era before Konoha was founded, in Madara\'s time. Though young, he was among the clan\'s most powerful shinobi, with the Sharingan and a gift for leadership.'),
      ],
    },
    hina: {
      intro: [
        now('Hina is a ninja cat who lives with Granny Cat at the Uchiha\'s old supply base, partner to the cat Denka. Calm and good-natured, she was glad to see Sasuke when he brought his new team there, and when Suigetsu called her a talking raccoon-dog she only asked Sasuke whether he had brought them any treats. Sasuke warned Suigetsu that the cats would make a scratching post of him if he crossed them, and the pair led the team to Granny Cat and Tamaki for supplies.', wiki(354, 'Hina', 'Hina and Denka greet Sasuke.')),
      ],
    },
    'hot-water-daimyo': {
      intro: [
        now('The Hot Water Daimyō is the feudal lord of the Land of Hot Water. As the Fourth Shinobi World War began, his country was evacuated; unsure where they were being taken, he was told by Raidō Namiashi that his people would be sheltered in Konoha.'),
      ],
    },
    'ikkaku-umino': {
      intro: [
        now('Ikkaku Umino was a shinobi of Konoha and the father of Iruka — a stern, loving man of few words, a veteran respected by his comrades. When the Nine-Tails attacked the village and his wife Kohari was hurt protecting him, he told her it was a parent\'s job to protect their child, not the other way round, and ordered Iruka to flee. Iruka refused to leave until other ninja dragged him away, and Ikkaku and Kohari were killed by the Nine-Tails; their names were added to the village\'s memorial stone.'),
      ],
    },
    'iroha-hyuga': {
      intro: [
        now('Iroha Hyūga is a jōnin of Konoha\'s Hyūga clan — an overly serious man who handles the unexpected badly. In the Fourth Shinobi World War he was posted to the barrier team guarding Naruto and Killer B on the island turtle, and used his Byakugan to follow and report the two as they broke through the barrier to join the war.'),
      ],
    },
    ise: {
      intro: [
        now('Ise is Nagato\'s father: a compassionate doctor who, with his wife Fusō, gave humanitarian aid during the Second Shinobi World War, living with their son in a small village in the Land of Rain.'),
        at(445, 'One night Konoha ninja looking for food broke into their war-damaged home. Ise fought them so that his son could escape, but the ninja, taking the couple for enemy shinobi, killed Fusō and then the devastated Ise. Witnessing it, Nagato awakened the Rinnegan and killed the two ninja; he buried his parents, and came to see their deaths as proof that Konoha\'s peace was paid for with others\' lives.', wiki(445, 'Ise', 'The deaths of Nagato\'s parents.')),
      ],
    },
    kamatari: {
      intro: [
        at(214, 'Kamatari is Temari\'s personal summon: a one-eyed weasel that carries a giant sickle, called out with her Summoning: Quick Beheading Dance by way of her great fan. Once it starts moving the eye cannot follow it, and it cuts down everything in its path. Fighting the Sound Four\'s Tayuya during the mission to retrieve Sasuke, Temari summoned it to end the battle, and its single sweeping attack levelled the forest and buried Tayuya, to Shikamaru\'s astonishment.', read(214, 'Kamatari.')),
        animeOnly('In the anime Kamatari also features in Shikamaru\'s plan against the Kujaku in Sunagakure, and appears again in the Fourth Shinobi World War.', anime('naruto', 0, 'Kamatari', 'Kamatari in the filler arcs.')),
      ],
    },
    kanpu: {
      intro: [
        now('Kanpu is a caretaker at the orphanage on the outskirts of Konoha where Kabuto grew up — a caring man, if a poor manager. With Keiri he warned the matron Nonō Yakushi about the orphanage\'s money troubles, which only grew worse once Kabuto was taken in, yet he defended the boy when it turned out he needed glasses, and saw great promise in him. When Danzō later came to recruit a child for Root and threatened to cut off the orphanage\'s funds, Kanpu was outraged.'),
      ],
    },
    'kasuga-nara': {
      intro: [
        now('Kasuga Nara is a chūnin of Konoha\'s Nara clan. In the Fourth Shinobi World War he was one of the Nara who joined Shikamaru in holding the shadow of the Ten-Tails\' tail with the Shadow Imitation Technique, pinning it while the Allied Shinobi Forces counter-attacked.'),
      ],
    },
    'kawarama-senju': {
      intro: [
        now('Kawarama Senju was one of Hashirama\'s younger brothers, sent onto the battlefield as a child in the warring era before the shinobi villages. Remarkably talented for a seven-year-old, he was killed by the Uchiha and the Hagoromo clan, and his remains were buried in a coffin marked with the Senju crest. When Hashirama said his brother had died a pointless death, their father Butsuma struck him and declared that Kawarama had died as a true shinobi.', wiki(622, 'Kawarama_Senju', 'Kawarama\'s funeral.')),
      ],
    },
    kazabune: {
      intro: [
        now('Kazabune is a travelling salesman who sells water balloons and other toys. During the search for Tsunade, Jiraiya wrecked his cart while showing off the Rasengan, paid for the damage with money taken from the thug Gantetsu, and bought up all his balloons so that Naruto could practise the technique.', read(150, 'The Rasengan.')),
      ],
    },
    keiri: {
      intro: [
        now('Keiri is a caretaker at the orphanage on the outskirts of Konoha where Kabuto grew up. Easily exasperated by the children but deeply devoted to them, she lost patience with the young Kabuto for being unable to read the clock, not realising he needed glasses. When Danzō came to blackmail the orphanage into giving up a child for Root, she was not afraid to threaten to report him to the Third Hokage.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
