import type { Citation } from '../types';
import type { Enrichment } from '../enrich.ts';

import { arc, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 31 — biography audit (Dec 2026), "Needs improvement" group: minor
 * characters (Iruka's mother, the toads' messenger, war-era clan members, Kakashi
 * Gaiden's Iwa ninja, Chūnin Exam victims). Matsu and Nishi's circus past comes
 * from a film: it is now labelled as such rather than stated as manga fact.
 */
const crescentMoon = (page: string): Citation => ({
  canon: 'movie', work: 'Naruto the Movie: Guardians of the Crescent Moon Kingdom', verification: 'cross-checked', confidence: 'medium',
  sourceTitle: 'Naruto Fandom wiki', url: `https://naruto.fandom.com/wiki/${page}`, note: 'Matsu and Nishi in the circus.',
});
const ichiraku = (who: string, mishap: string) =>
  `${who} is a villager of Konoha who, with his partner ${who === 'Matsu' ? 'Nishi' : 'Matsu'}, was taken on at Ichiraku Ramen while Teuchi\'s daughter Ayame was on holiday — a pair of well-meaning but dim-witted waiters. ${mishap}`;

export const batch31: Enrichment = {
  characters: {
    'kohari-umino': {
      intro: [
        now('Kohari Umino was a kunoichi of Konoha and the mother of Iruka — a fierce believer in the village\'s will, and protective of her son above all. When the Nine-Tails attacked, she was badly wounded across the back shielding her husband Ikkaku; Iruka saw it and wanted to stay and protect her, but she cared only about getting him to safety. She and Ikkaku were killed by the fox, and their names were added to the village\'s memorial stone.'),
      ],
    },
    kosuke: {
      intro: [
        now('Kōsuke is a small, cheerful messenger toad of Mount Myōboku, famed for his speed and stamina, who takes orders without hesitation. While Naruto trained on Mount Myōboku, Kōsuke stayed behind in Konoha under Tsunade\'s direct command, as a go-between so that she could call Naruto back if trouble came.'),
        at(421, 'When Pain attacked, he was told to go and warn Naruto — and Danzō killed him to keep Naruto away, so that the Nine-Tails\' host could not fall into Akatsuki\'s hands.', read(421, 'Kōsuke silenced.')),
        at(429, 'Naruto learned of the attack all the same: on Mount Myōboku the clerk Gamatama noticed Kōsuke\'s name missing from the register and realised he was dead.', read(429, 'Something is wrong.')),
      ],
    },
    kusuma: {
      intro: [
        now('Kusuma is a mask seller of the Land of Fire who runs a stall in Tanzaku Quarters — a man who loves festivals and children, above all his own three. Many of his masks resemble ANBU masks, while others are playful nods to characters from other manga and anime.'),
      ],
    },
    kyodaigumo: {
      intro: [
        now('Kyodaigumo is a giant spider, the personal summon of Kidōmaru of the Sound Four. Once summoned she releases an egg sac, which Kidōmaru slices open to rain hundreds of dog-sized baby spiders on his opponent; each trails webbing as it falls, closing off escape until the victim is cocooned.'),
        at(196, 'Kidōmaru summoned her against Neji Hyūga during the pursuit of the Sound Four. When the spiders failed she attacked Neji herself, and his Gentle Fist burst her into webbing — webbing that bound his movements and left him open to Kidōmaru.', arc(238, 'Sasuke Recovery Mission'), wiki(196, 'Kyodaigumo', 'Kyodaigumo against Neji.')),
      ],
    },
    'maen-nara': {
      intro: [
        now('Maen Nara is a special jōnin of Konoha\'s Nara clan with a long record of military service. His face is usually hard and stern, but he is gentle at heart and loves watching the deer his clan tends in the Nara forest. In the Fourth Shinobi World War he was one of the Nara who helped Shikamaru hold the shadow of the Ten-Tails\' tail with the Shadow Imitation Technique, pinning it while the Allied Shinobi Forces counter-attacked.'),
      ],
    },
    mahiru: {
      intro: [
        now('Mahiru was a jōnin of Iwagakure in the Third Shinobi World War, partnered with Kakkō and Taiseki — a prudent man full of hatred who valued his own life above all, and a swift, powerful swordsman who also used the Shadow Clone Technique. Scouting the area Team Minato was crossing, he sent some twenty shadow clones against them; Kakashi destroyed them all with his Chidori.'),
        at(244, 'Mahiru countered the Chidori and was about to kill Kakashi, whom he called a brat, when Minato whisked the boy to safety and put a kunai to Mahiru\'s throat. He died regretting that he had not run when he had the chance.', arc(244, 'Kakashi Gaiden')),
      ],
    },
    'makaro-akimichi': {
      intro: [
        now('Makaro Akimichi is a chūnin of Konoha\'s Akimichi clan, promoted only shortly before the Fourth Shinobi World War, who holds the village\'s Hokage in great respect. Like his clansmen he can turn calories into chakra for the Akimichi\'s secret techniques. In the war he watched with his comrades as the reanimated former Hokage arrived on the battlefield.'),
      ],
    },
    'manda-ii': {
      intro: [
        now('Manda II is a giant snake that Kabuto Yakushi created from the cells of Orochimaru\'s Manda, treated with drugs to make it bigger, stronger and sharper-sensed than the original — and, unlike Manda, entirely loyal to its creator. Kabuto summoned it to find the island turtle where Naruto and Killer B were hidden: it swam past and killed the giant squid that guards the island and seized the turtle by the tail, dragging it back with ease.', wiki(513, 'Manda_II', 'Kabuto on Manda II.')),
      ],
    },
    'maruten-akimichi': {
      intro: [
        now('Maruten Akimichi is a special jōnin of Konoha\'s Akimichi clan who adores his clansman Shitō like a brother, even copying his hairstyle and face paint, and fights with a staff. In the Fourth Shinobi World War he was one of the Konoha shinobi sent to the island turtle to keep Naruto inside his training room; when Naruto broke out through the waterfall, he and his comrades were sent flying, and Shibi Aburame ordered them after him.', wiki(534, 'Maruten_Akimichi', 'Guarding Naruto.')),
      ],
    },
    matsu: {
      intro: [
        now(ichiraku('Matsu', 'Serving Naruto, he stuck his finger in the ramen, and Teuchi made him prepare a fresh bowl — to the starving Naruto\'s dismay.')),
        { value: 'In the film Guardians of the Crescent Moon Kingdom, under the name Matsumoto, he and Nishi are performers in a circus in the Land of the Moon who help Team 7 by distracting the villains.', cites: [crescentMoon('Matsu')] },
      ],
    },
    nishi: {
      intro: [
        now(ichiraku('Nishi', 'Serving Naruto, he tripped and poured the scalding ramen over Matsu.')),
        { value: 'In the film Guardians of the Crescent Moon Kingdom, under the name Nishikawa, he and Matsu are performers in a circus in the Land of the Moon who help Team 7 by distracting the villains.', cites: [crescentMoon('Nishi')] },
      ],
    },
    midare: {
      intro: [
        now('Midare was a genin of Amegakure on Shigure\'s team in the Chūnin Exams: spiteful, selfish and cunning, the team\'s strategist, and one of the Rain village\'s best at assassination, able to slip behind an enemy hidden by the sound of falling rain. Overconfident, he talked down to the three Sand siblings — and when Shigure challenged Gaara for his scroll, Gaara killed all three of them at once with his Sand Binding Coffin.', read(58, 'Gaara kills the Rain genin.')),
      ],
    },
    midori: {
      intro: [
        now('Midori was a chūnin of Kusagakure, confident and not above dirty tricks. During the finals of the Chūnin Exams, with daimyō betting on the matches, he and his partner Shiba tried to pressure Gaara into throwing his fight against Sasuke. Gaara killed Shiba, and Midori — screaming and begging as he tried to flee — died the same way; sated by their blood, Gaara passed Naruto and Shikamaru by.'),
      ],
    },
    morio: {
      intro: [
        now('Morio is a chūnin of Iwagakure who served in the Fourth Shinobi World War. He seemed suspicious at first, lurking around the medical compound where Sakura had treated his wounds — but he was only a shy, soft-hearted young man who had fallen for her. Unsure whether he would survive the war, he gave her a love letter; Sakura thanked him and gently told him her heart already belonged to someone else, and he apologised, saying that whoever it was must be a lucky man.'),
      ],
    },
    moroi: {
      intro: [
        now('Moroi is a dramatic, confident shinobi of Kumogakure, captain of the barrier team that kept Naruto and Killer B confined to the island turtle during the Fourth Shinobi World War. When Iroha Hyūga reported the two approaching, Moroi declared he would report nothing but "mission accomplished" to headquarters; once they broke through, he announced "mission failure!" with equal gusto, then sulked that the pair had joined forces.'),
      ],
    },
    mukade: {
      intro: [
        now('Mukade was a jōnin of Sunagakure who left the village to serve the Akatsuki member Sasori.'),
        at(260, 'During the rescue of Gaara his body was used as a sacrifice to make a copy of Kisame Hoshigaki — a role his talent was said to make him fit for — to delay Team Guy while Akatsuki extracted the One-Tail. Guy defeated the copy with his Morning Peacock, killing Mukade with it.', read(258, 'Morning Peacock.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
