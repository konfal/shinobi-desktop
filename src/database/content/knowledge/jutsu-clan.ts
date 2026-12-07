import type { Enrichment } from '../../enrich.ts';
import { at, epilogue, now, read, sequel } from '../enrichmentKit.ts';

import { S, fact } from './kit.ts';

/**
 * Clan techniques and fighting styles: the arts of the Hyūga, Nara,
 * Yamanaka, Akimichi, Aburame and Inuzuka; taijutsu; and the personal
 * tricks of individual ninja (puppets, snakes, Naruto's own inventions).
 */
const j = (id: string) => ({ kind: 'jutsu' as const, id });
const c = (id: string) => ({ kind: 'clan' as const, id });

export const jutsuClan: Pick<Enrichment, 'jutsu' | 'archive'> = {
  archive: {},
  jutsu: {
    /* Hyūga ----------------------------------------------------------- */
    'gentle-fist': {
      aliases: [now('Jūken')],
      facts: [
        fact('Clan', 'Hyūga'),
        fact('Requirements', 'Byakugan, to see the chakra points'),
        at(101, { label: 'Famous techniques', value: 'Eight Trigrams Sixty-Four Palms; Palm Rotation' }, read(101, 'Sixty-Four Palms.'), read(104, 'Rotation.')),
      ],
      sections: [
        S('how',
          now('Where other fighters hit the body, the Gentle Fist hits the chakra network inside it. With the Byakugan the user sees the network\'s 361 points and strikes them with fingertips charged with chakra, damaging organs and shutting off the flow of chakra.'),
          at(79, 'Neji showed what this means in a fight: none of Hinata\'s strikes landed with any force, because he had been closing her chakra points from the start.', read(79, 'Chakra points sealed.')),
        ),
        S('variants',
          at(101, 'The Eight Trigrams Sixty-Four Palms closes sixty-four points in a rapid series of strikes, leaving the target unable to mould chakra. The Rotation — taught only to the main house, yet worked out alone by the branch member Neji — releases chakra from every point while spinning, forming a defensive dome.', read(101, 'Sixty-Four Palms.')),
        ),
      ],
      related: [now(j('byakugan')), now(c('hyuga'))],
    },

    /* Nara ------------------------------------------------------------ */
    'shadow-imitation-technique': {
      aliases: [now('Shadow Possession Technique')],
      facts: [
        fact('Clan', 'Nara'),
        at(107, { label: 'Limit', value: 'The shadow stretches only as far as the user\'s chakra and the available shadow allow' }, read(107, 'Temari reads the shadow.')),
      ],
      sections: [
        S('how',
          now('The user stretches their shadow across the ground and joins it to the target\'s. Once connected, the target is frozen in place and copies every movement the user makes.'),
          at(74, 'Shikamaru uses it with cunning rather than force: he caught Kin by running his shadow along the shadows of her own threads, then made her knock herself out against a wall by copying him.', read(74, 'Shadows along the strings.'), read(74, 'Head against the wall.')),
        ),
        S('limits',
          at(108, 'The shadow can only grow as large as the shadows around it allow, and holding a target drains chakra quickly. Against Temari, Shikamaru used a hole Naruto had dug to extend his reach — and then surrendered, out of chakra.', read(107, 'Temari reads the shadow.'), read(108, 'Naruto\'s tunnel.')),
        ),
      ],
      related: [now(c('nara')), at(137, j('formation-ino-shika-cho'), read(137, 'The formation.'))],
    },

    /* Yamanaka -------------------------------------------------------- */
    'mind-body-switch-technique': {
      aliases: [now('Mind Transfer Technique')],
      facts: [
        fact('Clan', 'Yamanaka'),
        now({ label: 'Weakness', value: 'Travels slowly in a straight line; the user\'s own body is left helpless' }),
      ],
      sections: [
        S('how',
          now('The user sends their mind into the target and takes control of their body, while their own body lies empty. If the target is hurt, the user feels it too.'),
          at(73, 'Ino trapped Sakura with a rope of chakra-charged hair to make the slow technique land, then tried to force her to forfeit — until Sakura\'s inner self threw Ino out of her mind.', read(72, 'A rope of hair.'), read(73, 'Inner Sakura.')),
        ),
      ],
      related: [now(c('yamanaka')), at(137, j('formation-ino-shika-cho'), read(137, 'The formation.'))],
    },
    'mind-body-transmission-technique': {
      facts: [fact('Clan', 'Yamanaka')],
      sections: [S('how', now('Links the minds of many people, so they can hear each other\'s thoughts across great distances. In the war it carried orders between the Allied headquarters and every division.'))],
      related: [now(c('yamanaka')), now(j('psycho-mind-transmission'))],
    },
    'psycho-mind-transmission': {
      facts: [fact('Clan', 'Yamanaka')],
      sections: [S('how', now('Passes thoughts directly into another person\'s mind, or draws out what they know. The Yamanaka use it in interrogation and to relay messages silently.'))],
      related: [now(c('yamanaka')), now(j('mind-body-switch-technique'))],
    },

    /* Akimichi -------------------------------------------------------- */
    'calorie-control': {
      facts: [fact('Clan', 'Akimichi'), at(188, { label: 'Extreme form', value: 'The Three Coloured Pills' }, read(188, 'The green pill.'))],
      sections: [
        S('how',
          now('The Akimichi turn stored calories into chakra — the reason they eat so much, and the fuel for their size-changing techniques.'),
          at(190, 'The clan\'s secret pills push this to the limit. Chōji took all three against Jirōbō; the last burns away the body\'s fat entirely for overwhelming power, and nearly killed him.', read(188, 'The green pill.'), read(190, 'The last pill.'), read(235, 'Tsunade saves Chōji.')),
          at(534, 'In the war, Chōji found that power without the pills, spreading chakra butterfly wings.', read(533, 'Butterfly wings.')),
        ),
      ],
      related: [now(c('akimichi')), now(j('multi-size-technique'))],
    },
    'multi-size-technique': {
      facts: [fact('Clan', 'Akimichi'), now({ label: 'Signature attack', value: 'Human Boulder' })],
      sections: [
        S('how',
          now('The user converts calories into chakra to swell their body to giant size. Chōji\'s favourite use is the Human Boulder: he expands, pulls in his limbs and rolls over the enemy like a giant ball.'),
        ),
      ],
      related: [now(j('partial-multi-size-technique')), now(j('calorie-control')), now(c('akimichi'))],
    },
    'partial-multi-size-technique': {
      facts: [fact('Clan', 'Akimichi')],
      sections: [S('how', now('Enlarges a single part of the body — an arm, a hand — to giant size, for a crushing blow or to catch a falling ally.'))],
      related: [now(j('multi-size-technique'))],
    },
    'formation-ino-shika-cho': {
      facts: [fact('Clans', 'Yamanaka, Nara, Akimichi')],
      sections: [
        S('how',
          now('A combined attack built over generations by three clans: the Nara\'s shadow binds the enemy, the Yamanaka take their mind, and the Akimichi deliver the crushing blow.'),
          at(534, 'In the war, Ino, Shikamaru and Chōji used it to defeat their own reanimated teacher, Asuma.', read(534, 'The final formation.')),
          at(700, 'Their children carry it into the next generation.', epilogue, sequel('The new trio.')),
        ),
      ],
      related: [now(j('shadow-imitation-technique')), now(j('mind-body-switch-technique')), now(j('multi-size-technique'))],
    },

    /* Aburame and Inuzuka --------------------------------------------- */
    'parasitic-destruction-insect-technique': {
      facts: [fact('Clan', 'Aburame'), fact('Insects', 'Kikaichū, which feed on chakra')],
      sections: [
        S('how',
          now('Aburame children are offered as nests to insects that live inside their bodies. In return for the user\'s chakra, the insects fight for them: they swarm a target, eat its chakra, follow scents and carry messages.'),
          at(69, 'Shino beat Zaku by having his insects plug the air tubes in Zaku\'s arms, so his own blast tore them apart.', read(69, 'Shino\'s insects.')),
          at(126, 'Against Kankurō, Shino let the puppet keep the puppeteer busy while his insects found where Kankurō was really hiding.', read(126, 'Insects find their mark.')),
        ),
      ],
      related: [now(c('aburame'))],
    },
    'four-legs-technique': {
      facts: [fact('Clan', 'Inuzuka')],
      sections: [S('how',
        now('The user drops onto all fours and sharpens their body and senses like a beast\'s, greatly increasing speed and ferocity.'),
        at(76, 'Kiba used it in the Chūnin Exam preliminaries, with Akamaru transformed into a copy of him.', read(76, 'Akamaru breaks free.')),
      )],
      related: [now(c('inuzuka')), now(j('fang-passing-fang'))],
    },
    'fang-passing-fang': {
      aliases: [now('Fang Over Fang')],
      facts: [fact('Clan', 'Inuzuka'), fact('Partner', 'Akamaru')],
      sections: [S('how',
        now('Kiba and Akamaru spin at high speed and drill into the enemy like two living tornadoes, from two directions at once.'),
        at(77, 'Naruto beat it in their match by making Kiba lose track of which "Kiba" was which, then countering with his clones.', read(77, 'The Naruto Uzumaki Combo.')),
      )],
      related: [now(j('four-legs-technique')), now(j('passing-fang'))],
    },
    'passing-fang': {
      facts: [fact('Clan', 'Inuzuka')],
      sections: [S('how', now('A single spinning attack that tears straight through the target and out the other side.'))],
      related: [now(j('fang-passing-fang'))],
    },
    'fang-rotating-fang': {
      facts: [fact('Clan', 'Inuzuka')],
      sections: [S('how', now('A stronger, more precise development of Kiba\'s spinning attacks, used in the war together with his giant wolf transformation.'))],
      related: [now(j('fang-passing-fang')), now(j('combination-transformation'))],
    },
    'combination-transformation': {
      facts: [fact('Clan', 'Inuzuka'), fact('Partner', 'Akamaru')],
      sections: [S('how',
        now('Two partners merge their transformations into one larger creature. Kiba and Akamaru become a giant two-headed wolf.'),
        at(633, 'In the war Kiba added a shadow clone to make a three-headed wolf.', read(633, 'The Rookie Nine.')),
      )],
      related: [now(j('fang-passing-fang'))],
    },

    /* Taijutsu and weapon arts ---------------------------------------- */
    'strong-fist': {
      aliases: [now('Gōken')],
      facts: [fact('Users', 'Might Guy, Rock Lee')],
      sections: [
        S('how',
          now('The hard-hitting taijutsu of Might Guy and Rock Lee, built on speed and force rather than chakra. It damages the body from outside — the opposite of the Hyūga\'s Gentle Fist.'),
          now('Its signature moves are the Lotus throws, which drive an opponent head-first into the ground.'),
        ),
        S('limits',
          at(52, 'Guy forbade Lee to use the Front Lotus except to protect someone precious to him: the move strains the body.', read(52, 'The rule for the Front Lotus.')),
        ),
      ],
      related: [now(j('eight-gates')), now(j('shadow-of-the-dancing-leaf'))],
    },
    'shadow-of-the-dancing-leaf': {
      facts: [fact('Users', 'Rock Lee, Might Guy')],
      sections: [S('how', now('The user kicks an opponent into the air and follows like a shadow just behind them, setting up a finishing move such as the Front Lotus.'))],
      related: [now(j('strong-fist'))],
    },
    'silent-killing': {
      facts: [fact('Users', 'Zabuza Momochi and the assassins of the Hidden Mist')],
      sections: [S('how', now('The art of killing without a sound, under cover of mist. The killer moves by hearing alone and strikes before the victim knows where they are.'))],
      related: [now(j('water-release-water-dragon-bullet-technique'))],
    },
    iaido: {
      facts: [fact('Practitioners', 'Samurai of the Land of Iron'), fact('Notable user', 'Mifune')],
      sections: [S('how',
        now('The samurai\'s art of the drawn sword: a single cut in the instant the blade leaves its sheath, with chakra flowing into the steel.'),
        at(465, 'Mifune used it at the Kage Summit to strike at Sasuke the moment he entered the hall.', read(465, 'Mifune\'s blade.')),
      )],
      related: [],
    },
    'frog-kata': {
      facts: [fact('Requirements', 'Sage Mode (toad)'), fact('Teachers', 'The toad sages of Mount Myōboku')],
      sections: [S('how',
        now('The fighting style of the toad sages. Natural energy surrounds the user\'s body, so blows land even where they seem to miss, with far greater force.'),
      )],
      related: [now(j('sage-mode'))],
    },
    'chakra-enhanced-strength': {
      aliases: [now('Strength of a Hundred Seal (related)')],
      facts: [fact('Notable users', 'Tsunade, Sakura Haruno')],
      sections: [
        S('how',
          now('Chakra gathered and released at the precise moment of impact, giving a blow enough force to shatter the ground. It demands perfect chakra control — the same control medical ninjutsu needs.'),
          at(159, 'Tsunade cracked the ground open with a single finger to stop Naruto\'s Rasengan.', read(159, 'Into the ground.')),
          at(272, 'Sakura, her student, punched Sasori\'s puppet body apart.', read(272, 'Back in one piece.')),
        ),
      ],
      related: [at(296, j('mystical-palm-technique'), read(296, 'Medical ninjutsu.'))],
    },

    /* Puppets, snakes and personal tricks ----------------------------- */
    'puppet-technique': {
      facts: [fact('Specialists', 'Sunagakure\'s puppet corps'), at(264, { label: 'Notable users', value: 'Kankurō, Chiyo, Sasori' }, read(70, 'Kankurō.'), read(264, 'Sasori and Chiyo.'))],
      sections: [
        S('how',
          now('The puppeteer attaches nearly invisible threads of chakra to a puppet and moves it like a living fighter. Puppets hide blades, poison and traps, and keep the puppeteer far from harm.'),
          at(70, 'Kankurō even fights from inside his puppet\'s wrappings, so that the enemy attacks the puppet thinking it is him.', read(70, 'The puppet\'s neck.')),
        ),
        S('history',
          at(268, 'Sasori, the art\'s greatest master, turned human bodies into puppets that kept their abilities — the Third Kazekage among them — and finally made his own body a puppet.', read(268, 'Iron Sand.'), read(275, 'Sasori\'s end.')),
        ),
      ],
      related: [at(268, j('magnet-release'), read(268, 'Iron Sand.'))],
    },
    'hidden-shadow-snake-hands': {
      facts: [fact('Users', 'Orochimaru, Anko Mitarashi')],
      sections: [S('how', now('Snakes shoot from the user\'s sleeve to bite and bind a target. It is one of Orochimaru\'s techniques, and his former student Anko uses it too.'))],
      related: [now(j('many-hidden-shadow-snake-hands'))],
    },
    'many-hidden-shadow-snake-hands': {
      facts: [fact('Users', 'Orochimaru, Anko Mitarashi')],
      sections: [S('how', now('Many snakes launched at once from the user\'s sleeves to bite and bind.'))],
      related: [now(j('hidden-shadow-snake-hands'))],
    },
    'soft-physique-modification': {
      facts: [at(70, { label: 'Notable user', value: 'Misumi Tsurugi' }, read(70, 'Misumi.'))],
      sections: [S('how',
        now('The user makes their body supple enough to stretch the neck and limbs and coil around an opponent like a snake.'),
        at(70, 'Misumi used it to wrap Kankurō and threaten to break his neck — and found himself holding a puppet.', read(70, 'The puppet\'s neck.')),
      )],
      related: [],
    },
    'orochimaru-style-body-replacement-technique': {
      facts: [fact('User', 'Orochimaru')],
      sections: [S('how', now('A wounded Orochimaru escapes by shedding his body whole, like a snake its skin, and emerging from his own mouth unhurt.'))],
      related: [now(j('hidden-shadow-snake-hands'))],
    },
    'sexy-technique': {
      aliases: [at(2, 'Harem Technique (variant)', read(2, 'Harem Technique against Ebisu.'))],
      facts: [fact('Creator', 'Naruto Uzumaki'), fact('Type', 'Transformation')],
      sections: [
        S('how',
          now('Naruto\'s own transformation: he turns into a glamorous young woman in a puff of smoke, to stun anyone with a weakness for that sort of thing.'),
          at(2, 'Ridiculous as it is, it works: it floored the Third Hokage in the very first chapter, and Naruto\'s many-clone version, the Harem Technique, knocked out Ebisu.', read(1, 'The Hokage stunned.'), read(2, 'Harem Technique against Ebisu.')),
        ),
      ],
      related: [now(j('shadow-clone'))],
    },
    'shadow-shuriken-technique': {
      facts: [fact('Type', 'Weapon technique')],
      sections: [S('how',
        now('Two shuriken thrown as one: the second hides in the shadow of the first, so a target who dodges or blocks the first is caught by the second.'),
        at(14, 'Naruto and Sasuke used a version with a giant shuriken and a transformed Naruto to free Kakashi from Zabuza\'s Water Prison.', read(14, 'The shuriken in the shadow.')),
      )],
      related: [],
    },
    'body-flicker-technique': {
      aliases: [now('Shunshin')],
      facts: [fact('Type', 'Movement technique')],
      sections: [S('how',
        now('A high-speed movement technique that carries the user to a nearby point almost instantly, often hidden by a puff of smoke or a scatter of leaves. It is a basic tool for jōnin and messengers alike.'),
      )],
      related: [],
    },
    'hiding-in-surface-technique': {
      facts: [fact('Type', 'Concealment')],
      sections: [S('how', now('The user melts into a surface — a wall, a tree, the ground — to hide or move unseen.'))],
      related: [],
    },
    'telescope-technique': {
      facts: [fact('User', 'Hiruzen Sarutobi, the Third Hokage')],
      sections: [S('how', now('Lets the user watch distant places, and the people in them, through a crystal ball.'))],
      related: [],
    },
  },
};
