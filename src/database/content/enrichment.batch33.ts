import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 33 — biography audit (Dec 2026), "Needs improvement" group: minor
 * characters (two of Pain's bodies, the Senju and Uchiha of the founding era,
 * war extras, Killer B's enka teacher). That Pain's Paths were once living people
 * Jiraiya had met is shown from the end of the Tale of Jiraiya arc, and the
 * Preta Path's anime-only farming past is labelled as such.
 */
export const batch33: Enrichment = {
  characters: {
    'first-animal-path-character': {
      intro: [
        now('The first Animal Path is the body Nagato first controlled as Pain\'s Animal Path, the summoner of the six.'),
        at(383, 'In life he was a shinobi of the Fūma clan, skilled with giant shuriken. On the eve of the Second Shinobi World War he wiped out a peaceful village on a tip that a spy was hiding there; Jiraiya found him and fought him, leaving a slash across his forehead. Years later Nagato turned his corpse into the Animal Path. When Jiraiya infiltrated Amegakure it fought him, and Jiraiya captured it and sent it to Konoha to be studied.', arc(383, 'Tale of Jiraiya')),
        at(425, 'During Pain\'s assault on Konoha the Preta Path tracked down the captured body and destroyed its chakra receivers, and a new Animal Path took its place.', read(425, 'A new Animal Path.')),
      ],
    },
    'preta-path-character': {
      intro: [
        now('The Preta Path is the body Nagato controlled as Pain\'s Preta Path, the one that absorbs chakra.'),
        at(383, 'In life he was a shinobi of Kusagakure whom Jiraiya had met on his travels; after his death Nagato turned his body into one of the Six Paths of Pain, and it fought Jiraiya in Amegakure and helped bring about his death. In the anime he was also a farmer, who failed to make his land feed his family because of the wars he fought in.', arc(383, 'Tale of Jiraiya'), anime('shippuden', 0, 'Preta_Path_(character)', 'The farmer of Kusagakure.')),
        at(453, 'With the other Paths it later attacked Konoha, where Naruto defeated it.', arc(453, 'Pain\'s Assault')),
      ],
    },
    'toka-senju': {
      intro: [
        now('Tōka Senju was a kunoichi of the Senju clan in the warring era before the shinobi villages were founded — a close and trusted associate of Hashirama, renowned throughout the world for her genjutsu.'),
      ],
    },
    zangei: {
      intro: [
        now('Zangei ran one of the bounty stations of the Land of Fire. Kakuzu was a regular client, dropping off the bodies of the bounties he collected; Zangei dealt with him politely and honestly, though he grumbled — and Kakuzu heartily agreed — that Kakuzu\'s partner Hidan was bad for profits.'),
        at(331, 'Shortly after paying Kakuzu thirty million ryō for the body of the monk Chiriku, Zangei was taken by Konoha and interrogated by Ibiki Morino, but true to his business he gave away nothing about Akatsuki or Kakuzu.', wiki(331, 'Zangei', 'Zangei under interrogation.')),
      ],
    },
    'teyaki-uchiha': {
      intro: [
        now('Teyaki Uchiha was an elderly member of the Uchiha clan who, with his wife Uruchi, ran the Uchiha Senbei shop, a famous rice-cracker shop in the clan\'s district. The shop had been in the family since Konoha\'s beginnings, and Teyaki jealously guarded the secret recipe handed down through the generations. He was kind to the young Sasuke, encouraging him to become a great shinobi in his own right rather than an imitation of his brother Itachi. He and Uruchi were killed in the massacre of the clan.'),
      ],
    },
    'uruchi-uchiha': {
      intro: [
        now('Uruchi Uchiha was an elderly member of the Uchiha clan who, with her husband Teyaki, ran the Uchiha Senbei rice-cracker shop in the clan\'s district. She was kind to the young Sasuke, and like many of the clan urged him to follow the example of his brother Itachi. She and Teyaki were killed in the massacre of the clan.'),
      ],
    },
    nekobaa: {
      intro: [
        now('Granny Cat (Nekobaa) is an old woman who lives with her granddaughter Tamaki and a great many cats — including the talking ninja cats Denka and Hina — in an abandoned city, where she keeps a supply shop that the Uchiha clan long used. When Sasuke came to equip his new team, she supplied them.'),
        animeOnly('In the anime Itachi often ran errands at her shop with the young Sasuke in tow, and to keep him amused started him on a collection of paw prints from fast, nimble cats — a collection Granny Cat kept up after Sasuke gave it up.', anime('shippuden', 189, 'Nekobaa', 'The paw-print encyclopaedia.')),
      ],
    },
    nonota: {
      intro: [
        now('Nonota is a shinobi of Sunagakure who served in the Fourth Shinobi World War — a quick-reflexed fighter, but quick to panic. Ambushed with his comrade Musai by the reanimated Toroi, he was magnetised by Toroi\'s technique and grew more and more alarmed as Musai explained what it meant. They were saved when Naruto and Killer B arrived and Naruto slammed Toroi with a Rasengan, and as Toroi re-formed, Nonota sealed him with cloth binding and a sealing tag.', wiki(546, 'Nonota', 'Toroi\'s ambush.')),
        animeOnly('In the anime, he and Musai briefly suspected each other of being a White Zetsu in disguise, until they realised the enemy had tried to kill them both.', anime('shippuden', 296, 'Nonota', 'Nonota and Musai.')),
      ],
    },
    'kiri-ninja': {
      intro: [
        at(519, 'Kiri is a medical ninja of Kirigakure who served in the Allied Forces\' Surprise Attack Division in the Fourth Shinobi World War — a focused shinobi who cares about his comrades\' lives, and a keen strategist who helped Kankurō plan the division\'s ambush.', wiki(519, 'Kiri_(ninja)', 'Kiri plans with Kankurō.')),
        at(518, 'When Omoi cut the Alliance ninja free of Sasori\'s puppet strings, Kiri and Ittan carried the wounded to safety and treated them, Kiri healing them under the shelter of Ittan\'s rock.', read(518, 'Puppets cut loose.')),
        animeOnly('In the anime he bears a grudge against Iwagakure, whose shinobi killed his father.', anime('shippuden', 242, 'Kiri_(ninja)', 'Kiri\'s father.')),
      ],
    },
    'hoheto-hyuga': {
      intro: [
        now('Hoheto Hyūga is a shinobi of Konoha\'s Hyūga clan who served in Kankurō\'s Surprise Attack Division in the Fourth Shinobi World War.'),
        at(517, 'He is calm and composed. When the wounded Muta Aburame stumbled into their camp acting strangely, Hoheto\'s Byakugan saw that Deidara\'s explosive clay had replaced the insects in his jar, and his warning let Ittan sink the ground beneath them in time. In the fight that followed he and Tango carried the freed Tokuma to Kiri for healing, and from the rear guard he warned that Deidara had turned Shin into a bomb as well.', wiki(517, 'Hoheto_Hyūga', 'Hoheto and the Surprise Attack Division.')),
      ],
    },
    'torifu-akimichi': {
      intro: [
        now('Torifu Akimichi was a jōnin of Konoha\'s Akimichi clan who took pride in his physical strength. With Kagami Uchiha and Danzō Shimura he served directly under the Second Hokage, in the squad that included the young Hiruzen, Koharu and Homura.'),
        at(481, 'In the First Shinobi World War, when Kumogakure\'s Kinkaku Force cornered the Second Hokage\'s escort, Torifu observed that whoever drew the enemy away would be a sacrifice; he witnessed Tobirama name Hiruzen the Third Hokage before going out alone. Surviving that battle made Torifu famous across the ninja world.', wiki(481, 'Kagami_Uchiha', 'The Second Hokage\'s last stand, in Danzō\'s memory.')),
        at(503, 'Decades later, when the Nine-Tails attacked the village, he fought the beast alongside the Third Hokage, Homura and Koharu.', wiki(503, 'Torifu_Akimichi', 'Against the Nine-Tails.')),
      ],
    },
    kuromaru: {
      intro: [
        now('Kuromaru is the ninja dog and partner of Tsume Inuzuka — a big black wolf-like dog with one eye, and the only Inuzuka hound shown able to talk. He fights in tandem with Tsume using the clan\'s techniques, and with her, Hana and the three Haimaru brothers he helped defend Konoha during the invasion by the Sand and Sound.', wiki(137, 'Kuromaru', 'Kuromaru speaks.')),
        at(427, 'When Pain attacked, he and Tsume tracked the Preta Path to the morgue where it was destroying the captured Animal Path, and struck it with the Fang Passing Fang; it used the old body as a shield.', wiki(427, 'Kuromaru', 'Kuromaru against the Preta Path.')),
      ],
    },
    mozuku: {
      intro: [
        now('Mozuku is a chūnin of Konoha who invigilated the written test of the Chūnin Exams, watching for signs of cheating. His skills are good enough to help Inoichi Yamanaka search the minds of captured enemies for information.'),
        animeOnly('The anime gives him more to do: fetching Anko when a Kusagakure team is found dead in the exams, helping free the Land of Vegetables with Iwashi, Tonbo, Shikamaru and Shizune, and helping Inoichi probe the captured Yūdachi\'s mind before Pain\'s attack.', anime('naruto', 29, 'Mozuku', 'Mozuku fetches Anko.')),
      ],
    },
    sabu: {
      intro: [
        now('Sabu is a small man of the Land of Lightning — an enka music master whom Killer B calls "Sabu-chan". Calm, collected and dead serious about enka, he is often moved to tears by it, and scolds B for joking about in lessons, telling him his songs need passion.'),
        at(468, 'He was teaching Killer B to sing better when Kisame came for B.', read(468, 'Kisame arrives.')),
        at(471, 'Despite his size he swung a huge axe with ease against Kisame, and was sharp enough to see that Samehada was absorbing B\'s chakra.', wiki(470, 'Sabu', 'Sabu\'s axe.'), wiki(471, 'Sabu', 'Samehada absorbs B\'s chakra.')),
      ],
    },
    'santa-yamanaka': {
      intro: [
        now('Santa Yamanaka is a jōnin of Konoha\'s Yamanaka clan, a keen sensor even by Yamanaka standards who can fight without his sight, and one of the few able to use the Mind Body Switch Technique to exchange bodies outright. In the Fourth Shinobi World War, in the Third Division\'s mist-shrouded battle with the reanimated Swordsmen, he switched bodies with Kakashi and sensed his way into position behind Zabuza, then released the technique so that Kakashi could strike — a blow Haku intercepted.', wiki(523, 'Santa_Yamanaka', 'Santa and Kakashi.')),
      ],
    },
    'monzaemon-chikamatsu': {
      intro: [
        now('Monzaemon Chikamatsu was the father of puppetry in the ninja world. Puppets had been entertainment, but he worked with shinobi to turn them into a fighting art, and created the Puppet Technique, controlling puppets with threads of chakra. As the first shinobi puppeteer he also built the Chikamatsu Collection of Ten Puppets, said to be strong enough to bring down a castle.'),
        at(273, 'Chiyo fought her grandson Sasori with his ten puppets, each stronger than any of Sasori\'s hundred.', read(272, 'The Chikamatsu Collection.'), read(273, 'Ten against a hundred.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
