import type { Enrichment } from '../../enrich.ts';
import { at, epilogue, now, read, sequel } from '../enrichmentKit.ts';

import { S, fact } from './kit.ts';

/**
 * The rest of the arsenal: space–time and summoning techniques, senjutsu,
 * tailed-beast powers, medical ninjutsu, and the imported names still to
 * be identified (see research.ts).
 */
const j = (id: string) => ({ kind: 'jutsu' as const, id });

/** An imported technique with no description and no chapter match: say so, and nothing more. */
const unidentified = (what: string) => ({
  description: [now(`${what} SHINOBI's imported records list it without a description, and no matching scene was found in the manga, so nothing about how it works is presented as established yet.`)],
  facts: [now({ label: 'Status', value: 'Research open' })],
});

export const jutsuMisc: Pick<Enrichment, 'jutsu' | 'archive'> = {
  archive: {},
  jutsu: {
    /* Space–time ------------------------------------------------------ */
    'flying-thunder-god-technique': {
      facts: [
        fact('Type', 'Space–time ninjutsu'),
        fact('Requirements', 'A special formula marked on the destination'),
        at(641, { label: 'Users', value: 'Tobirama Senju, Minato Namikaze' }, read(641, 'The switch.')),
        now({ label: 'Minato\'s title', value: 'Konoha\'s Yellow Flash' }, read(242, 'The Yellow Flash.')),
      ],
      sections: [
        S('how',
          now('The user marks people, weapons or places with a special formula, then teleports to any mark instantly. Minato threw marked kunai across a battlefield and appeared wherever they landed, which made him the fastest ninja of his age.'),
          now('It can also move other things: Minato sent the Nine-Tails\' blast away from the village by teleporting it to a distant mark.', read(502, 'A blast sent away.')),
        ),
        S('history',
          at(644, 'Revived in the war, Tobirama and Minato used it together, swapping places and marking each other — and Minato, linked through Naruto\'s chakra to every Allied shinobi, teleported them all out of the Divine Tree\'s blast.', read(641, 'The switch.'), read(644, 'Everyone survives.')),
        ),
      ],
      related: [now(j('flying-thunder-god-slash')), now(j('flying-thunder-formation-technique'))],
    },
    'flying-thunder-god-slash': {
      facts: [fact('Requirements', 'Flying Thunder God Technique')],
      sections: [S('how', now('A blade stroke delivered in the instant of a Flying Thunder God teleport, so the target is cut before they can see the attacker arrive.'))],
      related: [now(j('flying-thunder-god-technique'))],
    },
    'flying-thunder-formation-technique': {
      facts: [fact('Requirements', 'Flying Thunder God Technique; several users')],
      sections: [S('how', now('Several users combine their chakra to send someone or something else — rather than themselves — to a Flying Thunder God mark, so that even an enormous attack can be moved away.'))],
      related: [now(j('flying-thunder-god-technique'))],
    },

    /* Summoning ------------------------------------------------------- */
    'reverse-summoning-technique': {
      facts: [fact('Requirements', 'A summoning contract')],
      sections: [S('how',
        now('Instead of the summoner calling an animal, the animal\'s realm calls the summoner to it. The toads used it to bring Naruto to Mount Myōboku for his sage training.', read(409, 'To Mount Myōboku.')),
      )],
      related: [now(j('summoning')), now(j('sage-mode'))],
    },
    'summoning-food-cart-destroyer-technique': {
      facts: [fact('User', 'Jiraiya'), fact('Requirements', 'Toad summoning contract')],
      sections: [S('how', now('Jiraiya summons a giant toad in mid-air above the enemy, so that it lands on them with its full weight.'))],
      related: [now(j('summoning'))],
    },
    'summoning-impure-world-reincarnation': {
      aliases: [now('Edo Tensei')],
      facts: [
        fact('Classification', 'Forbidden ninjutsu'),
        fact('Requirements', 'Remains of the dead person and a living sacrifice'),
        at(119, { label: 'Users', value: 'Orochimaru; later Kabuto Yakushi on a vast scale' }, read(119, 'The revived Hokage.'), read(489, 'Kabuto reanimates the dead.')),
      ],
      sections: [
        S('how',
          now('The soul of a dead person is called back and bound to a living sacrifice, whose body takes the dead person\'s form. The revived cannot truly die: their bodies repair themselves, and the caster can strip away their will.'),
          at(123, 'Orochimaru revived the First and Second Hokage to fight the Third. The bodies they wore turned out to be Kin and Zaku of the Sound.', read(120, 'Bodies that heal.'), read(123, 'Two souls sealed.')),
        ),
        S('limits',
          now('Since the revived cannot be killed, they must be sealed or restrained. Destroying the caster is not enough to stop them.'),
          at(588, 'Itachi, revived himself, ended the whole war\'s reanimation by trapping Kabuto in Izanami and making him perform the release.', read(588, 'The hand signs.')),
        ),
        S('history',
          at(519, 'In the Fourth Shinobi World War, Kabuto revived an army of the dead — former Kage, Akatsuki members, legendary ninja — and sent each against those who would suffer most to face them.', read(489, 'Kabuto\'s offer.'), read(516, 'The reanimated.')),
        ),
      ],
      related: [now(j('summoning')), at(586, j('izanami'), read(586, 'How it was stopped.'))],
    },

    /* Senjutsu -------------------------------------------------------- */
    'sage-mode': {
      facts: [
        fact('Source', 'Natural energy'),
        fact('Known lines', 'Toads (Mount Myōboku), snakes (Ryūchi Cave), slugs (Shikkotsu Forest)'),
        at(409, { label: 'Users', value: 'Jiraiya; Naruto Uzumaki' }, read(376, 'Jiraiya.'), read(409, 'Naruto\'s training.')),
        at(409, { label: 'Danger', value: 'Too much natural energy turns the user to stone' }, read(409, 'One with nature.')),
      ],
      sections: [
        S('how',
          now('Natural energy — the energy of the world itself — is drawn in and blended with the user\'s own chakra. In Sage Mode the user\'s senses sharpen, they can feel chakra around them, and their attacks carry far more force.'),
          at(410, 'Gathering natural energy requires perfect stillness, which makes it hard to use in battle. The toads taught it to Naruto at Mount Myōboku.', read(409, 'One with nature.'), read(410, 'Perfect stillness.')),
        ),
        S('limits',
          at(409, 'Drawing in too much natural energy turns the user into a toad, and finally into stone. The toad elder Fukasaku guarded against it by striking his students with a staff.', read(409, 'One with nature.')),
          at(378, 'Jiraiya never fully mastered it: he needed the two toad elders on his shoulders to keep the balance.', read(376, 'The sage toads.'), read(378, 'Falling back.')),
        ),
        S('history',
          at(430, 'Naruto mastered it and returned to fight Pain. His shadow clones gathered energy out of sight, to pass it on when they dispersed.', read(430, 'Naruto returns.')),
        ),
      ],
      related: [now(j('frog-kata')), at(378, j('sage-art-goemon'), read(378, 'Goemon.')), at(432, j('wind-release-rasenshuriken'), read(432, 'The thrown Rasenshuriken.')), at(579, j('sage-transformation'), read(579, 'Transformation.'))],
    },
    'sage-art-goemon': {
      facts: [fact('Users', 'Jiraiya with Fukasaku and Shima'), fact('Elements', 'Wind, fire and oil')],
      sections: [S('how',
        now('A combined sage technique: oil from one toad elder, fire from Jiraiya and wind from the other elder, fused into a huge wave of burning oil.'),
      )],
      related: [now(j('sage-mode'))],
    },
    'sage-transformation': {
      facts: [fact('Requirements', 'Sage Mode')],
      sections: [S('how', now('In Sage Mode the user\'s body takes on the features of the animal they trained with — a toad\'s warts, a snake\'s eyes. Those who blend natural energy imperfectly change more.'))],
      related: [now(j('sage-mode'))],
    },
    'six-paths-sage-mode': {
      facts: [fact('User', 'Naruto Uzumaki'), now({ label: 'Given by', value: 'Hagoromo, the Sage of the Six Paths' }, read(671, 'The Sage\'s power.'))],
      sections: [S('how',
        now('The form Naruto takes once the Sage of the Six Paths grants him his power: a golden cloak of Kurama\'s chakra, black Truth-Seeking Balls floating behind him, and the strength to touch what ordinary techniques cannot.'),
        now('It came with the chakra of all nine tailed beasts, and with the Yang half of the Sage\'s power. Sasuke received the Yin half.', read(671, 'The Sage\'s power.')),
      )],
      related: [now(j('six-paths-senjutsu')), now(j('truth-seeking-ball')), now(j('six-paths-yin-power'))],
    },
    'six-paths-senjutsu': {
      facts: [fact('Origin', 'The Sage of the Six Paths')],
      sections: [S('how', now('Senjutsu at the level of the Sage of the Six Paths himself. It can affect what ordinary ninjutsu cannot — such as the body of a Ten-Tails jinchūriki — and can even restore lost flesh.'))],
      related: [now(j('six-paths-sage-mode'))],
    },
    'truth-seeking-ball': {
      facts: [fact('Users', 'Ten-Tails jinchūriki; Naruto in Six Paths Sage Mode')],
      sections: [S('how',
        now('Black spheres made of all five nature transformations combined with yin and yang. They can take any shape — a shield, a staff, a wall — and anything they touch, including ninjutsu, is reduced to nothing. Only senjutsu can get past them.'),
      )],
      related: [now(j('six-paths-sage-mode'))],
    },
    'wisdom-wolf-decay': {
      facts: [now({ label: 'Status', value: 'Research open' })],
      sections: [],
      related: [],
    },

    /* Tailed beasts --------------------------------------------------- */
    'tailed-beast-ball': {
      aliases: [now('Tailed Beast Bomb')],
      facts: [fact('Users', 'Tailed beasts and jinchūriki who control their beast')],
      sections: [
        S('how',
          now('A tailed beast\'s signature attack: positive and negative chakra compressed into a dark sphere, swallowed, then fired as a devastating blast.'),
          at(520, 'Killer B taught Naruto to form it after he took control of the Nine-Tails\' chakra; at first Naruto could not hold it together.', read(520, 'A combined Rasengan.'), read(555, 'Out of chakra mode.')),
        ),
      ],
      related: [now(j('continuous-tailed-beast-balls')), now(j('tailed-beast-full-charge'))],
    },
    'continuous-tailed-beast-balls': {
      facts: [fact('Users', 'Tailed beasts')],
      sections: [S('how', now('A barrage of tailed-beast balls, fired one after another instead of one at a time.'))],
      related: [now(j('tailed-beast-ball'))],
    },
    'tailed-beast-full-charge': {
      facts: [fact('Users', 'Tailed beasts')],
      sections: [S('how', now('A tailed beast throws its whole body and chakra into a single ramming charge.'))],
      related: [now(j('tailed-beast-ball'))],
    },
    'tailed-beast-chakra-arms': {
      facts: [fact('Users', 'Jinchūriki in a chakra shroud')],
      sections: [S('how', now('Extra arms shaped from a tailed beast\'s chakra, reaching out from a jinchūriki\'s shroud to grab, strike or shield.'))],
      related: [now(j('tailed-beast-ball'))],
    },
    'tailed-beast-telepathy': {
      facts: [fact('Users', 'Tailed beasts and their hosts')],
      sections: [S('how',
        now('The tailed beasts and their hosts can speak without words and meet inside a shared space of the mind.'),
        at(569, 'When Naruto freed the tailed beasts from Tobi\'s control, they spoke with him there and began to trust him.', read(568, 'Does it care?'), read(569, 'Earn its trust.')),
      )],
      related: [now(j('tailed-beast-ball'))],
    },

    /* Medical ninjutsu and the body ----------------------------------- */
    'mystical-palm-technique': {
      facts: [fact('Users', 'Medical ninja')],
      sections: [S('how',
        now('The basic technique of medical ninja: chakra flows from the palms into a wound and speeds the body\'s own repair. It needs precise chakra control.'),
        at(297, 'Sakura, trained by Tsunade, used it to heal Naruto after his four-tailed rampage.', read(297, 'Sakura heals Naruto.')),
      )],
      related: [now(j('chakra-scalpel')), at(635, j('katsuyu-immense-network-healing'), read(635, 'Healing across a battlefield.'))],
    },
    'chakra-scalpel': {
      facts: [fact('Notable user', 'Kabuto Yakushi')],
      sections: [
        S('how', now('Chakra honed into a blade at the user\'s fingertips. In surgery it cuts without opening the skin; in battle it severs muscles, tendons and arteries from the inside.')),
        S('history',
          at(168, 'Kabuto damaged Naruto\'s heart with it in the instant before his Rasengan landed.', read(168, 'Both fall.')),
          at(583, 'Kabuto\'s cruellest use of it came on a mission in Iwagakure: his victim was Nonō, the woman who had raised him.', read(583, 'Exposed.')),
        ),
      ],
      related: [now(j('mystical-palm-technique'))],
    },
    'chakra-transfer-technique': {
      facts: [fact('Type', 'Support')],
      sections: [S('how', now('Passing chakra directly into someone else to restore or strengthen them. Medics use it to keep the wounded alive.'))],
      related: [now(j('mystical-palm-technique'))],
    },
    'katsuyu-immense-network-healing': {
      facts: [fact('Users', 'Tsunade; later Sakura'), fact('Summon', 'Katsuyu')],
      sections: [S('how',
        now('Katsuyu, the giant slug, splits into countless small slugs that attach to the wounded and pass on a healer\'s chakra. One medic can treat a whole battlefield at once.'),
        now('Tsunade first used it during Pain\'s attack on Konoha, spreading Katsuyu over every villager.', read(422, 'Katsuyu spreads out.')),
      )],
      related: [now(j('mystical-palm-technique')), now(j('summoning'))],
    },
    'regeneration-ability': {
      facts: [fact('Sources', 'Senju cells, special seals or chakra')],
      sections: [S('how',
        now('The ability to regrow injured flesh in moments. Hashirama Senju could heal without hand signs, and those who took his cells gained some of that power.'),
        now('Tsunade reached something similar with her Strength of a Hundred Seal, healing instantly in the war.', read(578, 'Instant healing.')),
      )],
      related: [now(j('wood-release'))],
    },
    'sensing-technique': {
      facts: [fact('Users', 'Sensor-type ninja, such as Karin')],
      sections: [S('how',
        now('Sensor ninja can feel other people\'s chakra — where they are, how many, and sometimes what they feel. The best can track a single person over great distances.'),
        now('Karin\'s sensing let Sasuke\'s team keep ahead of their pursuers.', read(365, 'Karin senses them.')),
      )],
      related: [now(j('sage-mode'))],
    },
    'four-red-yang-formation': {
      facts: [fact('Users', 'Four users at the corners of the barrier'), fact('Strength', 'Strong enough to hold a tailed beast')],
      sections: [S('how', now('A barrier raised by four users standing at its corners. The revived first four Hokage used it in the war to contain the Ten-Tails.'))],
      related: [],
    },

    /* The next generation (sequel) ------------------------------------ */
    'parent-and-child-rasengan': {
      facts: [at(700, { label: 'Users', value: 'Naruto and Boruto Uzumaki' }, epilogue, sequel('Father and son.'))],
      sections: [S('how', at(700, 'A Rasengan formed jointly by a parent and child, each feeding chakra into the same sphere. Naruto and Boruto used it to defeat Momoshiki Ōtsutsuki.', epilogue, sequel('Momoshiki.')))],
      related: [now(j('rasengan'))],
    },
    'boruto-stream': {
      facts: [at(700, { label: 'User', value: 'Boruto Uzumaki' }, epilogue, sequel('Boruto\'s techniques.'))],
      sections: [S('how', at(700, 'Boruto\'s own variations on techniques he learned, from his generation\'s stories after the war.', epilogue, sequel('Boruto Stream.')))],
      related: [now(j('rasengan'))],
    },

    /* Imported names still to identify ------------------------------- */
    'area-scanning-technique': unidentified('A technique for scanning an area, from its name.'),
    'assassination-technique': unidentified('A technique named for assassination.'),
    'binding-snake-glare-spell': unidentified('A paralysing technique, from its name.'),
    'earth-release-practice-brick-technique': unidentified('An Earth Release technique.'),
    'healing-resuscitation-regeneration-technique': unidentified('A healing technique, from its name.'),
    'human-bullet-yo-yo': unidentified('A technique named after a yo-yo.'),
    'sensing-water-sphere': unidentified('A sensing technique using water, from its name.'),
  },
};
