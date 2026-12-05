import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, now, read, wiki } from './enrichmentKit.ts';

/**
 * Batch 35 — biography audit (Dec 2026), "Needs improvement" group: Chūnin Exam
 * genin, war-era figures, the Swordsmen of the Mist and the founding generation.
 * Ittan is a man per the wiki (the earlier entry called him a kunoichi), and the
 * databook places Kō Hyūga in the main house. Novel material (Itachi Shinden) left out.
 */
const joint = (name: string, page: string) => animeOnly(
  `In the anime ${name} and the team enter the joint Konoha–Suna Chūnin Exams about two years later, and are among the thirty who reach Sunagakure from Konoha in three days.`,
  anime('shippuden', 398, page, 'The joint Chūnin Exams.'),
);

export const batch35: Enrichment = {
  characters: {
    inaho: {
      intro: [
        now('Inaho is a genin of Konoha on Komugi\'s team in the Chūnin Exams — overconfident like her teammates. When Komugi quit the written test, afraid of Ibiki\'s threat that those who failed could never retake the exam, the whole team was disqualified.'),
        joint('she', 'Inaho'),
      ],
    },
    komugi: {
      intro: [
        now('Komugi is a genin of Konoha who entered the Chūnin Exams with Gennai and Inaho — an overconfident boy, easily moved to tears of joy. When the proctor Ibiki Morino warned that anyone who failed the final question would never be allowed to retake the exam, Komugi lost his nerve and quit, disqualifying his whole team.'),
        joint('he', 'Komugi'),
      ],
    },
    ittan: {
      intro: [
        at(517, 'Ittan is a chūnin of Iwagakure who served in the Allied Forces\' Surprise Attack Division in the Fourth Shinobi World War — calm and collected even under attack, and serious about the war, reminding his teammate Zaji not to get overconfident. An Earth Release user, he can raise or sink the ground and build domes of rock to shelter his comrades. When the wounded Muta Aburame proved to be carrying one of Deidara\'s bombs, Ittan sank the whole camp in time to save them.', wiki(517, 'Ittan', 'Ittan in the Surprise Attack Division.')),
        at(518, 'When Omoi cut the Alliance ninja free of Sasori\'s puppet strings, he and Kiri carried the wounded to safety, sheltering them in his rock dome while Kiri healed them.', read(518, 'Puppets cut loose.')),
        animeOnly('In the anime he quarrels with Kiri, who says Iwa ninja cannot be trusted, before Gaara\'s speech brings them together.', anime('shippuden', 0, 'Ittan', 'Ittan and Kiri.')),
      ],
    },
    'iwashi-tatami': {
      intro: [
        at(58, 'Iwashi Tatami is a bearded chūnin of Konoha, methodical by nature, haughty in private but reserved in public, and valued for his skill at gathering and handling information. During the Chūnin Exams he showed Anko a recording of the three Sand siblings passing the second test, noting that even he could not have finished it in the time they took.', wiki(58, 'Iwashi_Tatami', 'Iwashi and the Sand siblings.')),
        at(185, 'Later trusted with missions his special jōnin comrades called challenging, he and Shizune found Raidō and Genma near death after their clash with the Sound Four.', read(185, 'Found near death.'), wiki(184, 'Iwashi_Tatami', 'A challenging mission.')),
        animeOnly('In the anime he is one of the Hokage\'s guards and uses the Flying Thunder Formation the Fourth Hokage taught them.', anime('shippuden', 323, 'Iwashi_Tatami', 'The Hokage Guard Platoon.')),
      ],
    },
    'jinin-akebino': {
      intro: [
        now('Jinin Akebino was a jōnin of Kirigakure and one of the Seven Ninja Swordsmen of the Mist, from the generation reckoned the strongest in the village\'s history. Remembered as heroic, he wielded Kabutowari, an axe and hammer joined by a chain, and was a master of Silent Killing. Kabuto reanimated him for the war, where he fought the Third Division under cover of Zabuza\'s mist.'),
        at(668, 'Some time after the Third Shinobi World War, he and the other Swordsmen cornered a young Konoha team — Might Guy, Ebisu and Genma — who escaped only because Guy\'s father, Might Duy, opened the Eight Gates against them.', read(668, 'Might Duy.')),
        animeOnly('In the anime Jinin is one of the Swordsmen killed by Duy, and is supremely confident in Kabutowari, the blade with the strongest offence.', anime('shippuden', 456, 'Jinin_Akebino', 'Killed by Duy.')),
      ],
    },
    'kagami-uchiha': {
      intro: [
        now('Kagami Uchiha was a jōnin of Konoha\'s Uchiha clan in the village\'s early days, devoted to his clan but even more to the protection of the village. In the First Shinobi World War he served in the Second Hokage\'s escort with Hiruzen, Danzō, Koharu, Homura and Torifu; when Kumogakure\'s Kinkaku Force surrounded them, he argued that an ambush would fail and a decoy was needed, and listened as Tobirama, taking that role himself, named Hiruzen the Third Hokage.', wiki(481, 'Kagami_Uchiha', 'The Second Hokage\'s escort.')),
        at(627, 'Tobirama named him as the Uchiha who, above all others, set his clan aside for the village — one who never fell into the clan\'s cycle of hatred.', read(627, 'Itachi\'s inheritance.')),
        animeOnly('In the anime he was among the Academy\'s first graduates and a friend of Hiruzen and Danzō, whom his Sharingan saved many times.', anime('shippuden', 358, 'Kagami_Uchiha', 'Kagami and Danzō.')),
      ],
    },
    kagari: {
      intro: [
        now('Kagari is a genin of Amegakure on Oboro\'s team in the Chūnin Exams.'),
        at(115, 'Stubborn and spendthrift, and versed in a wide range of techniques, especially genjutsu and clones, he keeps his eyes covered to sharpen his other senses as his team\'s lookout, and can travel unseen underground with Earth Release. In the Forest of Death his team used genjutsu to make Team 7 and Kabuto fight illusions until they were exhausted, but were found out and beaten.', arc(115, 'Chūnin Exams')),
      ],
    },
    'king-of-hell': {
      intro: [
        now('The King of Hell is a giant crowned head called up from the ground by the Naraka Path of Pain.'),
        at(426, 'A deity of life and death, it rises amid dark flames. It judges a victim whose soul, drawn out like a long tongue, it seizes with its own split tongue: a lie and it tears the soul out and devours it; the truth and the soul is spared. It also swallows and restores the other Paths\' broken bodies.', wiki(426, 'King_of_Hell', 'The judgement.')),
        at(551, 'Because its own eyes bear the Rinnegan, its summoner sees whatever it sees.', wiki(551, 'King_of_Hell', 'The King\'s Rinnegan.')),
      ],
    },
    'ko-hyuga': {
      intro: [
        now('Kō Hyūga is a jōnin of Konoha\'s Hyūga clan — of the main house, according to the databook — and Hinata\'s bodyguard, trusted to protect her while Hiashi and Hanabi are away. He was at her side during Pain\'s attack on the village.'),
        animeOnly('In the anime he looked after Hinata for years when she was not at the Academy, was saddened whenever she was unhappy, and told her to stay away from Naruto — once letting slip a mention of the Nine-Tails.', anime('naruto', 166, 'Kō_Hyūga', 'Kō as Hinata\'s caretaker.')),
      ],
    },
    manda: {
      intro: [
        now('Manda was the boss of the snakes of Ryūchi Cave, a colossal purple serpent feared as "the strongest colossal serpent", summoned by Orochimaru.'),
        at(170, 'Snobbish and proud, he served Orochimaru only because he could not beat him, and demanded a hundred human sacrifices as payment for each summoning. He fought Gamabunta and Katsuyu when the three Sannin met in battle — very fast, able to shed his skin to escape flames, and an old enemy of Gamabunta\'s.', read(170, 'Snake, slug and toad.')),
        at(171, 'When they lost, he warned Orochimaru to expect punishment the next time he was summoned.', read(171, 'Orochimaru escapes.')),
        at(363, 'Sasuke summoned him against Deidara\'s final explosion and swapped places with him; Manda died in the blast.', read(363, 'Manda\'s sacrifice.')),
      ],
    },
    'mangetsu-hozuki': {
      intro: [
        now('Mangetsu Hōzuki of Kirigakure was Suigetsu\'s elder brother and a prodigy of the Hōzuki clan, hailed as a "second coming" of Zabuza Momochi. The brothers trained day after day for gruesome missions dreaming of joining the Seven Ninja Swordsmen of the Mist; Mangetsu did so, and is said to have mastered every one of their blades, but he died young, and Suigetsu lost heart for their dream. More humble and level-headed than his brother, he was reanimated by Kabuto for the war, fighting the Third Division with Silent Killing inside Zabuza\'s mist.', wiki(522, 'Mangetsu_Hōzuki', 'Mangetsu in the war.')),
        animeOnly('In the anime he was the last of the reanimated Swordsmen still standing after the other six were sealed, even without a sword.', anime('shippuden', 325, 'Mangetsu_Hōzuki', 'The last Swordsman.')),
      ],
    },
    'might-duy': {
      intro: [
        at(668, 'Might Duy was a shinobi of Konoha and Might Guy\'s father, a cheerful man who never rose above genin and was looked down on as the "Eternal Genin". Yet after twenty years of tireless training he mastered all Eight Gates. When his son failed to enter the Academy and began to pity himself, Duy scolded him for losing faith, and passed on the Eight Gates — to be opened only to protect someone precious. He taught Guy his creed of loyalty and inner strength, and died opening the Eight Gates to protect Guy, Ebisu and Genma from the Seven Swordsmen of the Mist.', read(668, 'Might Duy.')),
        at(672, 'Years later Guy opened the Eighth Gate against Madara as his father had taught him, honouring Duy\'s memory.', read(672, 'Night Guy.')),
        animeOnly('In the anime Duy\'s last stand killed four of the Swordsmen.', anime('shippuden', 456, 'Might_Duy', 'Duy\'s last stand.')),
      ],
    },
    'mikoto-uchiha': {
      intro: [
        now('Mikoto Uchiha is a kunoichi of Konoha and the wife of the Uchiha clan head Fugaku, who settled down as a housewife after her marriage.'),
        at(224, 'The mother of Itachi and Sasuke. When Sasuke worried that their father only saw Itachi, she told him Fugaku talked about Sasuke all the time.', read(224, 'Mikoto\'s reassurance.')),
        at(500, 'She was a good friend of Kushina Uzumaki. Meeting the heavily pregnant Kushina shortly before Naruto\'s birth, Mikoto introduced her own baby Sasuke, named after the Third Hokage\'s father so that he would grow as strong, agreed with Kushina\'s hope that their sons would be friends — and laughed when Kushina asked whether childbirth hurt, having found the one thing Kushina feared.', wiki(500, 'Mikoto_Uchiha', 'Mikoto and Kushina.')),
        at(590, 'She died with her husband on the night the clan fell.', read(590, 'The truth, shown.')),
      ],
    },
    minoji: {
      intro: [
        now('Minoji is a curious genin of Konoha on Shibire\'s team in the Chūnin Exams. In the Forest of Death, losing hope of finishing the second test, he and Shibire opened the scroll they had been told never to read — and were knocked out by it, ending their exam.'),
        joint('he', 'Minoji'),
      ],
    },
    'misumi-tsurugi': {
      intro: [
        now('Misumi Tsurugi was a genin on Kabuto Yakushi\'s team in the Chūnin Exams, overconfident and somewhat sadistic, and not above trickery.'),
        at(70, 'Surgery had softened his body so that he can dislocate his joints and stretch, twist and coil himself around an opponent. In the preliminaries he wrapped up what he thought was Kankurō — a puppet, which then crushed him.', read(70, 'The puppet\'s neck.')),
        at(115, 'He and his teammate Yoroi Akado were in fact spies of Orochimaru from Otogakure, who had moved to Konoha in disguise and achieved much in espionage for their master.', arc(115, 'Chūnin Exams')),
      ],
    },
    'mito-uzumaki': {
      intro: [
        at(500, 'Mito Uzumaki was a kunoichi of the Uzumaki clan of Uzushiogakure, whose clan were distant relatives and close allies of the Senju. She married Hashirama Senju, the First Hokage, and after his victory over Madara at the Valley of the End sealed the Nine-Tails inside herself, becoming its first jinchūriki; the seal nearly broke when she gave birth. As she grew old, her young clanswoman Kushina was chosen as the next host. Mito comforted the frightened girl, telling her that she must fill herself with love to counter the fox\'s hatred.', wiki(500, 'Mito_Uzumaki', 'Mito and Kushina.')),
        at(545, 'Like Naruto, she could sense the ill will in others.', read(545, 'Like Mito.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
