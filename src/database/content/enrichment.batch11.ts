import type { Enrichment, JutsuEnrichment } from '../enrich.ts';
import type { Citation, Jutsu } from '../types.ts';

import { at, now, read, reveal } from './enrichmentKit.ts';

/**
 * Batch 11 — descriptions for the techniques that had none, with a researched
 * reveal chapter where the imported one was missing or wrong (many showed from
 * chapter 1, or only from a chapter long after their first use: the
 * Rasenshuriken from ch. 697, the Sexy Technique from ch. 259, Pain's paths
 * from ch. 676).
 *
 * Only techniques whose first manga use we can place are here. Moves from the
 * anime, films or Boruto, and ones we cannot yet date, are left for a
 * researched batch (see docs/BIOGRAPHIES_PROGRESS.md) rather than guessed.
 */

type Kind = Jutsu['classification'][number];
const tech = (chapter: number, cite: Citation, tagline: string, classification: Kind[], ...text: string[]): JutsuEnrichment => ({
  reveal: reveal(chapter, cite),
  tagline,
  classification,
  description: text.map((t) => now(t)),
});

export const batch11: Enrichment = {
  characters: {},
  jutsu: {
    /* -------------------- Pain's Six Paths and the Rinnegan -------------------- */
    'deva-path': tech(419, read(419, 'The plan of attack.'), 'The Rinnegan\'s power over attraction and repulsion.', ['dojutsu'],
      'One of the Rinnegan\'s six paths. Its user pushes everything away from them, or pulls a target in, with an invisible force — strong enough to repel any attack or, at full power, flatten a village.',
      'Its weakness is time: after each push or pull the user must wait a few seconds before the next.'),
    'asura-path': tech(421, read(421, 'Konoha fights back.'), 'The Rinnegan\'s path of mechanised weapons.', ['dojutsu'],
      'One of the Rinnegan\'s six paths. Its body is turned into a weapon: extra arms, blades, rockets and missiles fired from within.'),
    'human-path': tech(428, read(428, 'Shizune caught.'), 'The Rinnegan\'s path that reads souls.', ['dojutsu'],
      'One of the Rinnegan\'s six paths. By laying a hand on someone it reads their mind — then pulls out their soul, which kills them.'),
    'naraka-path': tech(426, read(426, 'Ebisu holds out.'), 'The Rinnegan\'s path of the King of Hell.', ['dojutsu'],
      'One of the Rinnegan\'s six paths. It summons a giant head, the King of Hell, which interrogates a victim and can restore damaged bodies — including the other paths.'),
    'preta-path': tech(431, read(431, 'The Preta Path falls.'), 'The Rinnegan\'s path that absorbs chakra.', ['dojutsu'],
      'One of the Rinnegan\'s six paths. It absorbs any chakra-based technique aimed at it, and drains chakra from anyone it holds.'),
    'animal-path': tech(419, read(419, 'The plan of attack.'), 'The Rinnegan\'s path of summoning.', ['dojutsu'],
      'One of the Rinnegan\'s six paths. It summons beasts of every size — and other bodies, letting its user appear anywhere their summons can be called.'),
    'outer-path': tech(447, read(447, 'The Outer Path.'), 'The Rinnegan\'s power over life and death.', ['dojutsu'],
      'The seventh, hidden power of the Rinnegan. It governs life and death: it connects its user to the Demonic Statue, sends out black receivers to control bodies, and, at the cost of the user\'s own life, can bring the dead back.'),
    'chibaku-tensei': tech(439, read(439, 'Chibaku Tensei.'), 'A black sphere that pulls the earth around it into a moon.', ['dojutsu'],
      'A Rinnegan technique that launches a small black sphere into the air. It pulls in the ground, rock and everything around it, trapping its target in a growing sphere of earth.'),
    'six-paths-chibaku-tensei': {
      tagline: 'The Sage\'s sealing, by the strongest Chibaku Tensei.',
      classification: ['dojutsu'],
      description: [now('Naruto and Sasuke\'s joint sealing, given to them by the Sage of the Six Paths: a Chibaku Tensei that seals its target inside a new moon of earth and rock.')],
    },

    /* -------------------- Sharingan -------------------- */
    kamui: {
      tagline: 'A Mangekyō power that warps space.',
      classification: ['dojutsu'],
      description: [
        now('A Mangekyō Sharingan power that sends whatever the user looks at into another dimension, twisting it out of existence.'),
      ],
    },
    izanagi: {
      tagline: 'An Uchiha art that rewrites reality — at the cost of an eye.',
      classification: ['dojutsu'],
      description: [now('A forbidden Uchiha technique that makes a moment of reality into an illusion of the user\'s choosing: for a short time, a fatal wound simply does not happen. Each use permanently blinds the Sharingan that cast it.')],
    },
    izanami: {
      tagline: 'Izanagi\'s counterpart, an endless loop.',
      classification: ['dojutsu'],
      description: [now('The counterpart to Izanagi, created to stop those who abuse it. It traps the target in a loop of the same moments, repeating until they accept who they really are. Like Izanagi, it costs the user an eye.')],
    },
    'genjutsu-sharingan': {
      tagline: 'Illusions cast through the Sharingan.',
      classification: ['dojutsu', 'genjutsu'],
      description: [now('Genjutsu cast simply by meeting the eyes of a Sharingan user. At its strongest it can plant suggestions, control a person\'s actions, or hold an opponent paralysed in an instant.')],
    },
    'eternal-mangekyo-sharingan': {
      tagline: 'The Mangekyō that never goes blind.',
      classification: ['kekkei-genkai', 'dojutsu'],
      description: [now('A Mangekyō Sharingan gained by transplanting a close relative\'s Mangekyō. It no longer loses its sight with use, and its powers grow stronger.')],
    },
    'infinite-tsukuyomi': {
      tagline: 'A genjutsu cast on the whole world.',
      classification: ['genjutsu'],
      description: [now('A genjutsu reflected off the moon onto every living person at once, trapping them in a dream of their ideal world while the God Tree draws out their chakra.')],
    },

    /* -------------------- Other eyes and bloodlines -------------------- */
    'gentle-fist': {
      tagline: 'The Hyūga clan\'s strikes on the chakra network.',
      classification: ['taijutsu'],
      description: [now('The Hyūga clan\'s fighting style. Seeing the chakra system with the Byakugan, the user strikes it with chakra in their palms, damaging the organs inside or closing the points chakra flows through, without needing to break the skin.')],
    },
    'boil-release': {
      tagline: 'Water and fire, mixed into corrosive vapour.',
      classification: ['kekkei-genkai'],
      description: [now('A combined nature of fire and water: a corrosive vapour, acidic enough to melt flesh and metal.')],
    },
    'lava-release': {
      tagline: 'Fire and earth, mixed into molten rock.',
      classification: ['kekkei-genkai'],
      description: [now('A combined nature of fire and earth that produces lava — spat, sprayed, or shaped into quicklime that hardens on contact.')],
    },
    'magnet-release': {
      tagline: 'Magnetised sand of iron or gold.',
      classification: ['kekkei-genkai'],
      description: [now('A rare nature that magnetises what the user\'s chakra touches. Its best-known form is iron sand, shaped into spikes, walls and blades; the Fourth Kazekage used gold dust.')],
    },
    'storm-release': {
      reveal: reveal(464, read(461, 'Kumogakure vs Taka.')),
      tagline: 'Water and lightning, fired as beams of light.',
      classification: ['kekkei-genkai'],
      description: [now('A combined nature of lightning and water. Its user can fire bending beams of light that chase their target.')],
    },
    'explosion-release': {
      tagline: 'Chakra that turns matter into a bomb.',
      classification: ['kekkei-genkai'],
      description: [now('A combined nature of earth and lightning that makes chakra-infused matter explode. Deidara shapes it into clay sculptures; others need only a touch.')],
    },
    shikotsumyaku: {
      tagline: 'The Kaguya clan\'s control of bone.',
      classification: ['kekkei-genkai'],
      description: [now('The Kaguya clan\'s bloodline: the user controls their own skeleton, growing bones through the skin as swords, spears and armour, and making them harder than steel.')],
    },
    'jugo-s-clan-s-kekkei-genkai': {
      reveal: reveal(349, read(349, 'Where the seals came from.')),
      tagline: 'A body that absorbs natural energy.',
      classification: ['kekkei-genkai'],
      description: [
        now('Jūgo\'s clan absorbs natural energy without training, transforming their bodies into weapons — at the cost of a murderous rage they cannot always control.'),
        now('Orochimaru studied it to create his cursed seals.'),
      ],
    },
    'sakon-and-ukon-s-kekkei-genkai': {
      reveal: reveal(204, read(204, 'Inside Kiba.')),
      tagline: 'Two brothers in one body.',
      classification: ['kekkei-genkai'],
      description: [now('Sakon and Ukon can merge their bodies at a cellular level: one brother lives inside the other, or slips into an enemy\'s body to destroy it from within.')],
    },

    /* -------------------- Tailed beasts -------------------- */
    'tailed-beast-ball': {
      tagline: 'A compressed sphere of a tailed beast\'s chakra.',
      classification: ['ninjutsu'],
      description: [now('A tailed beast\'s signature attack: positive and negative chakra compressed into a dark sphere and fired as a devastating blast.')],
    },
    'tailed-beast-chakra-arms': {
      tagline: 'Arms of a tailed beast\'s chakra.',
      classification: ['ninjutsu'],
      description: [now('Extra limbs shaped from a tailed beast\'s chakra, extended from a jinchūriki\'s shroud to grab, strike or shield.')],
    },
    'tailed-beast-telepathy': {
      reveal: reveal(567, read(567, 'The beasts speak.')),
      tagline: 'Tailed beasts speaking mind to mind.',
      classification: ['ninjutsu'],
      description: [now('The tailed beasts and their hosts can speak with one another without words, and meet inside a shared space of the mind.')],
    },
    'truth-seeking-ball': {
      tagline: 'Black orbs of all five natures and yin–yang.',
      classification: ['ninjutsu'],
      description: [now('Black spheres made of all five nature transformations combined with yin and yang. They can take any shape — a staff, a shield, a projectile — and erase most ninjutsu they touch.')],
    },

    /* -------------------- Senjutsu -------------------- */
    'frog-kata': {
      tagline: 'Taijutsu powered by natural energy.',
      classification: ['taijutsu'],
      description: [now('The fighting style of the toad sages. A user in Sage Mode surrounds their body with natural energy, so blows land even when they seem to miss.')],
    },
    'sage-art-goemon': {
      tagline: 'Fire, wind and toad oil in one blast.',
      classification: ['ninjutsu'],
      description: [now('A combined sage technique of Jiraiya and the two toad elders: oil from one toad, fire from Jiraiya and wind from the other, spat out together as a burning flood.')],
    },
    'six-paths-sage-mode': {
      reveal: reveal(673, read(673, 'A new power.')),
      tagline: 'Sage Mode with the power of the Six Paths.',
      classification: ['ninjutsu'],
      description: [now('The form Naruto takes after the Sage of the Six Paths gives him his power: a golden cloak of Kurama\'s chakra with Sage Mode, truth-seeking balls, and the ability to fly and to heal.')],
    },

    /* -------------------- Leaf -------------------- */
    'wind-release-rasenshuriken': {
      reveal: reveal(343, read(339, 'The new technique.'), read(341, 'The decoy.')),
      tagline: 'The Rasengan, completed with wind.',
      classification: ['ninjutsu'],
      description: [
        now('Naruto\'s completion of the Rasengan: wind chakra added to the sphere forms a whirling shuriken of blades. It strikes the target at the level of its cells, so finely that nothing can be healed.'),
        now('At first it damaged Naruto\'s own arm almost as badly as his opponent.'),
        at(418, 'In Sage Mode he learned to throw it.', read(418, 'Sage Naruto.')),
      ],
    },
    'sexy-technique': {
      reveal: reveal(1, read(1, 'Naruto paints the Hokage Monument.')),
      tagline: 'Naruto\'s first original technique.',
      classification: ['ninjutsu'],
      description: [now('Naruto\'s own transformation: he turns into a beautiful woman wrapped in smoke, to stun anyone with a weakness for it. It floored the Third Hokage on its first outing.')],
    },
    'shadow-of-the-dancing-leaf': {
      reveal: reveal(52, read(52, 'The rule for the Front Lotus.')),
      tagline: 'Following an opponent into the air.',
      classification: ['taijutsu'],
      description: [now('A taijutsu move in which the user kicks an opponent into the air and follows like a shadow just behind them, setting up attacks like the Front Lotus.')],
    },
    'strong-fist': {
      tagline: 'Might Guy\'s style of taijutsu.',
      classification: ['taijutsu'],
      description: [now('The hard-hitting taijutsu style of Might Guy and Rock Lee, built on speed and raw force rather than chakra, and on the Eight Gates.')],
    },
    'water-clone-technique': {
      reveal: reveal(12, read(12, 'Clone against clone.')),
      tagline: 'Copies of the user made of water.',
      classification: ['ninjutsu'],
      description: [now('Creates copies of the user from water. They can fight on their own, but only at a fraction of the user\'s strength, and they cannot stray too far.')],
    },
    'water-release-great-waterfall-technique': {
      reveal: reveal(15, read(15, 'The mirror fight.')),
      tagline: 'A torrent of water crashing down.',
      classification: ['ninjutsu'],
      description: [now('Raises a huge mass of water and brings it down on the enemy like a waterfall.')],
    },
    'water-release-water-dragon-bullet-technique': {
      reveal: reveal(15, read(15, 'The mirror fight.')),
      tagline: 'A dragon of water.',
      classification: ['ninjutsu'],
      description: [now('Shapes nearby water into a great dragon that slams into the target. It needs a long chain of hand signs — Kakashi copied it from Zabuza seal for seal.')],
    },
    'wood-clone-technique': {
      reveal: reveal(293, read(293, 'A wood clone.')),
      tagline: 'Clones grown from wood.',
      classification: ['ninjutsu'],
      description: [now('Wood Release clones that can travel far from the user and blend into trees. Unlike shadow clones, they do not vanish with a single blow.')],
    },
    'wood-release-wood-dragon-technique': {
      reveal: reveal(608, read(608, 'Madara\'s wood dragon.')),
      tagline: 'A dragon of wood that drains chakra.',
      classification: ['ninjutsu'],
      description: [now('A huge dragon of wood that wraps around its target and drains its chakra — the First Hokage\'s way of subduing even tailed beasts.')],
    },
    'four-red-yang-formation': {
      reveal: reveal(632, read(632, 'Contained.')),
      tagline: 'A barrier raised by four users together.',
      classification: ['ninjutsu'],
      description: [now('A barrier raised by four users standing at its corners, strong enough to hold back even a tailed beast. The reanimated Hokage used it to contain the Ten-Tails.')],
    },
    'chakra-scalpel': {
      reveal: reveal(88, read(88, 'A scalpel at Sasuke\'s throat.')),
      tagline: 'Blades of chakra that cut from the inside.',
      classification: ['ninjutsu'],
      description: [now('A medical technique: chakra honed to a blade at the user\'s fingertips. In surgery it cuts without opening the skin; in a fight it severs muscles and tendons the same way.')],
    },
    'combination-transformation': {
      reveal: reveal(203, read(203, 'The two-headed wolf.')),
      tagline: 'Two partners transformed into one.',
      classification: ['ninjutsu'],
      description: [now('Two partners merge their transformation into one larger creature. Kiba and Akamaru use it to become a giant two-headed wolf.')],
    },
    'parasitic-destruction-insect-technique': {
      reveal: reveal(69, read(69, 'Shino\'s insects.')),
      tagline: 'The Aburame clan\'s chakra-eating insects.',
      classification: ['ninjutsu'],
      description: [now('The Aburame clan lives in symbiosis with insects that nest in their bodies. The insects eat chakra, track scents, and swarm an enemy to drain them dry.')],
    },
    'hidden-shadow-snake-hands': {
      reveal: reveal(50, read(50, 'Anko confronts Orochimaru.')),
      tagline: 'Snakes launched from the sleeve.',
      classification: ['ninjutsu'],
      description: [now('Snakes shoot from the user\'s sleeve to bite and bind a target. A technique of Orochimaru\'s, which his student Anko also learned.')],
    },
    iaido: {
      reveal: reveal(465, read(465, 'Mifune\'s blade.')),
      tagline: 'The samurai\'s art of the drawn blade.',
      classification: ['taijutsu'],
      description: [now('The samurai\'s sword art: a single cut made in the instant the blade leaves its sheath, often with chakra flowing through the steel.')],
    },
    'earth-release-earth-style-wall': {
      reveal: reveal(630, read(630, 'A thousand earth walls.')),
      tagline: 'A wall of earth raised from the ground.',
      classification: ['ninjutsu'],
      description: [now('Raises a thick wall of earth to block an attack. In the war the Alliance raised walls by the hundred against the Ten-Tails.')],
    },
  },
  archive: {},
};
