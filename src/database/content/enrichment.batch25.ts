import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 25 — biography audit (Dec 2026): the last characters that had only a
 * placeholder — war-era figures (the Allied Forces' divisions, White Zetsu's
 * victims, Genbu's animals), flashback figures (Minato's platoon, Kiri's Cypher
 * Division, the first Akatsuki) and the founding Kage at the first summit.
 * Method as in batch 19.
 */
export const batch25: Enrichment = {
  characters: {
    'ashina-uzumaki': {
      intro: [
        now('Ashina Uzumaki led the Uzumaki clan of Uzushiogakure in the era when Konoha was founded. An unrivalled master of sealing techniques, he is regarded as the forefather of Konoha\'s own fūinjutsu, and the clan\'s formidable life force kept him an active shinobi well into his sixties.'),
        animeOnly('In the anime he and his clan joined Hashirama and the Senju to bring down a giant rampaging beast, which Ashina sealed away in moments once it was cornered.', anime('shippuden', 247, 'Ashina_Uzumaki', 'Ashina seals the beast.')),
      ],
    },
    'sasuke-sarutobi': {
      intro: [
        now('Sasuke Sarutobi was a celebrated shinobi of Konoha\'s Sarutobi clan, renowned for his exceptional talent, and the father of Hiruzen Sarutobi, who inherited his gift for ninjutsu and became the Third Hokage. His fame lived on in a name: Mikoto Uchiha told Biwako Sarutobi and Kushina that she named her own son Sasuke after him, hoping the boy would grow into as fine a ninja as his namesake.'),
      ],
    },
    miru: {
      intro: [
        now('Miru was a kind-hearted kunoichi of Kirigakure\'s Cypher Division, who joined it to protect her fellow shinobi. When the young Kisame Hoshigaki was assigned by his superior Fuguki to guard the division, she alone tried to befriend him, inviting him to eat with the others despite their protests. But when the team was cornered by Konoha shinobi under Ibiki Morino, Kisame killed them all on Fuguki\'s standing orders to keep their secrets from being interrogated out of them; Miru was the last to die, asking with her final breath why he had done it.'),
        animeOnly('In the anime she lives long enough to hear his reasons, and pities him before he deals the final blow.', anime('shippuden', 251, 'Miru', 'Miru\'s death.')),
      ],
    },
    kie: {
      intro: [
        now('Kie was a member of the original Akatsuki, the independent group Yahiko founded in search of peace. Faithful and devoted, he wore his arm in a sling after one of the group\'s ordeals, and at a gathering of its members he assured Konan that he and the others stood behind Yahiko and Nagato in their effort to change Amegakure.'),
        at(639, 'He was presumably killed when the masked Obito Uchiha attacked the Akatsuki members on their way to rescue Yahiko, Nagato and Konan from Hanzō and Konoha\'s ANBU.', arc(639, 'Fourth Shinobi World War: Climax')),
      ],
    },
    fukuemon: {
      tagline: 'An owl summoned by Motoi.',
      intro: [
        now('Fukuemon is an owl summoned by Motoi of Kumogakure. While Naruto and Killer B were hidden on the island turtle Genbu, Motoi used Fukuemon to carry messages from the island back to Kumogakure.'),
      ],
    },
    armadiko: {
      tagline: 'A giant armadillo of the island turtle (anime).',
      intro: [
        animeOnly('Armadiko is a giant armadillo living on the island turtle Genbu, appearing only in the anime. Shy and so soft-spoken that others take him for a female, he was the cause of a feud between three of the island\'s fiercest beasts — and of King\'s fury when he turned out to be the one King admired too. To everyone\'s shock he chose Naruto over all of them, and spent the rest of the episode following and snuggling up to the dismayed boy.', anime('shippuden', 0, 'Armadiko', 'Island Turtle filler.')),
      ],
    },
    kussaku: {
      intro: [
        now('Kussaku was a shinobi of Kirigakure with the finest sensory abilities in his village. Trusted with an important post for the first time, he became timid in the Allied Shinobi Forces\' Sensor Division, where he helped raise a vast Water Release sensing barrier to follow the battle against the White Zetsu army, and grew alarmed when he sensed Killer B enter Tailed Beast Mode.'),
        at(613, 'When the Ten-Tails reached maturity, it fired a Tailed Beast Ball straight at the Allied headquarters, killing Kussaku and the others inside.', wiki(613, 'Kussaku', 'The Ten-Tails destroys HQ.')),
      ],
    },
    'a-second-raikage': {
      intro: [
        now('A was the Second Raikage of Kumogakure, a friendly, politically shrewd leader who carried on his predecessor\'s resolve to protect the village and worked to build peace with the other villages. He brought Kumogakure into a formal alliance with Konoha — but during the ceremony he and the Second Hokage were ambushed by the Gold and Silver Brothers in an attempted coup, and both were brought to the brink of death.'),
        at(648, 'Before taking office he had long served as the First Raikage\'s bodyguard, and stood behind him at the very first meeting of the five Kage.', wiki(648, 'A_(Second_Raikage)', 'The first Kage summit.')),
        at(690, 'After the war\'s final battle, Hagoromo Ōtsutsuki called on the deceased Kage, him included, to help bring Team 7 back from Kaguya\'s dimension.', read(690, 'Hagoromo brings Team 7 back with the power of the deceased Kage and Hokage.')),
      ],
    },
    temui: {
      intro: [
        now('Temui is a shinobi of Konoha who was among the guards keeping watch over Naruto while he was confined on the island turtle during the Fourth Shinobi World War. When Naruto broke out, Shibi Aburame ordered Temui to tell the barrier squad which way he was heading.'),
      ],
    },
    'hakui-medic': {
      intro: [
        now('Hakui is a medical ninja of Konoha with a strong sense of responsibility, who trained in medicine to support her comrades. Serving in the Allied Forces\' Logistical Support and Medical Division during the war, she discussed the murders within its ranks — the work of White Zetsu impostors — with her colleagues, stressing how much the unit mattered to the war\'s outcome.'),
        animeOnly('In the anime she works with Yūgao Uzuki, confirming that the fallen shinobi Yūgao seals away are clan elites with kekkei genkai, and tells a puzzled colleague that Yūgao was once an ANBU.', anime('shippuden', 307, 'Hakui_(medic)', 'Hakui and Yūgao.')),
      ],
    },
    tetsu: {
      intro: [
        now('Tetsu is a shinobi of Kirigakure who was due to go on guard duty with his comrades during the Fourth Shinobi World War. A White Zetsu clone drained his chakra and took on his appearance, using the disguise to assassinate his comrades. Whether the real Tetsu survived is not known.'),
      ],
    },
    'doto-akimichi': {
      intro: [
        now('Dōtō Akimichi is a jōnin of Konoha\'s Akimichi clan and a staff fighter who held a front-line place in the war between Konoha and Kumogakure. He served in a platoon led by Minato Namikaze with Gaku Inuzuka and his ninja dog; when they clashed with Kumogakure\'s A–B Combo — the future Fourth Raikage and Killer B — they received the signal to retreat while Minato was still fighting.'),
      ],
    },
    'gaku-inuzuka': {
      intro: [
        now('Gaku Inuzuka is a jōnin of Konoha\'s Inuzuka clan who fought at close range with his large ninja dog in a platoon led by Minato Namikaze during the war with Kumogakure. The eldest of the team, he thought of Minato as a younger brother. When the platoon met Kumo\'s A–B Combo, he was stunned to see Killer B transform as a jinchūriki, and then told Minato that the signal had come to pull back.'),
      ],
    },
    f: {
      intro: [
        now('F is a shinobi of Kumogakure who fought in the Fourth Shinobi World War. A White Zetsu clone attacked him on the battlefield and then impersonated him; whether the real F survived is unknown. Nothing more is recorded about him.'),
      ],
    },
    ishikawa: {
      intro: [
        now('Ishikawa was the First Tsuchikage, founder of Iwagakure in the Land of Earth.'),
        at(648, 'At the first meeting of the five Kage, attended with Mū at his side, he said he had come in good faith to back the meeting but would not sign an agreement lightly, and was outraged when the First Kazekage demanded a share of what the others would pay for their tailed beasts. He watched intently as Hashirama pleaded with them to unite for their children\'s sake.', wiki(648, 'Ishikawa', 'The first Kage summit.')),
        animeOnly('The anime makes him a member of the bee-taming Kamizuru clan, who hid the scrolls of its secret insect arts even from his own family.', anime('naruto', 150, 'Ishikawa', 'Ishikawa and the Kamizuru.')),
      ],
    },
    'yatogo-ryugen': {
      intro: [
        now('Yatogo Ryūgen is a curious chūnin of Konoha who readily believes rumours, however baseless. Hearing that Sasuke had killed Itachi, he wondered aloud whether Sasuke would get a reward — not knowing Sasuke was listening. Furious at this disrespect to his brother, Sasuke nearly killed Yatogo and his companions before Tobi stopped him, a memory that fed his hatred of Konoha.'),
      ],
    },
    'tatsuma-aburame': {
      intro: [
        now('Tatsuma Aburame is a former member of Root from the Aburame clan, renowned for infiltration skills that set the standard for later generations of the faction. He was at Danzō\'s side, with Orochimaru, when they spoke with Nonō Yakushi about the protection of her orphanage — the meeting that led to Kabuto\'s recruitment into Root.'),
      ],
    },
    tokara: {
      intro: [
        now('Tokara is a genin of Konoha seen in a flashback to an earlier Chūnin Exam, where he and his teammates Hayate Gekkō and Ibiki Morino fought a team led by Orochimaru in the second stage.'),
      ],
    },
    'a-first-raikage': {
      intro: [
        now('A was the First Raikage, founder of Kumogakure in the Land of Lightning in the years after the Warring States Period. He secured the Yotsuki clan\'s loyalty by granting it land in the Valley of Clouds and Lightning, and is believed to have sent the Gold and Silver Brothers on their failed attempt to capture the Nine-Tails. At the first meeting of the five Kage he came with his long-serving bodyguard, the future Second Raikage, told Hashirama that bowing to the other Kage was no mark of a lasting leader, and was outraged by the First Kazekage\'s demands, before watching intently as Hashirama pleaded for unity.'),
        at(690, 'After the war he was among the deceased Kage Hagoromo summoned to help bring Team 7 back from Kaguya\'s dimension.', read(690, 'Hagoromo brings Team 7 back with the power of the deceased Kage and Hokage.')),
      ],
    },
    byakuren: {
      intro: [
        now('Byakuren was the First Mizukage, who founded Kirigakure in the Land of Water and worked tirelessly to make it one of the great shinobi villages, though under him it had little contact with the others. At the first meeting of the five Kage, attended with the future Third Mizukage as his escort, he told Hashirama that a man who bowed so humbly to his equals must have an ulterior motive. He protested that the First Kazekage\'s demands were too high, and looked on thoughtfully as Hashirama pleaded for cooperation.'),
        at(690, 'He was among the deceased Kage Hagoromo summoned after the war to bring Team 7 home from Kaguya\'s dimension.', read(690, 'Hagoromo brings Team 7 back with the power of the deceased Kage and Hokage.')),
      ],
    },
    reto: {
      intro: [
        now('Reto was the First Kazekage, founder of Sunagakure, who brought the desert\'s scattered shinobi under his control through sheer power. At the first meeting of the five Kage, attended with his successor Shamon, he made clear that Suna\'s agreement rested on how the tailed beasts were shared out; since his village already had one, he demanded a portion of the Land of Fire\'s fertile land and thirty per cent of whatever the others paid for their beasts, and would not budge when the others protested. Like every Kazekage after him, he died an untimely death at the hands of assassins — fuel for the belief that the Kazekage\'s line was cursed.'),
        at(690, 'After the war he was among the deceased Kage Hagoromo summoned to help bring Team 7 back from Kaguya\'s dimension.', read(690, 'Hagoromo brings Team 7 back with the power of the deceased Kage and Hokage.')),
      ],
    },
    shamon: {
      intro: [
        now('Shamon was the Second Kazekage of Sunagakure, an ambitious leader always seeking improvement. He accompanied the First Kazekage to the first meeting of the five Kage and succeeded him after Reto was assassinated. He devoted his rule to Suna\'s military strength, building a fighting force around puppets in place of shinobi, using the desert terrain and new ninjutsu to let one shinobi fight with several partners, and becoming the first to research jinchūriki in the hope of controlling Shukaku. Like his predecessor, he died at the hands of assassins.'),
        at(690, 'He was among the deceased Kage Hagoromo summoned after the war to bring Team 7 home.', read(690, 'Hagoromo brings Team 7 back with the power of the deceased Kage and Hokage.')),
      ],
    },
    'third-mizukage': {
      intro: [
        now('The Third Mizukage was the third leader of Kirigakure. Before taking office he was the First Mizukage\'s bodyguard, standing behind Byakuren at the first meeting of the five Kage. He later succeeded Gengetsu Hōzuki, the Second Mizukage, after Gengetsu died fighting the Second Tsuchikage, Mū. Little else is known of him; as Kiri traditionally chose its strongest swordsman as Mizukage, he was presumably a formidable one.'),
        at(690, 'After the war he was among the deceased Kage Hagoromo summoned to help bring Team 7 back from Kaguya\'s dimension.', read(690, 'Hagoromo brings Team 7 back with the power of the deceased Kage and Hokage.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
