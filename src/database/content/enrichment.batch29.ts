import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 29 — biography audit (Dec 2026), "Needs improvement" group: minor
 * characters with little source material (one-scene figures, summons, war
 * extras). Method as in batch 19; Fusō's death moves to the chapter that shows it.
 */
export const batch29: Enrichment = {
  characters: {
    ami: {
      intro: [
        now('Ami is a girl of Konoha who teased Sakura about her forehead when they were small. In a flashback to their Academy kunoichi lessons, she, Kasumi and Fuki taunted Sakura — until Ino threw a flower she claimed was poisonous into Ami\'s open mouth, and Ami ran off to tell their teacher.'),
        animeOnly('The anime paints her as a boastful, arrogant girl who led a little gang of friends and counted on them to protect her.', anime('naruto', 0, 'Ami', 'Ami\'s personality in the anime.')),
      ],
    },
    'asura-path-character': {
      intro: [
        now('The Asura Path is one of the six bodies through which Pain fights — the body Nagato controlled as his Asura Path.'),
        at(383, 'Before he died the man had been a wandering mercenary, a shinobi Jiraiya had once met on his travels. As the Asura Path his body fought Jiraiya in Amegakure and helped bring about the Sannin\'s death.', arc(383, 'Tale of Jiraiya')),
        at(453, 'With the other Paths it later attacked Konoha, where Naruto defeated it.', arc(453, 'Pain\'s Assault')),
      ],
    },
    baiu: {
      intro: [
        now('Baiu was a genin of Amegakure on Shigure\'s team in the Chūnin Exams: a gloomy, stingy, overconfident youth who, despite his size, had remarkable strength even among Rain ninja and fought by crushing and choking whoever he caught. The team made the mistake of challenging Gaara for his scroll in the Forest of Death, and Gaara killed all three of them at once with his Sand Binding Coffin.', read(58, 'Gaara kills the Rain genin.')),
      ],
    },
    baku: {
      intro: [
        now('The Baku is a dream-eating beast summoned by Danzō Shimura. Opening its mouth, it inhales with tremendous force, pulling in everything in front of it while exhaling through its trunk. In his battle with Sasuke on the bridge outside the Kage Summit, Danzō used its suction to pin Sasuke\'s Susanoo and to strengthen his own Wind Release until it cut through Sasuke\'s defence — until Sasuke fired a fireball into its mouth, which the suction only made larger, and forced it to retreat.', wiki(479, 'Baku', 'The Baku against Sasuke.')),
      ],
    },
    'daen-nara': {
      intro: [
        now('Daen Nara is a jōnin of Konoha\'s Nara clan who fought in the Fourth Shinobi World War — by nature gentle and obedient, but fierce and brave on the battlefield, thinking only of protecting his infant child. With other members of his clan he helped Shikamaru hold the Ten-Tails\' shadow with the Shadow Imitation Technique, pinning the beast while the Allied Shinobi Forces counter-attacked.'),
      ],
    },
    dengaku: {
      intro: [
        now('Dengaku keeps a small oden stall in Tanzaku Quarters, where Jiraiya and Tsunade often go for drinks when they are in town. He was seen tending it during the search for Tsunade.'),
      ],
    },
    denka: {
      intro: [
        now('Denka is a ninja cat who lives with Granny Cat at the Uchiha\'s old supply base, partner to the cat Hina. Calm and pleasant most of the time, the two hate being treated as common pets: when Sasuke brought his new team there, Denka hissed at Suigetsu for petting them like house cats, and Sasuke warned Suigetsu he would end up a scratching post. The two cats then carried the team to Granny Cat and Tamaki for supplies.', wiki(354, 'Denka', 'Denka and Hina greet Sasuke.')),
      ],
    },
    emi: {
      intro: [
        now('Emi is a young woman of the Land of Fire. Visiting friends in Shukuba Town, she fell under a genjutsu cast by Itachi Uchiha, who used her to lure Jiraiya away so that he could get to Naruto. Jiraiya, realising that a girl like Emi would never really be interested in him, broke the spell and hurried back to save Naruto.'),
      ],
    },
    'frost-daimyo': {
      intro: [
        now('The Frost Daimyō is the feudal lord of the Land of Frost.'),
        animeOnly('The anime portrays him as a coward who takes money from the poor and begs for his life when threatened.', anime('shippuden', 487, 'Frost_Daimyō', 'The Lightning Group and the daimyō.')),
        at(526, 'In the war, with Black Zetsu hunting the daimyō, he questioned whether the lords were safe; the Mizukage explained the plan to protect them and escorted him to a new hiding place.', read(526, 'Decoys.')),
        at(536, 'He was then sheltered in a safe house with the daimyō of the Five Great Nations.', wiki(536, 'Frost_Daimyō', 'The daimyō in hiding.')),
      ],
    },
    fuso: {
      intro: [
        now('Fusō is Nagato\'s mother, of the Uzumaki clan: a compassionate nurse who, with her husband Ise, gave humanitarian aid during the Second Shinobi World War, living with their son in a small village in the Land of Rain.'),
        at(445, 'One night Konoha ninja searching for food broke into their war-damaged home. Fusō and Ise drew the intruders\' attention so that their son could escape, and were killed, the ninja taking them for enemy shinobi. The grief awakened Nagato\'s Rinnegan; he killed the two ninja, buried his parents, and came to see their deaths as proof that Konoha\'s peace was paid for with others\' lives.', wiki(445, 'Fusō', 'The deaths of Nagato\'s parents.')),
      ],
    },
    'gantetsu-iwagakure': {
      intro: [
        at(150, 'Gantetsu is a rude, belligerent man who claimed to be a dangerous former chūnin of Iwagakure, the "Legendary Dark Shinobi", and had come to Tanzaku Quarters with his partner Chōseki looking for the good life. When Naruto spilled food on his expensive designer jacket and Gantetsu tried to make him pay for it, Jiraiya dealt with him — and showed Naruto the Rasengan doing it.', read(150, 'The Rasengan.')),
      ],
    },
    gamatama: {
      intro: [
        now('Gamatama is a tadpole of Mount Myōboku who keeps the register of the mountain\'s inhabitants: not yet able to fight well enough to form a contract with shinobi, he serves as the name-registration clerk. During Pain\'s assault he noticed that the toad Kōsuke\'s name had vanished from the list, realised he must be dead, and told Fukasaku.'),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
