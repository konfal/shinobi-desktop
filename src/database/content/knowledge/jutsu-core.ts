import type { Enrichment } from '../../enrich.ts';
import { at, now, read } from '../enrichmentKit.ts';

import { S, fact } from './kit.ts';

/**
 * The signature techniques: the ones the story is built around. Curated
 * records keep their own lead; this adds facts, write-ups and links.
 */
const j = (id: string) => ({ kind: 'jutsu' as const, id });
const c = (id: string) => ({ kind: 'clan' as const, id });

export const jutsuCore: Pick<Enrichment, 'jutsu' | 'archive'> = {
  archive: {},
  jutsu: {
    rasengan: {
      aliases: [now('Spiralling Sphere')],
      facts: [
        fact('Hand seals', 'None'),
        fact('Range', 'Close: the sphere is driven into the target by hand'),
        at(321, { label: 'Creator', value: 'Minato Namikaze, the Fourth Hokage' }, read(321, 'Its creator, the Fourth Hokage.')),
        now({ label: 'Taught to Naruto by', value: 'Jiraiya' }),
      ],
      sections: [
        S('how',
          now('The Rasengan needs no hand signs and no chakra nature — only shape transformation taken to its limit. The user spins chakra in many directions at once and holds it in a tight sphere in the palm. When it touches the target, the spinning chakra grinds into it and hurls it away.'),
          now('Jiraiya teaches it in three steps: burst a water balloon with spinning chakra, burst a rubber ball with sheer power, then do both while keeping the sphere contained inside a balloon without breaking it.', read(150, 'The water balloon.'), read(151, 'The pointers.')),
        ),
        S('history',
          at(167, 'Naruto could not hold the sphere together with one hand, so he used a shadow clone to shape it while he supplied the chakra — a two-person trick that became his way of making it. He mastered it in a week to win a bet with Tsunade, and used it to defeat Kabuto.', read(159, 'The bet.'), read(167, 'The finished Rasengan.')),
          at(175, 'Its first great clash was against Sasuke\'s Chidori on the hospital roof — a rivalry of techniques that runs to the end of the story.', read(175, 'Rasengan against Chidori.')),
          at(321, 'Its creator meant it to be completed by adding a chakra nature to it, but neither he nor Kakashi managed it. Naruto did, with wind: the Rasenshuriken.', read(321, 'Where the Fourth failed.')),
        ),
        S('variants',
          at(339, 'Naruto builds many variations on it — larger spheres, spheres in both hands, and above all the Wind Release: Rasenshuriken.', read(339, 'The new technique.')),
        ),
      ],
      related: [at(339, j('wind-release-rasenshuriken'), read(339, 'The Rasenshuriken.')), now(j('shadow-clone')), at(175, j('chidori'), read(175, 'The rival technique.'))],
    },

    'wind-release-rasenshuriken': {
      aliases: [now('Rasenshuriken')],
      facts: [
        fact('Nature', 'Wind'),
        fact('Creator', 'Naruto Uzumaki'),
        at(346, { label: 'Cost', value: 'Damages the user\'s own arm at the cellular level' }, read(346, 'Tsunade\'s warning.')),
        at(432, { label: 'Later form', value: 'Thrown, once completed in Sage Mode' }, read(432, 'A thrown Rasenshuriken.')),
      ],
      sections: [
        S('how',
          now('Wind-natured chakra is added to the Rasengan, which spins out into a shuriken of whirling blades. When it lands, it explodes into countless microscopic wind blades that cut the target\'s chakra network at the level of individual cells.'),
          now('Naruto needed a crowd of shadow clones to form it, and to train for it: the clones\' experience returning to him let him master in days what should have taken years.', read(315, 'What clones remember.'), read(339, 'The new technique.')),
        ),
        S('limits',
          at(346, 'At first it worked only at point-blank range, and it injured Naruto\'s own arm the same way it harms the target. Tsunade forbade him to use it again.', read(341, 'Keeping distance.'), read(346, 'Tsunade\'s warning.')),
          at(432, 'Completed with natural energy in Sage Mode, it could be thrown, removing both problems — though the Preta Path could still absorb it.', read(432, 'A thrown Rasenshuriken.'), read(433, 'Absorbed again.')),
        ),
      ],
      related: [now(j('rasengan')), at(432, j('sage-mode'), read(432, 'Sage Mode.'))],
    },

    chidori: {
      aliases: [now('One Thousand Birds'), now('Lightning Cutter (Raikiri)', read(30, 'Kakashi readies the Lightning Cutter.'))],
      facts: [
        fact('Nature', 'Lightning'),
        at(242, { label: 'Creator', value: 'Kakashi Hatake' }, read(242, 'Kakashi uses his technique in the war-era flashback.'), read(113, 'Kakashi\'s signature technique.')),
        fact('Range', 'Close: a thrust of the hand'),
        at(128, { label: 'Limit (for Sasuke at first)', value: 'Two uses a day' }, read(128, 'The third Chidori.')),
      ],
      sections: [
        S('how',
          now('The user concentrates lightning chakra in one hand until it crackles with the sound of a thousand birds, then charges and drives the hand into the target. The speed of the thrust is part of the technique, and at that speed the user would normally see nothing.'),
          at(113, 'That is why it suits the Sharingan: Kakashi\'s eye lets him see a counter coming even at full charge. Sasuke learned it in a month of training, copying Rock Lee\'s speed to make the charge work.', read(113, 'The Chidori.'), read(113, 'Through the shield.')),
        ),
        S('history',
          at(114, 'Sasuke first used it to break through Gaara\'s sand shield in the Chūnin Exam finals, giving Gaara the first wound of his life.', read(114, 'Gaara bleeds.')),
          now('Kakashi\'s own version, the Lightning Cutter, is what killed Haku: the boy threw himself in front of Zabuza and took the blow.', read(30, 'Haku shields Zabuza.')),
          at(242, 'Kakashi developed the technique as a young jōnin in the Third Shinobi World War.', read(242, 'Kakashi\'s technique.')),
        ),
        S('variants',
          at(391, 'Sasuke built his fighting style on it: lightning running through his whole body or along his sword, and Kirin, which calls down natural lightning from a storm he has prepared.', read(391, 'Kirin.')),
        ),
      ],
      related: [at(175, j('rasengan'), read(175, 'The rival technique.')), now(j('sharingan'))],
    },

    'shadow-clone': {
      aliases: [now('Multiple Shadow Clone Technique')],
      facts: [
        fact('Classification', 'Forbidden ninjutsu (in its mass form)'),
        at(1, { label: 'Learned from', value: 'The Scroll of Seals, by Naruto' }, read(1, 'Naruto steals the Scroll of Seals.')),
        at(315, { label: 'Special property', value: 'What a clone experiences returns to the user when it disperses' }, read(315, 'What clones remember.')),
      ],
      sections: [
        S('how',
          now('Unlike ordinary clones, which are only illusions, shadow clones are solid copies of the user. The user\'s chakra is split evenly between them, and each can think, fight and use techniques. A strong blow dispels a clone in a puff of smoke.'),
          at(315, 'When a clone disperses, everything it saw and learned returns to the user. Kakashi turned this into a training method: a hundred clones learn a hundred times faster.', read(315, 'What clones remember.')),
        ),
        S('limits',
          now('Because chakra is shared equally, the technique is dangerous for anyone without enormous reserves, and the mass version is kept in the Scroll of Seals as forbidden. Naruto, with the Nine-Tails\' chakra, can make hundreds at once.'),
          at(315, 'The fatigue of every clone also returns to the user, so heavy clone training wears the body out quickly.', read(315, 'What clones remember.')),
        ),
      ],
      related: [at(150, j('rasengan'), read(150, 'Clones help form the Rasengan.')), at(150, j('sexy-technique'), read(150, 'Naruto\'s other trick.'))],
    },

    sharingan: {
      aliases: [now('Copy Wheel Eye')],
      facts: [
        fact('Clan', 'Uchiha'),
        now({ label: 'Powers', value: 'Reading and predicting movement, copying techniques, casting genjutsu' }),
        at(27, { label: 'How it awakens', value: 'Under extreme emotion or danger' }, read(27, 'Sasuke awakens the Sharingan.')),
        at(243, { label: 'Notable non-Uchiha user', value: 'Kakashi Hatake, through a transplanted eye' }, read(243, 'The gift.')),
      ],
      sections: [
        S('how',
          now('The Sharingan, a red eye with one to three black marks called tomoe, lets its user see chakra and follow movements too fast for normal eyes. It can read and copy another ninja\'s techniques, and cast genjutsu through eye contact.'),
          at(27, 'It awakens in a moment of intense emotion. Sasuke\'s first stirred while protecting Naruto from Haku; the number of tomoe grows as the user matures.', read(27, 'Sasuke awakens the Sharingan.')),
        ),
        S('limits',
          at(243, 'A transplanted Sharingan cannot be switched off, and costs a non-Uchiha far more chakra — the reason Kakashi keeps his covered.', read(243, 'The gift.')),
          at(225, 'Its higher stage, the Mangekyō, demands a terrible price to awaken.', read(225, 'Shisui.')),
        ),
      ],
      related: [now(c('uchiha')), at(147, j('mangekyo-sharingan'), read(147, 'The higher stage.')), at(462, j('genjutsu-sharingan'), read(462, 'Its genjutsu.'))],
    },

    byakugan: {
      aliases: [now('White Eye')],
      facts: [
        fact('Clan', 'Hyūga'),
        now({ label: 'Powers', value: 'Near-360° vision, seeing through objects and into the chakra network' }),
        at(195, { label: 'Weak point', value: 'A blind spot behind the neck' }, read(195, 'The blind spot.')),
      ],
      sections: [
        S('how',
          now('When activated, veins stand out around the eyes. The Byakugan sees almost all the way round its user and through solid objects for a long distance, and shows the chakra network inside a body — the 361 points the Gentle Fist strikes.'),
        ),
        S('limits',
          at(196, 'It has one small blind spot behind the back of the neck. Kidōmaru found it and shot at it; Neji, guessing he had, took the arrow without a fatal wound.', read(195, 'The blind spot.'), read(196, 'The first arrow.'), read(197, 'Worth it.')),
          at(102, 'The Hyūga guard it closely. Branch members carry a seal that destroys the eyes at death, so that no enemy can take them.', read(102, 'The caged bird seal.')),
        ),
      ],
      related: [now(c('hyuga')), at(79, j('gentle-fist'), read(79, 'The Gentle Fist.'))],
    },

    summoning: {
      facts: [
        fact('Requirements', 'A blood contract with an animal clan, blood and chakra'),
        at(95, { label: 'Famous contracts', value: 'Toads (Jiraiya, Naruto), slugs (Tsunade), snakes (Orochimaru), ninja dogs (Kakashi)' }, read(95, 'Gamabunta.'), read(170, 'Snake, slug and toad.')),
      ],
      sections: [
        S('how',
          now('A ninja signs a contract in blood with an animal clan. From then on, offering blood and chakra and slamming a hand down summons a member of that clan to the user\'s side. The more chakra, the larger the animal.'),
          at(96, 'Naruto signed the toads\' contract with Jiraiya and, falling into a chasm, summoned the toad chief Gamabunta — who acknowledged him only after seeing his name on the contract.', read(95, 'Gamabunta.'), read(96, 'Gamabunta acknowledges Naruto.')),
        ),
        S('variants',
          at(409, 'It can work the other way round: the animal\'s realm can summon the user to it.', read(409, 'Reverse summoning.')),
          at(119, 'Its darkest form calls back the dead, not animals.', read(119, 'The reanimation.')),
        ),
      ],
      related: [at(409, j('reverse-summoning-technique'), read(409, 'Reverse summoning.')), at(119, j('summoning-impure-world-reincarnation'), read(119, 'Reanimation.'))],
    },

    'sand-coffin': {
      aliases: [now('Sand Binding Coffin')],
      facts: [
        fact('User', 'Gaara'),
        at(59, { label: 'Follow-up', value: 'Sand Burial, which crushes whatever the coffin holds' }, read(59, 'Gaara kills Shigure.')),
      ],
      sections: [
        S('how',
          now('Gaara\'s sand flows over the target and hardens around them like a coffin. Once caught, they cannot move.'),
          at(59, 'Clenching his hand, Gaara then crushes the sand and whatever is inside it. The Amegakure genin who attacked him in the Forest of Death died this way.', read(59, 'Gaara kills Shigure.'), read(59, 'Surrender is not enough.')),
          at(86, 'Against Rock Lee, he used it to crush an arm and a leg before Guy stepped in.', read(86, 'Gaara breaks Lee.')),
        ),
      ],
      related: [],
    },

    'eight-gates': {
      aliases: [now('Eight Gates Released Formation')],
      facts: [
        fact('Users', 'Might Guy, Rock Lee'),
        at(85, { label: 'Lee\'s limit at first', value: 'Five gates' }, read(85, 'Five gates opened.')),
        at(667, { label: 'The eighth gate', value: 'Grants power beyond a Kage\'s for a short time, then kills the user' }, read(667, 'The Eighth Gate.')),
      ],
      sections: [
        S('how',
          now('Eight points in the body\'s chakra network limit how much chakra can flow — a safeguard that stops the body destroying itself. Forcing them open one by one releases far more strength and speed than the body was built for.'),
          at(85, 'Guy taught the technique to Lee because Lee could use neither ninjutsu nor genjutsu. Kakashi reproached him: it is dangerous enough to cripple a student.', read(85, 'The Eight Gates.')),
        ),
        S('limits',
          at(86, 'Every gate opened tears at the body. After opening five against Gaara, Lee could barely move.', read(84, 'Lee is cornered.'), read(86, 'Gaara breaks Lee.')),
          at(672, 'Opening all eight brings death. Guy did it against Madara, unleashing Night Guy, an attack that bent space, and was saved from death only by Naruto\'s Six Paths power.', read(668, 'No time to be sad.'), read(672, 'Night Guy.')),
        ),
        S('history',
          at(506, 'Guy opened the sixth gate against Kisame in the hunt for Gaara and the seventh in the war to defeat him for good, with the Daytime Tiger. The eighth gate he saved for Madara.', read(258, 'Morning Peacock.'), read(506, 'Daytime Tiger.'), read(669, 'Evening Elephant.')),
        ),
      ],
      related: [now(j('strong-fist'), read(52, 'The Strong Fist.'))],
    },

    'great-fireball': {
      aliases: [now('Fire Release: Great Fireball Technique')],
      facts: [
        fact('Nature', 'Fire'),
        fact('Clan', 'Uchiha'),
        at(223, { label: 'Taught to Sasuke by', value: 'His father, Fugaku' }, read(223, 'The Great Fireball.')),
      ],
      sections: [
        S('how',
          now('Chakra is kneaded inside the body, turned into fire, and breathed out as a huge ball of flame.'),
          at(223, 'For the Uchiha it was a rite of passage: a child who could produce a proper fireball was acknowledged as an adult of the clan. Sasuke learned it from his father, desperate to win the approval Itachi had earned with ease.', read(223, 'The Great Fireball.')),
        ),
        S('history',
          at(389, 'In their final fight, Sasuke and Itachi met fireball against fireball — the technique their father taught them both.', read(389, 'Fire against fire.')),
        ),
      ],
      related: [now(c('uchiha')), at(7, j('fire-release-phoenix-sage-fire-technique'), read(7, 'Sasuke\'s fire techniques.'))],
    },

    tsukuyomi: {
      facts: [
        fact('Requirements', 'Mangekyō Sharingan'),
        fact('User', 'Itachi Uchiha'),
        at(142, { label: 'Effect', value: 'Days of torment inside the illusion pass in an instant outside' }, read(142, 'Tsukuyomi.')),
      ],
      sections: [
        S('how',
          now('A genjutsu cast through Itachi\'s Mangekyō. The victim is pulled into a world the caster controls completely — its time, its space, its pain. What feels like days inside passes in a single moment outside.'),
          at(142, 'Itachi used it on Kakashi, tormenting him for what felt like seventy-two hours. Only Kakashi\'s own Sharingan let him survive it.', read(142, 'Tsukuyomi.')),
        ),
        S('limits',
          at(388, 'It can be overcome by someone with a strong enough will and the right eyes. Sasuke broke free of it in his last fight with Itachi.', read(388, 'Tsukuyomi breaks.')),
        ),
      ],
      related: [at(147, j('mangekyo-sharingan'), read(147, 'The Mangekyō.')), at(677, j('infinite-tsukuyomi'), read(677, 'Its world-scale counterpart.'))],
    },

    amaterasu: {
      facts: [
        fact('Requirements', 'Mangekyō Sharingan'),
        fact('Nature', 'Fire'),
        at(388, { label: 'Property', value: 'Black flames that cannot be put out' }, read(388, 'Amaterasu.')),
      ],
      sections: [
        S('how',
          now('The user ignites black flames wherever they focus their gaze. The flames burn through almost anything — even other fire — and keep burning until their target is gone.'),
          at(148, 'Itachi used it to burn through the toad stomach Jiraiya trapped him and Kisame in. Jiraiya sealed a sample of the flames to study later.', read(148, 'Black flames.')),
        ),
        S('limits',
          at(389, 'Every use strains the eyes and brings the user closer to blindness.', read(389, 'Forced to Amaterasu.')),
          at(397, 'Itachi planted it in Sasuke\'s eye before he died, set to trigger at the sight of Tobi\'s Sharingan.', read(397, 'Itachi\'s parting gift.')),
        ),
      ],
      related: [at(147, j('mangekyo-sharingan'), read(147, 'The Mangekyō.')), at(392, j('susanoo'), read(392, 'Itachi\'s third power.'))],
    },

    susanoo: {
      facts: [
        fact('Requirements', 'Mangekyō Sharingan in both eyes'),
        at(392, { label: 'Itachi\'s treasures', value: 'The Sword of Totsuka (seals what it pierces) and the Yata Mirror (repels any attack)' }, read(392, 'The sword seals him.')),
      ],
      sections: [
        S('how',
          now('A giant warrior of chakra that forms around the user — first as bones, then as flesh and armour, and in its final form as a towering figure. It both shields the user and strikes for them.'),
          at(392, 'Itachi revealed it as the last of his Mangekyō powers. With its sword he sealed away Orochimaru, who had been hiding inside Sasuke.', read(392, 'Susanoo.'), read(392, 'The sword seals him.')),
        ),
        S('limits',
          at(393, 'It puts a heavy load on the body; Itachi, already ill, could barely hold it.', read(393, 'Fading.')),
          at(465, 'Sasuke awakened it in the fight at the Kage Summit, its form growing as his hatred did.', read(463, 'Sasuke\'s Susanoo.'), read(465, 'Through the ceiling.')),
        ),
      ],
      related: [at(392, j('susanoo-fist'), read(392, 'Its strikes.')), now(j('mangekyo-sharingan'), read(147, 'The Mangekyō.'))],
    },
  },
};
