import type { Enrichment } from '../enrich.ts';

import { anime, animeOnly, arc, at, epilogue, now, read, sequel, wiki } from './enrichmentKit.ts';

/**
 * Batch 34 — biography audit (Dec 2026), "Needs improvement" group: summons and
 * supporting figures (Aoda, the toads, Ibuse, the island turtle), war extras and
 * the first host of the One-Tail. Biwako's killer is named only as the masked
 * man; Inabi's death scene in the novel Book of Dark Night is left out.
 */
export const batch34: Enrichment = {
  characters: {
    aoda: {
      intro: [
        at(633, 'Aoda is a giant snake of Ryūchi Cave who has pledged himself to Sasuke Uchiha — in stark contrast to Manda, mild-tempered and well-mannered, addressing Sasuke with respect and following his every order, loyal ever since Sasuke once saved his life. Fast and nimble, with strength said to rival Manda\'s, he was summoned in the war as Naruto and Sakura called a toad and a slug — the three Sannin\'s summons, once again side by side — and carried Sasuke straight through the Ten-Tails\' army of clones, evading every attack.', read(633, 'Three summons.'), read(634, 'Three tasks.')),
        at(700, 'In the sequel series his loyalty extends to Sasuke\'s family: he protects Sasuke\'s daughter Sarada and takes orders from her, while insisting he has no interest in eating humans.', epilogue, sequel('Aoda and Sarada.')),
      ],
    },
    atsui: {
      intro: [
        now('Atsui is a hot-headed, spirited young shinobi of Kumogakure and the younger brother of the cool-headed Samui — fond of saying "hot", and the author, by his own admission, of a great many "hot-shot" catchphrases. A swordsman like many Kumo ninja, he can channel fire-natured chakra into his long katana to incinerate whole crowds of enemies, and he prefers to charge his foes head-on, sometimes leaving himself without support.', wiki(527, 'Atsui', 'Atsui\'s personality and sword.')),
        at(527, 'In the war he and Samui served in Darui\'s First Division; after burning through a mass of White Zetsu clones he charged the reanimated Gold and Silver Brothers, and both siblings were sucked into the brothers\' gourd.', read(527, 'Sealed in the gourd.')),
        at(699, 'They were freed when the Infinite Tsukuyomi ended.', read(699, 'Everyone wakes.')),
      ],
    },
    'biwako-sarutobi': {
      intro: [
        now('Biwako Sarutobi was a medical ninja of Konoha and the wife of the Third Hokage, Hiruzen Sarutobi — as wise as her husband, strict, and given to sage advice.'),
        at(501, 'Because Kushina Uzumaki was the Nine-Tails\' host, Hiruzen arranged for her to give birth in a secret, guarded location where Minato could hold the seal, with Biwako and her disciple Taji as midwives. On the way Biwako was pleased to hear that Mikoto Uchiha had named her baby after Hiruzen\'s father, but hurried Kushina on, reminding her the birth was top-secret; in the delivery room she calmed a frantic Minato, remarking that women are far stronger than men. She acted as midwife at Naruto\'s birth, guarding Kushina\'s seal, and was killed when the masked man broke in.', read(500, 'The masked man.'), wiki(500, 'Biwako_Sarutobi', 'Biwako at the delivery.')),
      ],
    },
    bunpuku: {
      intro: [
        now('Bunpuku was a kind and wise old priest of Sunagakure and the first host of the One-Tail, Shukaku, sealed into him at birth. Feared and despised, he was kept jailed under constant guard, and the villagers came to think of him as Shukaku itself, forgetting his real name. Yet he regarded Shukaku as a friend and bore it no ill will; when the tanuki told him he reminded it of the Sage of the Six Paths, he wept and thanked it for the kindest words he had ever heard, and promised it that one day someone would come to save and guide it. Shukaku still remembered him.', wiki(660, 'Bunpuku', 'Shukaku remembers Bunpuku.')),
        at(661, 'The beast was eventually extracted from him, and he died of it; over the years Sunagakure came to believe Shukaku was the old priest\'s living incarnation.', wiki(261, 'Bunpuku', 'The extraction.')),
      ],
    },
    chiriku: {
      intro: [
        now('Chiriku is the head monk of the Fire Temple, an elite monastery of monks with special abilities — a calm, unflappable and sincere man, a master of the temple\'s secret teachings and taijutsu, and a shinobi with a price on his head.'),
        at(314, 'Hidan and Kakuzu destroyed the temple, killed him and carried off his body for the bounty.', read(314, 'The Fire Temple.')),
        at(320, 'Asuma, who had known him, went to the ruined temple to pay his respects. The two had served together in the Twelve Guardian Ninja, the Fire Daimyō\'s bodyguards, during which an underground organisation put a thirty-million-ryō bounty on Chiriku\'s head; when six of the guardians attempted a coup, the two were among the few survivors.', read(320, 'At the Fire Temple.'), wiki(320, 'Chiriku', 'The Twelve Guardian Ninja.')),
        animeOnly('In the anime he was once a pupil of the monk Chūkaku, and surpassed his teacher.', anime('shippuden', 0, 'Chiriku', 'Chiriku and Chūkaku.')),
      ],
    },
    chukichi: {
      intro: [
        now('Chūkichi was a famed shinobi of Kirigakure, recognised in life as easily his village\'s finest sensor, able to detect the faintest chakra and the smallest detail — a man of strong honour and duty, cautious yet hasty and impatient. Reanimated by Kabuto for the Fourth Shinobi World War and assigned as the sensor of Akatsuki\'s Surprise Attack and Diversion Platoon, he refused to fight when he realised his masters were Akatsuki; Kabuto erased his personality, and from then on he spoke only in broken phrases.', wiki(516, 'Chūkichi', 'Chūkichi\'s personality erased.')),
        animeOnly('In the anime he can blanket an area in frost to hide himself, using Silent Killing to slip up on his targets.', anime('shippuden', 280, 'Chūkichi', 'Chūkichi\'s frost.')),
      ],
    },
    'ensui-nara': {
      intro: [
        now('Ensui Nara is a jōnin of Konoha\'s Nara clan, skilled in his clan\'s secret techniques — including the Shadow Imitation Shadow Bind, which links his shadow to someone else\'s to extend its reach, and the Shadow Sewing Technique. In the Fourth Shinobi World War, in the Third Division, he joined Kakashi\'s plan against the reanimated Zabuza: while Santa Yamanaka steered Kakashi\'s body, Ensui merged his shadow with Kakashi\'s so as to bind whatever it touched. Haku intercepted the blow, so Ensui held Haku instead, then caught Zabuza too once Kakashi\'s shadow reached him.', wiki(523, 'Ensui_Nara', 'The plan against Zabuza.')),
        animeOnly('In the anime he also helps Kakashi restrain the reanimated Jinin Akebino on the war\'s second day.', anime('shippuden', 0, 'Ensui_Nara', 'Ensui and Jinin.')),
      ],
    },
    gamaken: {
      intro: [
        now('Gamaken — "Ken" for short — is a giant toad warrior of Mount Myōboku who carries a forked staff and a sake-cup shield. Modest and nervous, he constantly apologises for his clumsiness, yet he is a formidable fighter who always does his best.'),
        at(375, 'He held off Pain\'s summoned beasts for Jiraiya while Jiraiya prepared Sage Mode.', read(375, 'Buying time.')),
        at(453, 'Summoned with Gamabunta and Gamahiro to defend Konoha from Pain, he dealt a heavy blow to Pain\'s giant rhinoceros before Pain\'s technique flung the toads from the village.', arc(453, 'Pain\'s Assault')),
      ],
    },
    'gen-yumaru': {
      intro: [
        at(199, 'Gen\'yūmaru was a firm, self-assured member of a clan Orochimaru held prisoner. When Orochimaru\'s body failed, Kabuto set the prisoners to fight to the death, promising the survivor a wish; Gen\'yūmaru won, tearing an opponent\'s head off bare-handed. Faced with Orochimaru — who seemed a giant snake about to devour him — and learning he was to be the next vessel, he used his wish to have his clansmen set free, then let Orochimaru take him over.', read(199, 'Gen\'yūmaru.')),
        at(367, 'Even after Orochimaru possessed it, his body kept rejecting him. Three years later, greatly weakened, Orochimaru tried to take Sasuke\'s body instead and was forced out of Gen\'yūmaru\'s.', arc(367, 'Itachi Pursuit Mission')),
      ],
    },
    genbu: {
      intro: [
        now('Genbu is a gigantic, ancient turtle of the Land of Lightning, so vast that it is mistaken for an island and carries forests, beasts and buildings on its back — humble despite its size, and in Kumogakure\'s care since the village was founded. It serves Kumo as a training ground, the equivalent of Konoha\'s Forest of Death; the Raikage and Killer B trained there as boys, B tamed all its animals and keeps a holiday home there, and when the war began the Alliance hid Naruto and B on its back, telling Naruto he was there to study the island\'s ecology.'),
        at(513, 'Kabuto\'s giant snake Manda II found it, killed the giant squid guarding it, and seized it by the tail.', wiki(513, 'Manda_II', 'Manda II seizes the turtle.')),
      ],
    },
    gennai: {
      intro: [
        now('Gennai is a genin of Konoha on Komugi\'s team in the Chūnin Exams — overconfident like his teammates, yet already doubtful he could become a chūnin. When Komugi quit the written test, afraid of Ibiki\'s threat that those who failed would never be allowed to retake it, the whole team was disqualified, and Gennai\'s doubts grew.'),
        animeOnly('In the anime he and his team enter the joint Konoha–Suna Chūnin Exams about two years later; he shows some Fire Release and taijutsu, and is one of the thirty who reached Sunagakure from Konoha in three days.', anime('naruto', 0, 'Gennai', 'The joint Chūnin Exams.')),
      ],
    },
    gerotora: {
      intro: [
        now('Gerotora is a scroll toad of Mount Myōboku — a rare kind that lives in its contractor\'s belly and guards the secret written on its scroll-belly until the contractor dies. A sceptical toad of great endurance, he carries a scroll on his back.'),
        at(370, 'Jiraiya kept him inside his own body: Gerotora holds the key to the seal on the Nine-Tails. Before facing Pain, Jiraiya told him to pass to Naruto if he did not come back.', read(370, 'The key.')),
        at(489, 'He did, after Jiraiya\'s death.', read(489, 'The key to the seal.')),
        at(504, 'It was Minato who had summoned him on the night of the Nine-Tails\' attack, inscribed the key on his belly for safekeeping, and left it in Jiraiya\'s care.', read(504, 'Minato\'s reasoning.')),
        animeOnly('In the anime, when Jiraiya had him release more of the fox\'s chakra during Naruto\'s training, the Nine-Tails seized the chance to force Naruto into a four-tailed form — just as Gerotora had warned.', anime('naruto', 0, 'Gerotora', 'The key in Naruto\'s training.')),
      ],
    },
    'giant-clam': {
      intro: [
        now('A giant clam that appears on the battlefield of the Fourth Shinobi World War.'),
        at(552, 'It is the personal summon of the Second Mizukage, Gengetsu Hōzuki — a sturdy, long-lived creature without much personality of its own, loyal to its summoner whatever he asks, even against Kirigakure\'s shinobi. Opening its shell, it breathes a mist from its siphons that lets the Mizukage cast a mirage, so that enemies cannot tell where either of them really is. Summoned against the Allied Forces\' Fourth Division in the war, it left their attacks striking only illusions.', wiki(552, 'Giant_Clam', 'The clam\'s mirage.')),
        at(559, 'The real clam was found at last by Gaara\'s sand, and Ōnoki took it out of the fight.', arc(559, 'War: Confrontation')),
      ],
    },
    'giant-multi-headed-dog': {
      intro: [
        now('The Giant Multi-Headed Dog is a winged, many-headed beast summoned by Pain\'s Animal Path, pierced with chakra receivers and bearing the Rinnegan. Altered with the Amplification Summoning Technique, it splits into separate dogs whenever it is struck, each with the Rinnegan, growing a new head each time. It was first summoned against Jiraiya, and Gamaken held it off.'),
        at(453, 'It was summoned again in Pain\'s assault on Konoha.', arc(453, 'Pain\'s Assault')),
        at(549, 'According to Nagato the only way to beat it is to defeat its summoner: in the war even Amaterasu could not make it vanish until Nagato himself was struck down.', wiki(549, 'Giant_Multi-Headed_Dog', 'The dog and Amaterasu.')),
      ],
    },
    ibuse: {
      intro: [
        now('Ibuse is the venomous salamander of Hanzō of Amegakure, big enough for Hanzō to stand on his head. Fighting alongside him, Hanzō overpowered all three Sannin at once.', wiki(369, 'Ibuse', 'Hanzō and the Sannin.')),
        at(530, 'In the war its poison paralysed the Surprise Attack Division. The poison mist numbs the whole body moments after it is breathed in and can kill without the right antidote, and must be brewed inside Ibuse for five minutes before it can be breathed out again.', read(530, 'Mifune and Hanzō.')),
        at(531, 'Ibuse can also travel hidden underground and surface beneath Hanzō\'s enemies to swallow them, holding them in his mouth until the poison takes effect. With Hanzō he had fought Chiyo many times.', wiki(531, 'Ibuse', 'Ibuse\'s ambush.')),
      ],
    },
    'inabi-uchiha': {
      intro: [
        now('Inabi Uchiha was an officer of the Konoha Military Police Force.'),
        at(222, 'Confident and blunt, he came with Yashiro and Tekka to question Itachi about Shisui\'s death. Presenting Shisui\'s supposed suicide note, Inabi remarked that anyone with the Sharingan could easily forge one; as they left, the three made snide hints about Itachi\'s part in it, and Itachi attacked them. Inabi, calling Itachi an insolent child, demanded that the arriving Fugaku have him arrested, and the men left only after Itachi apologised and Fugaku excused him as overworked.', read(222, 'Itachi lashes out.')),
        at(224, 'He was killed with the rest of the clan in the Uchiha massacre.', read(224, 'That night.')),
      ],
    },
  },
  jutsu: {},
  archive: {},
};
