import type { Enrichment } from '../enrich.ts';

import { at, epilogue, now, read, sequel, wiki } from './enrichmentKit.ts';

/**
 * Batch 47 — biography audit (Dec 2026), "Needs improvement" group: Kumogakure — the
 * Third Raikage and his nephew Blue B, the Fourth Raikage's guards Darui and C, Dodai,
 * Team Samui, Motoi, and the reanimated Gold and Silver Brothers. Each intro replaces the
 * earlier one and keeps every earlier fact at the same or a later gate.
 */
export const batch47: Enrichment = {
  characters: {
    'a-third-raikage': {
      intro: [
        now('A former Raikage of Kumogakure, remembered as one of its strongest leaders. Proud and protective, he made it his own duty to subdue the Eight-Tails whenever its host lost control.'),
        at(553, 'The Third Raikage, predecessor of the Fourth, brought back by Kabuto. His body was the toughest shield in the shinobi world and his four-finger thrust its sharpest spear. In life he once fought an army of ten thousand ninja alone so that his comrades could escape, and died in that battle.', read(553, 'The Third Raikage.'), wiki(553, 'A_(Third_Raikage)', 'Ten thousand enemies.')),
        at(554, 'His only scar came from fighting the Eight-Tails alone: when both collapsed, he fell on his own hand. Kabuto erased his personality, and his strongest technique cut down the shinobi who ignored Dodai\'s warnings.', read(554, 'Brace for it.'), read(555, 'The Eight-Tails\' advice.')),
        at(555, 'Naruto broke through by turning the Raikage\'s own spear against his shield.', read(555, 'His own technique.')),
        at(543, 'His son, the Fourth Raikage, still remembers his death, when he forbade Killer B to leave the village.', read(543, 'Brother against brother.')),
        at(558, 'He was sealed soon after.', read(558, 'The Mizukage sealed.')),
      ],
    },
    'blue-b': {
      intro: [
        now('A jinchūriki of the Eight-Tails in Kumogakure before Killer B.'),
        at(542, 'He was the cousin of the Fourth Raikage, A, and went on missions with A and B. He had never fully controlled the Eight-Tails, and wondered with A whether B could. When A protested that Blue had talent, virtue and lineage, he answered that none of it mattered: a jinchūriki may seem to have everything, he said, but what one truly needs is something to fill the hole in his heart and give him strength.', read(542, 'The brothers.'), read(542, 'A hole in the heart.')),
        at(542, 'After his funeral the beast was sealed into B.', read(542, 'A fist bump.')),
      ],
    },
    darui: {
      intro: [
        now('A tall, sleepy-eyed jōnin of Kumogakure who finds most things a drag.'),
        at(461, 'A laid-back jōnin and bodyguard to the Fourth Raikage, wielding a cleaver and a rare black lightning. He fought Taka at the Kage Summit, pinning Suigetsu to a wall with his charged blade, and apologised on the Raikage\'s behalf for every wall and table he broke.', read(461, 'Kumogakure vs Taka.'), wiki(461, 'Darui', 'Darui at the Summit.')),
        at(464, 'With the Sand siblings he bombarded Sasuke when the Raikage was wounded.', read(464, 'Susanoo grows.')),
        at(529, 'In the war he led the First Division. When the reanimated Gold and Silver Brothers sealed Samui and Atsui in their gourd and cursed the word he had said most, he called himself the Raikage\'s right arm, not his tool — then turned the treasures against them, sealing Ginkaku in the gourd and, with Shikamaru, Ino and Chōji, Kinkaku in the fifth treasure.', read(527, 'A cursed word.'), read(528, 'Not a tool.'), read(528, 'Changing the word.'), read(529, 'Golden bonds.')),
        at(699, 'When the war ended he freed Samui and Atsui from the gourd.', read(699, 'Everyone wakes.')),
        at(700, 'Fifteen years later he is the Fifth Raikage.', epilogue, sequel('Darui as Fifth Raikage.')),
      ],
    },
    c: {
      intro: [
        now('A sensor-type shinobi of Kumogakure who escorts the Fourth Raikage with Darui. He can also heal, and knows a great deal about other villages\' techniques.'),
        at(461, 'At the Kage Summit he tracked Sasuke down by his chakra and blinded Taka with a flash of lightning so the Raikage and Darui could strike, until Sasuke\'s genjutsu knocked him out.', read(461, 'Kumogakure vs Taka.'), wiki(461, 'C', 'Lightning Illusion.')),
        at(464, 'Revived by Darui, he stopped the bleeding when the Raikage cut off his own arm to escape Amaterasu.', wiki(464, 'C', 'C heals the Raikage.')),
        at(515, 'In the war he joined the Sensor Division, nervous in his first war until Ao told him how much their work mattered.', wiki(515, 'C', 'C and Ao.')),
      ],
    },
    dodai: {
      intro: [
        now('A heavy-set, veteran jōnin of Kumogakure. Long ago he helped the Third Raikage look for a partner for his son.'),
        at(553, 'In the war he knew the Third Raikage\'s fighting style, and explained his abilities and past to the soldiers facing him.', read(553, 'The Third Raikage.')),
        at(554, 'He raised and reinforced the earth walls that held off the Raikage\'s strongest attack, and warned the others not to attack him — some ignored it and died.', read(554, 'Brace for it.')),
        at(555, 'He made a rubber ball as a decoy to buy Naruto time.', read(555, 'The Eight-Tails\' advice.')),
        at(563, 'Later, leading a guard platoon at the Kage\'s battle, he chased the reanimated Mū.', read(563, 'Holding the line.')),
      ],
    },
    samui: {
      intro: [
        now('A calm, blunt kunoichi of Kumogakure who leads Team Samui, with Karui and Omoi. Mature and sparing with words, she is trusted completely by the Raikage.'),
        at(453, 'The Raikage sent her team to Konoha for information on Sasuke after Killer B\'s capture.', read(417, 'A summit called.'), read(419, 'Team Samui departs.'), read(451, 'Kill on sight.')),
        at(456, 'In Konoha her questions about Sasuke brought Sakura to tears, and Naruto offered to answer instead. Yamato marked her team as they left, so that Naruto could follow them to the Raikage.', read(453, 'Sakura in tears.'), read(456, 'Following Team Samui.')),
        at(527, 'In the war she and her brother Atsui were sucked into the Gold and Silver Brothers\' gourd.', read(527, 'Sealed in the gourd.')),
        at(699, 'They were freed when the Infinite Tsukuyomi ended.', read(699, 'Everyone wakes.')),
      ],
    },
    omoi: {
      intro: [
        now('A young shinobi of Kumogakure who carries a sword and a lollipop.'),
        at(419, 'A genin of Kumogakure on Team Samui with Karui, who thinks through the worst outcome of everything — and teases Karui, at a painful cost.', read(419, 'Team Samui departs.')),
        at(454, 'He came to Konoha seeking information on Sasuke after Killer B\'s capture, and with Karui questioned Naruto, who would not give up his friend.', read(452, 'Questions from Kumogakure.'), read(454, 'Nothing against Sasuke.')),
        at(518, 'In the war he fought in the Surprise Attack Division. Fretting as ever, he still raised his sword against the reanimated dead, vowing that the enemy would not make friends and family fight each other; he cut free the ninja Sasori controlled, and with Kankurō captured Sasori and Deidara.', read(517, 'Omoi\'s worries.'), read(517, 'Sai\'s brother.'), read(518, 'Puppets cut loose.'), read(518, 'Sasori and Deidara caught.')),
      ],
    },
    karui: {
      intro: [
        now('A fiery, red-haired kunoichi of Kumogakure on Team Samui. Hot-tempered and outspoken, she bickers endlessly with Omoi but fights in perfect step with him.'),
        at(452, 'Working in step with Omoi without a word, she cornered Naruto and Sakura in Konoha to demand what they knew about Sasuke.', read(452, 'Questions from Kumogakure.')),
        at(454, 'In Konoha she beat Naruto badly when he would not give up what he knew about Sasuke; he took the blows without fighting back, until Sai stopped her.', read(454, 'Nothing against Sasuke.'), read(454, 'Taking the blows.')),
        at(700, 'Fifteen years later she has married Chōji and moved to Konoha, where she waits with Ino, Sai and Chōji to train the next Ino–Shika–Chō.', epilogue, read(700, 'Fifteen years later.')),
      ],
    },
    motoi: {
      intro: [
        now('A Kumogakure shinobi and an old friend of Killer B, sent with Naruto to the island where he trained.'),
        at(492, 'There he directed Naruto to the Falls of Truth to face his inner self.', read(492, 'Motoi\'s advice.')),
        at(494, 'His father died when an earlier Eight-Tails jinchūriki lost control. Hating the beast, he once tried to kill B, and could not go through with it. Ashamed, he feared for years that B knew and hated him. B never knew; when he found out, he did not care — after saving Motoi\'s life.', read(493, 'Motoi\'s guilt.'), read(494, 'A friend\'s betrayal.'), read(494, 'B never knew.')),
        at(508, 'When Guy recovered Kisame\'s scroll of intelligence, it was opened at Motoi\'s suggestion — and turned out to be a trap.', read(508, 'A trap.')),
        at(512, 'He warned the Kage when Kisame slipped away with their intelligence.', read(512, 'The leak.')),
      ],
    },
    kinkaku: {
      intro: [
        now('A notorious shinobi of Kumogakure\'s past, one of the Gold and Silver Brothers.'),
        at(526, 'Reanimated by Kabuto in the war, he and his brother faced Darui\'s First Division.', read(526, 'The Gold and Silver Brothers.')),
        at(527, 'Swallowed by the Nine-Tails long ago, the brothers survived inside it by eating its flesh, and came out with its chakra. They wield the treasured tools of the Sage of the Six Paths. The Raikage and Tsunade both knew their history.', read(527, 'The brothers\' past.')),
        at(529, 'Reanimated in the war, he went on a rampage in his giant Version 2 form after his brother was sealed, and was sealed in turn — by Darui, with help from Shikamaru, Ino and Chōji, inside the fifth treasure.', read(528, 'Ginkaku sealed.'), read(529, 'Kinkaku rampages.'), read(529, 'Golden bonds.')),
      ],
    },
    ginkaku: {
      intro: [
        now('A notorious shinobi of Kumogakure\'s past, one of the Gold and Silver Brothers.'),
        at(527, 'Reanimated in the war, he faced Darui\'s division. Their red gourd sucks in anyone who answers its holder the wrong way; Samui and Atsui fell into it. Their sword cuts away the word a victim says most, and saying it seals them.', read(526, 'The Gold and Silver Brothers.'), read(527, 'Sealed in the gourd.'), read(527, 'A cursed word.')),
        at(528, 'He mocked Darui as nothing but the Raikage\'s tool. Darui turned the gourd\'s own trick against him and sealed him, while he called out to his brother.', read(528, 'Not a tool.'), read(528, 'Ginkaku sealed.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
