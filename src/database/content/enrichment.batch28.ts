import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, epilogue, now, read, sequel, wiki } from './enrichmentKit.ts';

/**
 * Batch 28 — biography audit (Dec 2026), "Needs improvement" group: Chūnin
 * Exam-era characters (Genma, Konohamaru's friends, the Sound genin, Izumo and
 * Kotetsu, Akamaru). Earlier facts kept at their gates; method as in batch 19.
 */
export const batch28: Enrichment = {
  characters: {
    'genma-shiranui': {
      intro: [
        now('Genma Shiranui is a special jōnin of Konoha and an elite bodyguard to the Hokage — calm, collected and quietly proud, with a habit of wisecracking and a senbon needle forever between his teeth. The databook adds that he loathes Orochimaru for his power games.'),
        at(115, 'After the examiner Hayate Gekkō was murdered, Genma took over as proctor of the Chūnin Exam finals.', arc(115, 'Chūnin Exams')),
        at(185, 'When the Sound Four carried Sasuke out of the village, Genma and his partner Raidō Namiashi intercepted them and were beaten.', read(185, 'Raidō and Genma fall.')),
        at(562, 'In the Fourth Shinobi World War he guarded the daimyō; when Shikaku Nara called — telling him first not to joke about it — Genma and Raidō used the Flying Thunder Formation Technique the Fourth Hokage had taught them as his guards to send the Mizukage to the front.', read(562, 'A dangerous transfer.'), wiki(562, 'Genma_Shiranui', 'Genma learned the formation under the Fourth.')),
        at(668, 'As a genin he had been on a team with Might Guy and Ebisu under Chōza Akimichi; they clashed with Team Minato in their Chūnin Exams and were once saved from a generation of the Seven Swordsmen of the Mist by Guy\'s father, Might Duy.', wiki(599, 'Genma_Shiranui', 'Team Chōza meets Team Minato.'), read(668, 'Might Duy.')),
      ],
    },
    'moegi-kazamatsuri': {
      intro: [
        now('Moegi Kazamatsuri is a kunoichi of Konoha and, with Udon, one of Konohamaru\'s two best friends — the self-styled "Konohamaru Corps". A cheerful, confident, somewhat spoiled girl, she looked up to Naruto as much as Konohamaru did, and was with the boys when Kankurō of Sunagakure picked a fight with Konohamaru on the eve of the Chūnin Exams.'),
        at(426, 'In Part II she, Konohamaru and Udon became a genin team under Ebisu, and she grew more like Sakura, quick to scold Konohamaru for his perverted techniques while caring for him all the same. When Pain attacked the village, she, Udon and Konohamaru decided the best thing they could do was help the villagers evacuate.', arc(453, 'Pain\'s Assault'), wiki(426, 'Moegi_Kazamatsuri', 'Team Ebisu in Part II.')),
        animeOnly('In the anime it is Moegi, rather than Sakura as in the manga, who punches Konohamaru for showing off a perverted new variation of his Sexy Technique.', anime('shippuden', 90, 'Moegi_Kazamatsuri', 'Moegi punches Konohamaru.')),
        at(700, 'In the sequel series she has become a strict jōnin who leads a genin team of her own, and enjoys teasing her old teammate Konohamaru about his brotherly relationship with his unruly student Boruto.', epilogue, sequel('Moegi as a jōnin.')),
      ],
    },
    'udon-ise': {
      intro: [
        now('Udon Ise is a shinobi of Konoha and, with Moegi, one of Konohamaru\'s two best friends in the "Konohamaru Corps": a quiet, easy-going, sleepy-looking boy in glasses with a permanently runny nose, who loves mathematics. He was with Konohamaru and Moegi when Kankurō picked a fight with Konohamaru before the Chūnin Exams.'),
        at(453, 'In Part II he, Konohamaru and Moegi became a genin team under Ebisu. When Pain attacked the village, he and his friends chose to help evacuate the villagers, and they later joined in rebuilding it.', arc(453, 'Pain\'s Assault')),
        animeOnly('In the anime he struggled with the Clone Technique at the Academy, failing graduation several times and thinking of himself as a loser, but as a genin he learned to combine techniques with his teammates.', anime('naruto', 158, 'Udon_Ise', 'Cooperation ninjutsu.')),
        at(700, 'In the sequel series he has grown into a calm, perceptive man who leads Konoha\'s Team 5 — a strict but fair teacher whose students find him "cool" and are amazed to hear how awkward he was as a child.', epilogue, sequel('Udon as leader of Team 5.')),
      ],
    },
    'dosu-kinuta': {
      intro: [
        now('Dosu Kinuta was a heavily bandaged genin of Otogakure and the de facto leader of a three-man Sound team entered in the Chūnin Exams.'),
        at(40, 'The team had been entered on Orochimaru\'s secret orders. Alert and analytical, he rarely acted before studying a situation; he fought with a gauntlet on his arm that amplifies sound and turns it against an opponent\'s inner ear. At the start of the exams his team attacked Kabuto Yakushi for belittling the Sound village.', read(40, 'Sound ninja attack Kabuto.')),
        at(56, 'In the Forest of Death the team ambushed the exhausted Team 7 on Orochimaru\'s orders, fighting Rock Lee, Sakura and Team 10 until Sasuke woke with the cursed seal active and broke Zaku\'s arms; Dosu handed over their scroll and withdrew.', read(51, 'The Sound genin confront Sakura.'), read(56, 'Sasuke embraces the seal.')),
        at(87, 'In the preliminaries he defeated Chōji Akimichi. Learning that Orochimaru had placed the cursed seal on Sasuke, he realised his team had only ever been pawns to test Sasuke\'s worth, and turned against Orochimaru, resolving to kill Sasuke himself to spite him.', read(87, 'Dosu sees the truth.')),
        at(91, 'Before the finals he went after Gaara, his opponent in the bracket, intending to eliminate him first — and Gaara killed him with his sand.', read(91, 'Dosu hunts Gaara.')),
      ],
    },
    'kin-tsuchi': {
      intro: [
        now('Kin Tsuchi was the kunoichi of Dosu Kinuta\'s Sound team, sent into the Chūnin Exams by Orochimaru. Overconfident and fond of drawing her fights out painfully, she threw senbon with deadly precision and hung bells from fine threads, using their sound to cast genjutsu on her targets. She despised girls like Sakura, whom she mocked for caring more about her hair than her training.'),
        at(53, 'In the Forest of Death she held Sakura by the hair to make her watch her teammates be killed — until Sakura cut her own hair off to break free.', read(53, 'Sakura cuts her hair.')),
        at(74, 'In the preliminaries she faced Shikamaru, who used the thin shadows cast by her threads to catch her and steer her head-first into a wall.', read(74, 'Kin\'s bells.')),
        at(123, 'Afterwards, Orochimaru used her living body — like Zaku\'s — as a sacrifice to reanimate the First and Second Hokage against the Third.', read(123, 'Two souls sealed.')),
      ],
    },
    'zaku-abumi': {
      intro: [
        now('Zaku Abumi was a cocky genin of Otogakure on Dosu Kinuta\'s Sound team in the Chūnin Exams.'),
        at(69, 'He fired blasts of compressed air and sound from tubes implanted in his palms. An orphan, he had been taken in by Orochimaru, who told him he saw potential in him; from then on Zaku refused ever to give up, never suspecting he had been taken in as a disposable pawn. Overconfident and boastful, he said whatever came into his head, and before the exams began he joined his team\'s attack on Kabuto Yakushi for belittling the Sound village.', read(40, 'Sound ninja attack Kabuto.'), wiki(69, 'Zaku_Abumi', 'Zaku and Orochimaru.')),
        at(56, 'In the Forest of Death the team attacked Team 7; when Sasuke woke with the cursed seal blazing, he broke both of Zaku\'s arms.', read(56, 'Sasuke breaks Zaku\'s arms.')),
        at(69, 'He entered the preliminaries regardless and refused Shino Aburame\'s offer to forfeit; Shino\'s insects plugged the tubes in his arms, and the blast backfired.', read(69, 'Zaku refuses pity.')),
        at(123, 'Orochimaru later used his body, with Kin\'s, as a living sacrifice to reanimate the First and Second Hokage.', read(123, 'Two souls sealed.')),
      ],
    },
    'izumo-kamizuki': {
      intro: [
        now('Izumo Kamizuki is a chūnin of Konoha, almost never seen without his partner and best friend Kotetsu Hagane — the more serious and responsible of the two, a stickler for cleanliness, and a firm believer that battles are won with information rather than strength. Before the Chūnin Exams the pair disguised themselves as genin and used a genjutsu on the door of the exam room to weed out weaker candidates, a trick Sasuke saw through.'),
        at(182, 'Later serving as aides to Tsunade, Izumo told the grumbling Kotetsu that guarding the village and its people is the best mission a shinobi can have. On the night Sasuke left the village, the pair found Sakura asleep on a bench where Sasuke had left her.', read(182, 'Sakura is found.')),
        at(322, 'The two joined Asuma Sarutobi\'s team hunting the Akatsuki members who had attacked the Fire Temple, and faced the immortal Hidan.', read(322, 'Hidan won\'t die.')),
        at(327, 'Kakuzu nearly killed them both before reinforcements arrived.', read(327, 'Reinforcements.')),
      ],
    },
    'kotetsu-hagane': {
      intro: [
        now('Kotetsu Hagane is a chūnin of Konoha and the inseparable partner of Izumo Kamizuki — the more carefree of the two, happier lounging in the jōnin standby station than running errands, but curious, bold and loyal to his village. Before the Chūnin Exams he and Izumo posed as genin to see what sort of candidates had entered, and he went on to invigilate the written test, pinning cheaters\' papers with kunai.'),
        at(182, 'As one of Tsunade\'s aides he complained that they were only her errand boys, until Izumo reminded him that guarding the village is the best mission there is. The pair were also the ones who found Sakura on the bench where Sasuke had left her.', read(182, 'Sakura is found.')),
        at(322, 'He fought Hidan and Kakuzu alongside Izumo as part of Asuma\'s team, the two closing on an enemy from either side with large kunai-like blades.', read(322, 'Hidan won\'t die.')),
        at(327, 'Bringing out a heavy mace he keeps sealed in a scroll, he joined the fight against Kakuzu, who nearly killed them both before reinforcements arrived.', read(327, 'Reinforcements.'), wiki(326, 'Kotetsu_Hagane', 'Kotetsu\'s mace.')),
      ],
    },
    akamaru: {
      intro: [
        now('Akamaru is Kiba Inuzuka\'s ninja dog, partner and best friend, a member of Team 8 entrusted to Kiba by his mother Tsume while Kiba was still at the Academy. Active and devoted, he rarely leaves Kiba\'s side and rushes to him whenever he is hurt; as a pup he was small enough to ride on Kiba\'s head.'),
        at(58, 'His keen senses let him feel the danger in Gaara before anyone else: in the Forest of Death he trembled in terror at the power of the boy from Sunagakure.', read(58, 'Team 8 stumbles on the Sand siblings.')),
        at(77, 'He fights in step with Kiba, the two taking each other\'s form; in the preliminaries Naruto turned that against them, tricking Kiba into striking Akamaru, and beat them both.', read(77, 'Turned against each other.')),
        at(206, 'On the mission to bring Sasuke back, he and Kiba fused into a giant two-headed wolf against the Sound\'s Sakon and Ukon, and he was badly hurt before Kankurō of Sunagakure arrived to save them.', read(203, 'The two-headed wolf.'), read(206, 'Down the river.')),
        at(282, 'By Part II he had grown big enough for Kiba to ride, and he remains Kiba\'s constant companion in every battle that follows.', read(282, 'Looking for members.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
