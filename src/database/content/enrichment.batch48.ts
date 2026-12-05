import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, at, epilogue, now, read, sequel, wiki } from './enrichmentKit.ts';

/**
 * Batch 48 — biography audit (Dec 2026), "Needs improvement" group: Iwagakure — the
 * Third Tsuchikage and his family, his teacher Mū, the reanimated Gari — and Sunagakure's
 * Baki and Pakura. Each intro replaces the earlier one and keeps every earlier fact at the
 * same or a later gate.
 */
export const batch48: Enrichment = {
  characters: {
    onoki: {
      intro: [
        now('The Third Tsuchikage, the elderly, irritable leader of Iwagakure, who floats above the ground. Shrewd and proud, he has long put his own village\'s strength ahead of any alliance, and his bad back is a running joke.'),
        at(467, 'His Dust Release, which merges earth, fire and wind, can reduce a target to nothing. At the Kage Summit he seemed to wipe out Sasuke with it, until the masked man appeared holding him.', read(466, 'The Tsuchikage strikes.')),
        at(469, 'He is the only living Kage to have fought Madara Uchiha.', wiki(469, 'Ōnoki', 'Ōnoki fought Madara.')),
        at(514, 'In the war he flew to the island turtle with his granddaughter Kurotsuchi and Akatsuchi to guard the jinchūriki in person, held off Kabuto and the reanimated Deidara, and then steered the island to Kumogakure.', read(513, 'The Tsuchikage arrives.'), read(514, 'Against the Tsuchikage.'), read(515, 'Learning from B.')),
        at(558, 'Beside Gaara he faced his own teacher, the reanimated Mū, and helped seal him — or so they thought; Mū had split himself in two, and his student never noticed.', read(553, 'Mū sealed.'), read(558, 'Mū\'s other half.')),
        at(562, 'When Madara called down a meteor, Ōnoki flew up to lighten it, telling everyone not to give up before even trying; then he chose to face Madara and Mū with what was left of his division.', read(561, 'A falling meteor.'), read(562, 'Ōnoki stands.')),
        at(589, 'Fighting Madara again with the other Kage, he asked whether Madara had held back against him long ago; Madara answered that adults do not fight children seriously.', read(563, 'Ōnoki\'s strategy.'), read(589, 'Against children.')),
      ],
    },
    mu: {
      intro: [
        now('A former Tsuchikage of Iwagakure.'),
        at(524, 'The Second Tsuchikage, brought back by Kabuto\'s reanimation: bandaged from head to toe, able to vanish from sight, and a master of Dust Release. Gaara\'s sand found him hiding invisibly.', read(524, 'Mū uncovered.')),
        at(546, 'Through him Kabuto summoned three more reanimated Kage. Mū, like the others, regretted fighting his own people, and his dust cylinder matched Ōnoki\'s cone, leaving a huge crater.', read(525, 'Four Kage.'), read(546, 'Old and new Kage.')),
        at(558, 'He had taught the current Tsuchikage, Ōnoki. When Naruto, Gaara and Ōnoki sealed him, it was only half of him: he had split in two, disappointed that his student never noticed.', read(553, 'Mū sealed.'), read(558, 'Mū\'s other half.')),
        at(560, 'One half of him was sealed, but the other used the reanimation itself to bring Madara Uchiha to the battlefield.', read(559, 'The trump card.'), read(560, 'Madara Uchiha.')),
        at(575, 'Kabuto went on speaking through him in the Kage\'s battle against Madara.', read(561, 'And another.'), read(575, 'Not a myth.')),
      ],
    },
    kurotsuchi: {
      intro: [
        now('A sharp-tongued kunoichi of Iwagakure and bodyguard to the Third Tsuchikage, Ōnoki, her grandfather. Like him she puts Iwagakure first: she would rather have killed the jinchūriki than protected them.'),
        at(515, 'Her father is Kitsuchi, Ōnoki\'s son.', wiki(515, 'Kitsuchi', 'Father and daughter.')),
        at(466, 'At the Kage Summit she stood guard over her grandfather when the Raikage smashed the table, and again when Zetsu appeared and Sasuke broke into the hall.', wiki(458, 'Kurotsuchi', 'Kurotsuchi at the Summit.'), read(466, 'Stolen chakra.')),
        at(514, 'She flew with him to the turtle island to guard the jinchūriki, and fought Kabuto and Deidara there.', read(513, 'The Tsuchikage arrives.'), read(514, 'Against the Tsuchikage.')),
        at(700, 'Fifteen years later she is the Fourth Tsuchikage, among the Kage gathered for the Kage Summit.', epilogue, sequel('Kurotsuchi as Fourth Tsuchikage.')),
      ],
    },
    kitsuchi: {
      intro: [
        now('A heavily built jōnin of Iwagakure, the son of the Third Tsuchikage, Ōnoki, and father of Kurotsuchi. Solemn and level-headed, he takes great pride in his daughter.'),
        at(524, 'In the war he commanded the Allied Forces\' Second Division, and learned that thousands of White Zetsu were moving beneath them.', read(524, 'Restrained.')),
        at(537, 'He tried to crush the Demonic Statue with his earth techniques when it appeared on the battlefield.', read(537, 'The statue on the field.')),
        at(630, 'When the Ten-Tails attacked, he taught Shikamaru the simplest earth wall, and through Ino every shinobi raised one together.', read(630, 'A thousand earth walls.')),
      ],
    },
    akatsuchi: {
      intro: [
        now('A big, cheerful shinobi of Iwagakure and bodyguard to the Third Tsuchikage, Ōnoki. Good-natured and loyal, he carried the old Kage on the road to the Summit after Ōnoki hurt his back lifting his own bag.'),
        at(458, 'He came with Ōnoki and Kurotsuchi to the Kage Summit in the Land of Iron.', read(454, 'The Kage set out.')),
        at(466, 'When Zetsu\'s spores latched onto him and drained his chakra, he called up a golem of earth that tore the clone from his body.', wiki(466, 'Akatsuchi', 'Akatsuchi\'s golem.'), read(466, 'Stolen chakra.')),
        at(514, 'He came with Ōnoki to the turtle island to guard the jinchūriki in person, and fought Kabuto and the reanimated Deidara there.', read(513, 'The Tsuchikage arrives.'), read(514, 'Against the Tsuchikage.')),
      ],
    },
    gari: {
      intro: [
        now('A dead shinobi of Iwagakure who could make whatever he touched explode — the Explosion Release that Deidara also used.'),
        at(522, 'Reanimated for the war, he stayed calm, explaining their situation to Zabuza; facing young Allied soldiers he thought he might only trade blows, until Kabuto erased his personality and set him against the Third Division.', wiki(521, 'Gari', 'Gari and Zabuza.'), read(522, 'Personalities erased.')),
        animeOnly('In the anime he regretted never facing Pakura, another kekkei genkai user, and fought proudly until he was sealed.', anime('shippuden', 285, 'Gari', 'Gari reanimated.')),
      ],
    },
    baki: {
      intro: [
        now('The Sunagakure jōnin who led Gaara, Kankurō and Temari to the Chūnin Exams, half of his face hidden under his headcloth.'),
        at(83, 'Even he was nervous of Gaara.', read(83, 'The Sand team grows nervous.')),
        at(92, 'He was the Sand\'s link in the plot to invade Konoha, and killed Hayate when he overheard it.', read(92, 'Hayate is killed.')),
        at(95, 'He gave his genin their orders for the invasion.', read(95, 'Orders for the invasion.')),
        at(138, 'When the invasion failed he pulled the Sand forces out.', read(138, 'Orochimaru retreats.')),
        at(252, 'Later, as a councillor of Suna, he ordered the evacuation when Akatsuki attacked, and went to the retired elder Chiyo — Sasori\'s grandmother — for an antidote to save Kankurō.', read(252, 'Chiyo.'), wiki(252, 'Baki', 'Baki on the council.')),
        at(266, 'When some councillors were ready to choose Gaara\'s successor rather than save him, Baki held back the furious Kankurō.', read(266, 'The council\'s indifference.')),
      ],
    },
    pakura: {
      intro: [
        now('A dead kunoichi of Sunagakure, once celebrated as a hero of her village, whose Scorch Release burned the moisture out of her enemies. She was the teacher of Maki. According to the databook she died cursing her own village, sacrificed in its dealings with Kirigakure.'),
        at(522, 'Reanimated for the war, she was surprised to be fighting mere children, until Kabuto erased her personality and set her against the Third Division.', wiki(521, 'Pakura', 'Pakura and the children.'), read(522, 'Personalities erased.')),
        animeOnly('In the anime, sent to Kirigakure as an envoy, she was ambushed and killed in a betrayal her own leaders allowed. Reanimated, she faced her student Maki, and moved by Maki\'s resolve chose to give the young a chance before she was sealed.', anime('shippuden', 285, 'Pakura', 'Pakura and Maki.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
