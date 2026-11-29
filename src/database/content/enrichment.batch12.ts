import type { ArchiveEnrichment, Enrichment } from '../enrich.ts';
import type { Citation } from '../types.ts';

import { at, now, read, reveal } from './enrichmentKit.ts';

/**
 * Batch 12 — overviews for clans, teams and organisations that had only a
 * placeholder ("A shinobi team or unit."). Most were imported with no reveal
 * point at all, so they showed from chapter 1: each now appears from the
 * chapter where the manga first shows it, cited to that chapter's events.
 *
 * Left for later (cannot be placed in the manga yet, or appear only in the
 * anime): Fūma Clan, Daidai Village, Analysis Team, Escort Unit, Konoha Special
 * Mission Platoon, Kumo Council, Surprise Attack and Diversion Platoon,
 * Infiltration and Reconnaissance Party, Eight-Tails Subduing Team, Medic
 * Corps, Team Chōza, Team Ebisu, Team Komugi, Team Shibire, Team Hiruzen,
 * Team Tobirama.
 */

const entry = (chapter: number, cite: Citation, tagline: string, ...text: string[]): ArchiveEnrichment => ({
  reveal: reveal(chapter, cite),
  tagline,
  overview: text.map((t) => now(t)),
});

export const batch12: Enrichment = {
  characters: {},
  jutsu: {},
  archive: {
    /* -------------------- Clans -------------------- */
    hatake: entry(240, read(240, 'Rules and a father.'), 'Kakashi\'s family line.',
      'The family of Kakashi Hatake and his father Sakumo, once known as Konoha\'s White Fang.'),
    kaguya: entry(216, read(216, 'The last of the Kaguya.'), 'A warlike clan with power over bone.',
      'A clan of the Land of Water that lived for battle, and whose rare members could control their own bones. It wiped itself out in a reckless attack on Kirigakure; Kimimaro was its last survivor.'),
    yuki: entry(29, read(29, 'A life as Zabuza\'s tool.'), 'A Mist clan with an ice bloodline, hunted for it.',
      'A family of the Land of Water with a bloodline that combines wind and water into ice. After the Mist\'s civil wars, those with such bloodlines were feared and hunted; Haku is one of its last.'),
    hozuki: {
      ...entry(347, read(347, 'A team of four.'), 'A Kirigakure clan whose bodies turn to water.',
        'A clan of Kirigakure who can turn their bodies to liquid. Suigetsu belongs to it.'),
      overview: [
        now('A clan of Kirigakure who can turn their bodies to liquid. Suigetsu belongs to it.'),
        at(525, 'So did his elder brother Mangetsu, one of the Seven Swordsmen, and the Second Mizukage, Gengetsu.', read(523, 'Suigetsu\'s explanation.'), read(525, 'Four Kage.')),
      ],
    },
    'jugo-s': entry(349, read(349, 'Where the seals came from.'), 'Jūgo\'s clan, who absorb natural energy.',
      'The clan of Jūgo, whose bodies draw in natural energy and transform — at the cost of fits of murderous rage. Orochimaru studied Jūgo to create his cursed seals.'),
    shimura: entry(285, read(285, 'Root\'s orders.'), 'Danzō\'s family.',
      'The family of Danzō Shimura, the founder of Root.'),
    yotsuki: entry(410, read(410, 'Killer B.'), 'The Raikage\'s family of Kumogakure.',
      'The Kumogakure line of the Fourth Raikage, A, and of Killer B.'),
    otsutsuki: entry(679, read(679, 'Kaguya revived.'), 'The family of Kaguya and the Sage of the Six Paths.',
      'The family of Kaguya, who ate the fruit of the God Tree and first held chakra, and of her sons Hagoromo — the Sage of the Six Paths — and Hamura.'),

    /* -------------------- Konoha's teams -------------------- */
    'team-8': entry(58, read(58, 'Team 8 stumbles on the Sand siblings.'), 'Kurenai\'s squad of trackers.',
      'Kurenai Yūhi\'s genin team — Hinata Hyūga, Kiba Inuzuka with Akamaru, and Shino Aburame — built for tracking and reconnaissance.'),
    'team-10': entry(53, read(53, 'Team 10 hesitates.'), 'Asuma\'s Ino–Shika–Chō.',
      'Asuma Sarutobi\'s genin team: Shikamaru Nara, Ino Yamanaka and Chōji Akimichi — the newest generation of their fathers\' Ino–Shika–Chō.'),
    'team-guy': entry(36, read(36, 'The bullies at the door.'), 'Might Guy\'s squad.',
      'Might Guy\'s genin team: Rock Lee, Neji Hyūga and Tenten, a year ahead of Naruto\'s class.'),
    'team-kakashi': {
      ...entry(250, read(250, 'Team 7\'s first mission.'), 'Team 7, reformed for Part II.'),
      overview: [
        now('Team 7 under Kakashi after Naruto\'s return: Naruto and Sakura, while Sasuke is gone.'),
        at(285, 'Yamato and Sai joined it for the mission to the Tenchi Bridge.', read(285, 'Root\'s orders.')),
      ],
    },
    'team-minato': entry(239, read(239, 'Gifts for a jōnin.'), 'The Fourth Hokage\'s genin team.',
      'Minato\'s team in the Third Shinobi World War: Kakashi Hatake, Obito Uchiha and Rin Nohara.'),
    'ino-shika-cho': entry(137, read(137, 'The village fights back.'), 'The Yamanaka, Nara and Akimichi partnership.',
      'The partnership of the Yamanaka, Nara and Akimichi clans, renewed in every generation: mind, shadow and strength fighting as one. Inoichi, Shikaku and Chōza were one trio; their children Ino, Shikamaru and Chōji the next.'),
    'sasuke-recovery-team': entry(182, read(182, 'Assembling the team.'), 'The genin sent to bring Sasuke back.',
      'The squad Shikamaru led after Sasuke defected — Naruto, Neji, Kiba with Akamaru and Chōji — to stop the Sound Four from taking him to Orochimaru.'),
    'kazekage-rescue-team': entry(253, read(253, 'Team Guy sent.'), 'The teams sent to save Gaara.',
      'Team Kakashi and Team Guy, sent to Sunagakure after Akatsuki captured its Kazekage, Gaara.'),
    'twenty-platoons': entry(317, read(317, 'Twenty Platoons.'), 'Konoha\'s hunt for Hidan and Kakuzu.',
      'The squads Tsunade sent out across the Land of Fire to catch Hidan and Kakuzu after the Fire Temple attack.'),

    /* -------------------- Konoha's institutions -------------------- */
    'konoha-council': entry(140, read(140, 'Jiraiya refuses the hat.'), 'Konoha\'s elders.',
      'The elders who advise the Hokage, Koharu Utatane and Homura Mitokado, both once the Third Hokage\'s teammates.'),
    'konoha-military-police-force': {
      ...entry(222, read(222, 'The police at the door.'), 'Konoha\'s police, run by the Uchiha.'),
      overview: [
        now('Konoha\'s police force, run by the Uchiha clan.'),
        at(399, 'The post also kept the clan watched and set apart, especially after the Nine-Tails\' attack left the village suspicious of them.', read(399, 'Under suspicion.')),
      ],
    },
    root: entry(285, read(285, 'Root\'s orders.'), 'Danzō\'s hidden force.',
      'A secret division of ANBU led by Danzō Shimura. Its members are trained from childhood to give up their names, their emotions and their past.'),
    'konoha-cryptanalysis-team': entry(406, read(406, 'A missing key.'), 'Konoha\'s code-breakers.',
      'The specialists who decode messages for the village. They helped Shikamaru crack the code Jiraiya left before his death.'),
    'intelligence-division': entry(418, read(418, 'Mind and body.'), 'Konoha\'s interrogation and intelligence.',
      'The village\'s intelligence and interrogation unit, under Ibiki Morino and Inoichi Yamanaka, who read the minds of prisoners for what they know.'),
    'konoha-orphanage': entry(583, read(583, 'The orphanage.'), 'Where Kabuto grew up.',
      'The orphanage that cared for war orphans and wounded ninja, run by Nonō Yakushi. Kabuto grew up there.'),
    'fire-temple': entry(314, read(314, 'The Fire Temple.'), 'A monastery of the Land of Fire.',
      'A temple of warrior monks in the Land of Fire. Akatsuki\'s Hidan and Kakuzu destroyed it and killed its head monk, Chiriku.'),

    /* -------------------- Other villages and groups -------------------- */
    'three-sand-siblings': entry(58, read(58, 'Team 8 stumbles on the Sand siblings.'), 'Gaara, Kankurō and Temari.',
      'Temari, Kankurō and Gaara of Sunagakure, sister and brothers, who came to Konoha together for the Chūnin Exams.'),
    'suna-council': entry(247, read(247, 'The Kazekage\'s council.'), 'Sunagakure\'s elders.',
      'The elders who govern Sunagakure with the Kazekage.'),
    'sound-four': entry(115, read(115, 'The Sound Four\'s barrier.'), 'Orochimaru\'s personal guard.',
      'Orochimaru\'s four elite bodyguards, each carrying a cursed seal. During the invasion of Konoha they sealed the Third Hokage and Orochimaru inside a barrier.'),
    'team-dosu': entry(40, read(40, 'Sound ninja attack Kabuto.'), 'Three Sound genin at the Chūnin Exams.',
      'Dosu Kinuta, Zaku Abumi and Kin Tsuchi: Sound genin Orochimaru sent into the exams.'),
    'team-kabuto': entry(66, read(66, 'Sasuke vs Yoroi.'), 'Kabuto\'s team at the Chūnin Exams.',
      'Kabuto Yakushi, Yoroi Akadō and Misumi Tsurugi: Konoha genin who were secretly Orochimaru\'s agents.'),
    'team-oboro': entry(62, read(62, 'Untouchable clones.'), 'Amegakure genin in the Forest of Death.',
      'Three Amegakure genin led by Oboro, who hunted Team 7 with illusory clones.'),
    'team-shigure': entry(58, read(58, 'Shigure attacks Gaara.'), 'Amegakure genin who met Gaara.',
      'Three Amegakure genin led by Shigure, killed by Gaara in the Forest of Death.'),
    'team-samui': entry(419, read(419, 'Team Samui departs.'), 'Kumogakure\'s envoys.',
      'Samui, Karui and Omoi of Kumogakure, sent to Konoha with the Raikage\'s message about Sasuke.'),
    'ame-orphans': entry(372, read(372, 'Three orphans.'), 'Yahiko, Nagato and Konan.',
      'Three war orphans of Amegakure — Yahiko, Nagato and Konan — whom Jiraiya took in and trained.'),
    taka: entry(352, read(352, 'Hebi.'), 'Sasuke\'s team after Orochimaru.',
      'The team Sasuke gathered after leaving Orochimaru — Suigetsu, Karin and Jūgo — first called Hebi.'),
    'seven-ninja-swordsmen-of-the-mist': entry(522, read(522, 'The Seven Swordsmen.'), 'Kirigakure\'s legendary blades.',
      'Seven swordsmen of Kirigakure, each bearing one of the village\'s seven legendary blades. Zabuza and Kisame were among them.'),
    'gato-company': entry(11, read(11, 'Tazuna explains Gatō.'), 'Gatō\'s shipping empire.',
      'The shipping business through which Gatō seized the Land of Waves\' trade, backed by hired thugs.'),

    /* -------------------- The Fourth Shinobi World War -------------------- */
    'allied-shinobi-forces': entry(488, read(488, 'The Alliance approved.'), 'The five great villages, united.',
      'The alliance of the five great villages and the samurai of the Land of Iron, formed against Akatsuki for the Fourth Shinobi World War.'),
    'surprise-attack-division': entry(517, read(517, 'Omoi\'s worries.'), 'The Alliance\'s ambush unit.',
      'A division of the Allied Forces sent ahead to strike first, led by Kankurō, with Sai and Omoi among its members.'),
    'first-division': entry(526, read(526, 'Divisions engage.'), 'Darui\'s division.',
      'The Allied Forces\' first division, led by Darui of Kumogakure; it faced the Gold and Silver Brothers.'),
    'third-division': entry(522, read(522, 'Personalities erased.'), 'Kakashi\'s division.',
      'The Allied Forces\' third division, led by Kakashi; it faced the reanimated Seven Swordsmen of the Mist.'),
    'fifth-division': entry(530, read(530, 'Mifune and Hanzō.'), 'Mifune\'s division.',
      'The Allied Forces\' fifth division, led by Mifune and his samurai.'),
    'sensor-division': entry(537, read(537, 'The statue on the field.'), 'The Alliance\'s sensors.',
      'The Allied Forces\' sensor ninja, who tracked chakra across the battlefield for headquarters.'),
    'daimyo-protection-squad': entry(536, read(536, 'Defending the daimyō.'), 'The guard of the five lords.',
      'The guards placed over the daimyō of the five great nations in the war, led by the Mizukage.'),
  },
};
