import type { Enrichment } from '../enrich.ts';

import { at, bond, editor, now, title, wiki } from './enrichmentKit.ts';

/**
 * Batch 2 — major characters: Suna and Ame elders and leaders, the
 * jinchūriki hunted by Akatsuki, the Sound Four and Kimimaro, Team Minato's
 * Rin, Shikaku, Black Zetsu and the Ōtsutsuki line.
 * Written for SHINOBI in our own words; every gated sentence cites its chapter.
 */

const death = (label: string) => ({ kind: 'death' as const, label });
/** The six jinchūriki revived as the masked man's Paths in the war. */
const warPath = at(544, 'During the Fourth Shinobi World War the masked man revived the captured jinchūriki and turned them into his own Six Paths, armed with the Rinnegan and Sharingan.',
  wiki(544, 'Utakata', 'The revived jinchūriki as Tobi\'s Six Paths of Pain.'));

export const batch2: Enrichment = {
  characters: {
    /* ---------- Sunagakure ---------- */
    chiyo: {
      tagline: 'Suna\'s retired elder and master of puppets.',
      importance: 'major',
      intro: [
        now('A retired elder of Sunagakure and one of its great puppet masters, who comes out of retirement when Akatsuki take the Kazekage.'),
        at(253, 'She long held a grudge against Konoha\'s Sakumo Hatake, who killed her son and daughter-in-law in the war.', wiki(253, 'Chiyo', 'Chiyo and Sakumo.')),
        at(262, 'On the Fourth Kazekage\'s orders she had sealed the One-Tail inside the infant Gaara.', wiki(262, 'Chiyo', 'Chiyo sealed Shukaku in Gaara.')),
        at(266, 'Sasori is her grandson. She faced him alongside Sakura, turning her puppetry on the one she had taught it to.', title(266)),
        at(280, 'She gave her own life to bring Gaara back from death.', title(279), editor(280, 'Chiyo\'s reincarnation technique for Gaara.')),
      ],
      relationships: [at(252, bond('ebizo', 'sibling', 'Younger brother', 'Older sister'), wiki(252, 'Chiyo', 'Chiyo and her brother Ebizō.'))],
      milestones: [at(280, death('Gives her life to revive Gaara'), title(279), editor(280, 'Chiyo\'s sacrifice.'))],
    },
    rasa: {
      tagline: 'The Fourth Kazekage, leader of Sunagakure.',
      importance: 'major',
      intro: [
        now('The Fourth Kazekage, the leader of Sunagakure.'),
        at(130, 'He is the father of Gaara, Kankurō and Temari. Fearing the power he had sealed into Gaara, he ordered the boy\'s own uncle to kill him.', title(130, 'Gaara\'s past with Yashamaru (ch. 129–131).', 'medium')),
        at(139, 'Orochimaru murdered him and took his place, using his identity to lead Suna into the invasion of Konoha.', editor(139, 'The real Kazekage found dead after the invasion.')),
        at(546, 'Revived in the war, he fought with Gold Dust, the Magnet Release he had learned from the Third Kazekage.', wiki(546, 'Rasa', 'Rasa\'s Magnet Release.')),
      ],
      relationships: [
        at(130, bond('gaara', 'child', 'Son', 'Father'), title(130, undefined, 'medium')),
        at(130, bond('temari', 'child', 'Daughter', 'Father'), title(130, undefined, 'medium')),
        at(130, bond('kankuro', 'child', 'Son', 'Father'), title(130, undefined, 'medium')),
        at(139, bond('orochimaru', 'enemy', 'Murdered him and stole his identity', 'Murdered by him'), editor(139, 'The real Kazekage found dead.')),
      ],
      milestones: [at(139, death('Murdered by Orochimaru before the invasion of Konoha'), editor(139, 'The real Kazekage found dead.'))],
    },

    /* ---------- Kirigakure and Amegakure ---------- */
    'yagura-karatachi': {
      tagline: 'The Fourth Mizukage and jinchūriki of the Three-Tails.',
      importance: 'major',
      intro: [
        now('The Fourth Mizukage of Kirigakure, whose rule is remembered as the era of the Bloody Mist.'),
        now('He was the jinchūriki of the Three-Tails, and one of the few to have fully controlled his tailed beast.'),
        at(507, 'He was being manipulated all along by the masked man who called himself Madara.', wiki(507, 'Yagura_Karatachi', 'Yagura under "Madara"\'s control.')),
        at(544, 'Revived in the war, he was turned into one of the masked man\'s Paths.', wiki(544, 'Utakata', 'The revived jinchūriki.')),
      ],
      relationships: [
        at(507, bond('kisame', 'subordinate', 'Shinobi under his command', 'Former Mizukage'), wiki(507, 'Yagura_Karatachi', 'Kisame and Yagura.')),
        at(599, bond('obito-uchiha', 'enemy', 'Controlled him as Mizukage', 'Controlled him'), wiki(507, 'Yagura_Karatachi', 'Yagura under "Madara"\'s control.'), title(599, 'Held back until the masked man is revealed as Obito.')),
      ],
    },
    hanzo: {
      tagline: 'Hanzō of the Salamander, ruler of Amegakure.',
      importance: 'major',
      intro: [
        now('The leader of Amegakure. He spared three young Konoha shinobi in the Second Shinobi World War and named them the Sannin — Jiraiya, Tsunade and Orochimaru.'),
        at(369, 'He was later killed by Pain, along with his guards.', wiki(369, 'Hanz%C5%8D', 'Pain overpowers Hanzō.')),
        at(446, 'Allied with Danzō, he had lured the founders of Akatsuki into the trap in which Yahiko died.', wiki(446, 'Hanz%C5%8D', 'Hanzō, Danzō and Yahiko.')),
        at(532, 'Revived in the war, he faced Mifune of the Land of Iron.', title(532)),
      ],
      relationships: [at(446, bond('danzo-shimura', 'ally', 'Secret ally', 'Secret ally'), wiki(446, 'Hanz%C5%8D', 'Hanzō and Danzō.'))],
      milestones: [at(369, death('Killed by Pain'), wiki(369, 'Hanz%C5%8D', 'Pain overpowers Hanzō.'))],
    },
    yahiko: {
      tagline: 'The idealist who founded Akatsuki.',
      importance: 'major',
      intro: [
        now('A war orphan of Amegakure who, with Nagato and Konan, was taken in and trained by Jiraiya.'),
        at(381, 'The body of Pain\'s leading Path — the one who calls himself Pain — is Yahiko\'s.', title(380), title(381, undefined, 'medium')),
        at(446, 'He founded Akatsuki as a movement for peace in his country. When Hanzō and Danzō trapped the group and seized Konan, he threw himself onto Nagato\'s kunai so that she would be spared.', wiki(445, 'Yahiko', 'Yahiko\'s youth.'), wiki(446, 'Hanz%C5%8D', 'The trap that killed Yahiko.')),
      ],
      relationships: [at(373, bond('konan', 'teammate', 'Childhood friend', 'Childhood friend'), title(373, undefined, 'medium'))],
      milestones: [at(446, death('Dies in Hanzō and Danzō\'s trap'), wiki(446, 'Hanz%C5%8D', 'The trap that killed Yahiko.'))],
    },

    /* ---------- The hunted jinchūriki ---------- */
    'yugito-nii': {
      tagline: 'Kumo\'s jinchūriki of the Two-Tails.',
      importance: 'supporting',
      intro: [
        now('A kunoichi of Kumogakure hunted by Akatsuki.'),
        at(313, 'She was the jinchūriki of the Two-Tails, and was captured by Hidan and Kakuzu.', wiki(313, 'Hidan', 'Hidan and Kakuzu corner Yugito.')),
        warPath,
      ],
    },
    roshi: {
      tagline: 'Iwa\'s veteran jinchūriki of the Four-Tails.',
      importance: 'supporting',
      intro: [
        now('A veteran of Iwagakure and the jinchūriki of the Four-Tails, who was captured by Kisame only after a hard fight.'),
        warPath,
        at(572, 'He had carried the Four-Tails since childhood, for more than forty years.', wiki(572, 'R%C5%8Dshi', 'Rōshi and Son Gokū.')),
      ],
    },
    han: {
      tagline: 'The jinchūriki of the Five-Tails.',
      importance: 'supporting',
      intro: [
        now('The jinchūriki of the Five-Tails, who died before the Fourth Shinobi World War after Akatsuki took his tailed beast.'),
        warPath,
      ],
    },
    utakata: {
      tagline: 'Kiri\'s wandering jinchūriki of the Six-Tails.',
      importance: 'supporting',
      intro: [
        now('A former shinobi of Kirigakure and jinchūriki of the Six-Tails, who left his village during the Bloody Mist era and was later captured by Akatsuki.'),
        warPath,
      ],
    },
    fu: {
      tagline: 'Taki\'s jinchūriki of the Seven-Tails.',
      importance: 'supporting',
      intro: [
        now('The jinchūriki of the Seven-Tails from Takigakure, captured by Akatsuki.'),
        warPath,
      ],
    },

    /* ---------- The Sound Four and Kimimaro ---------- */
    jirobo: {
      tagline: 'The strongest body of the Sound Four.',
      importance: 'supporting',
      intro: [
        now('The largest of the Sound Four, Orochimaru\'s elite bodyguards.'),
        at(118, 'With the others, he raised the barrier that sealed the Third Hokage inside his battle with Orochimaru.', title(118, 'The Sound Four\'s barrier.', 'medium')),
        at(177, 'He helped escort Sasuke out of Konoha to Orochimaru.', title(177)),
        at(190, 'Chōji defeated him after taking his clan\'s secret pills.', wiki(190, 'Ch%C5%8Dji_Akimichi', 'Chōji\'s fight with Jirōbō.')),
      ],
      relationships: [
        now(bond('orochimaru', 'leader', 'Master', 'Bodyguard')),
        now(bond('kidomaru', 'teammate', 'Sound Four', 'Sound Four')),
        now(bond('tayuya', 'teammate', 'Sound Four', 'Sound Four')),
        at(190, bond('choji-akimichi', 'enemy', 'Defeated him', 'Defeated by him'), wiki(190, 'Ch%C5%8Dji_Akimichi', 'Chōji\'s fight with Jirōbō.')),
      ],
      milestones: [at(190, death('Defeated by Chōji'), wiki(190, 'Ch%C5%8Dji_Akimichi', 'Chōji\'s fight with Jirōbō.'))],
    },
    kidomaru: {
      tagline: 'The six-armed tactician of the Sound Four.',
      importance: 'supporting',
      intro: [
        now('A six-armed member of the Sound Four.'),
        at(177, 'The sharpest strategist of the group, he fights from a distance with spider-silk webs and arrows.', wiki(177, 'Kid%C5%8Dmaru', 'Kidōmaru\'s intelligence.')),
        at(193, 'Neji defeated him despite being gravely wounded.', title(193, 'The end of Neji and Kidōmaru\'s fight.', 'medium')),
      ],
      relationships: [
        now(bond('orochimaru', 'leader', 'Master', 'Bodyguard')),
        now(bond('tayuya', 'teammate', 'Sound Four', 'Sound Four')),
        at(193, bond('neji', 'enemy', 'Defeated him', 'Defeated by him'), title(193, undefined, 'medium')),
      ],
      milestones: [at(193, death('Defeated by Neji'), title(193, undefined, 'medium'))],
    },
    'sakon-and-ukon': {
      tagline: 'Twin brothers who share one body.',
      importance: 'supporting',
      intro: [
        now('Twin brothers of the Sound Four. Through their kekkei genkai Ukon can merge into Sakon\'s body — or into an enemy\'s, attacking from inside.'),
        at(216, 'Kankurō of the Sand defeated them.', editor(216, 'Kankurō arrives to relieve Kiba (ch. 213–216).')),
      ],
      relationships: [
        now(bond('orochimaru', 'leader', 'Master', 'Bodyguard')),
        now(bond('jirobo', 'teammate', 'Sound Four', 'Sound Four')),
        at(216, bond('kankuro', 'enemy', 'Defeated them', 'Defeated by him'), editor(216, 'Kankurō against Sakon and Ukon.')),
      ],
      milestones: [at(216, death('Defeated by Kankurō'), editor(216, 'Kankurō against Sakon and Ukon.'))],
    },
    tayuya: {
      tagline: 'The flute-playing kunoichi of the Sound Four.',
      importance: 'supporting',
      intro: [
        now('The foul-mouthed kunoichi of the Sound Four.'),
        at(201, 'With her flute she commands summoned demons and casts genjutsu, keeping her own distance from the fight.', wiki(201, 'Tayuya', 'Tayuya against Shikamaru.')),
        at(216, 'She held Shikamaru at bay until Temari arrived and defeated her.', editor(216, 'Temari arrives to help Shikamaru (ch. 213–216).')),
      ],
      relationships: [
        now(bond('orochimaru', 'leader', 'Master', 'Bodyguard')),
        at(216, bond('temari', 'enemy', 'Defeated her', 'Defeated by her'), editor(216, 'Temari against Tayuya.')),
      ],
      milestones: [at(216, death('Defeated by Temari'), editor(216, 'Temari against Tayuya.'))],
    },
    kimimaro: {
      tagline: 'Orochimaru\'s devoted bone-wielding warrior.',
      importance: 'supporting',
      intro: [
        now('Orochimaru\'s most devoted follower, who fights with weapons grown from his own bones.'),
        at(216, 'The last of the Kaguya clan, he had been kept in a cage by his own clan because of his power until Orochimaru took him in.', wiki(216, 'Kimimaro', 'Kimimaro\'s past.')),
        at(217, 'Terminally ill, he died mid-attack against Gaara and Rock Lee.', editor(217, 'The end of the fight with Kimimaro.')),
      ],
      relationships: [
        now(bond('orochimaru', 'leader', 'Master', 'Devoted follower')),
        at(217, bond('gaara', 'enemy', 'Fought him to the end', 'Fought him to the end'), editor(217, 'Gaara against Kimimaro.')),
      ],
      milestones: [at(217, death('Dies of illness mid-battle'), editor(217, 'The end of the fight with Kimimaro.'))],
    },

    /* ---------- Konoha ---------- */
    'rin-nohara': {
      tagline: 'Team Minato\'s gentle medical ninja.',
      importance: 'major',
      intro: [
        now('A kind-hearted medical ninja in Team Minato with Kakashi and Obito, and the peacemaker between them.'),
        at(244, 'She performed the transplant that gave Kakashi Obito\'s Sharingan.', wiki(244, 'Obito_Uchiha', 'Rin performs the transplant.')),
        at(598, 'She died during the war by Kakashi\'s hand, throwing herself in front of his attack.', wiki(597, 'Obito_Uchiha', 'Rin\'s death and Obito.'), wiki(598, 'Rin_Nohara', 'Rin\'s death brought up.')),
        at(630, 'Kirigakure had sealed the Three-Tails inside her, intending it to break loose in Konoha; she chose to die rather than become that weapon.', editor(630, 'The full account of Rin\'s death (ch. 606–630).')),
      ],
      relationships: [
        now(bond('kakashi', 'teammate', 'Team Minato', 'Team Minato')),
        now(bond('minato', 'mentor', 'Team leader', 'Student')),
      ],
      milestones: [at(598, death('Dies by Kakashi\'s hand'), wiki(598, 'Rin_Nohara', 'Rin\'s death brought up.'))],
    },
    'shikaku-nara': {
      tagline: 'Konoha\'s Jōnin Commander and the Nara clan\'s head.',
      importance: 'major',
      intro: [
        now('The head of the Nara clan and Shikamaru\'s father.'),
        at(342, 'A brilliant strategist, he beats even his genius son at shōgi without Shikamaru noticing the game is lost.', wiki(342, 'Shikaku_Nara', 'Shikaku and Shikamaru at shōgi.')),
        at(612, 'As Jōnin Commander he directed the Allied Shinobi Forces\' strategy from headquarters during the war.', wiki(612, 'Shikaku_Nara', 'Shikaku\'s strategy against the Ten-Tails.')),
        at(616, 'He died alongside Inoichi when the Ten-Tails struck headquarters, relaying a final plan to the troops.', wiki(616, 'Shikaku_Nara', 'Shikaku\'s legacy.')),
      ],
      relationships: [
        now(bond('shikamaru-nara', 'child', 'Son', 'Father')),
        at(612, bond('inoichi-yamanaka', 'ally', 'Comrade at headquarters', 'Comrade at headquarters'), wiki(612, 'Shikaku_Nara', 'Headquarters.')),
      ],
      milestones: [at(616, death('Killed when the Ten-Tails strikes headquarters'), wiki(616, 'Shikaku_Nara', 'Shikaku\'s legacy.'))],
    },

    /* ---------- Zetsu and the Ōtsutsuki ---------- */
    'black-zetsu': {
      tagline: 'The dark half of Zetsu.',
      importance: 'major',
      intro: [
        now('The darker half of Zetsu, the plant-like Akatsuki member who spies and scouts for the organisation.'),
        at(606, 'Madara believed he had created Black Zetsu as an embodiment of his own will.', wiki(606, 'Black_Zetsu', 'Madara and Black Zetsu.')),
        at(679, 'In truth it was the will of Kaguya Ōtsutsuki, which had spent centuries steering history — Madara included — towards her return.', title(679, 'Black Zetsu turns on Madara and Kaguya returns.', 'medium')),
      ],
      relationships: [at(681, bond('kaguya-otsutsuki', 'parent', 'Mother', 'Son'), title(681, undefined, 'medium'))],
    },
    'kaguya-otsutsuki': {
      tagline: 'The progenitor of chakra.',
      importance: 'major',
      intro: [
        now('A princess who ate the fruit of the God Tree and became the first being with chakra, ruling the world with its power.'),
        now('Sealed long ago by her sons Hagoromo and Hamura, she returned through Black Zetsu\'s centuries of scheming.'),
        at(691, 'Naruto and Sasuke sealed her away again.', editor(691, 'Kaguya sealed by Naruto and Sasuke (ch. 688–689).')),
      ],
    },
    'hagoromo-otsutsuki': {
      tagline: 'The Sage of Six Paths.',
      importance: 'major',
      intro: [
        now('The Sage of Six Paths: the founder of ninshū, the creed from which ninjutsu grew, and the first jinchūriki of the Ten-Tails.'),
        now('He divided the Ten-Tails\' chakra into the nine tailed beasts and sealed its husk in the moon. With his brother Hamura he had sealed away their mother, Kaguya.'),
        now('He named his younger son Asura his successor over the gifted elder son, Indra, beginning a rivalry reborn generation after generation — in Hashirama and Madara, and in Naruto and Sasuke.'),
        at(673, 'He gave Naruto and Sasuke a share of his power to stop Madara.', editor(673, 'The Sage\'s gift to Naruto and Sasuke (ch. 671–673).')),
      ],
      relationships: [
        now(bond('indra-otsutsuki', 'child', 'Elder son', 'Father')),
        now(bond('asura-otsutsuki', 'child', 'Younger son', 'Father')),
        now(bond('hamura-otsutsuki', 'sibling', 'Younger brother', 'Older brother')),
        at(679, bond('kaguya-otsutsuki', 'parent', 'Mother', 'Son'), title(679, undefined, 'medium')),
      ],
    },
    'indra-otsutsuki': {
      tagline: 'The Sage\'s elder son, ancestor of the Uchiha.',
      importance: 'major',
      intro: [
        now('The elder son of the Sage of Six Paths, a prodigy who believed power was the path to peace and the first to wield Susanoo.'),
        now('Passed over in favour of his brother Asura, he turned against him; the feud passed to their descendants, the Uchiha and the Senju.'),
        now('His chakra was reborn in Madara and, later, in Sasuke.'),
      ],
      relationships: [now(bond('asura-otsutsuki', 'sibling', 'Younger brother and rival', 'Older brother and rival'))],
    },
    'asura-otsutsuki': {
      tagline: 'The Sage\'s younger son, ancestor of the Senju.',
      importance: 'major',
      intro: [
        now('The younger son of the Sage of Six Paths. Without his brother\'s gifts, he grew strong through hard work and the bonds he formed with others.'),
        now('Chosen as his father\'s successor, he became the ancestor of the Senju. His chakra was reborn in Hashirama and, later, in Naruto.'),
      ],
    },
  },

  jutsu: {},
  archive: {},
};
