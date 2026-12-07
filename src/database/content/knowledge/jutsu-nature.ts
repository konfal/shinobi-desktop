import type { Enrichment } from '../../enrich.ts';
import { at, epilogue, now, read, sequel } from '../enrichmentKit.ts';

import { S, fact } from './kit.ts';

/**
 * Nature transformations: the basic elemental techniques, and the kekkei
 * genkai that combine two natures — or rewrite the body — through bloodline.
 */
const j = (id: string) => ({ kind: 'jutsu' as const, id });
const c = (id: string) => ({ kind: 'clan' as const, id });

/** A combined nature: "fire + water" etc. */
const combo = (a: string, b: string) => fact('Natures combined', `${a} and ${b}`);

const KG = 'Kekkei genkai: a power passed down by blood that cannot simply be learned. Combined natures like this one fuse two basic elements into a new one at the moment the chakra is moulded.';

export const jutsuNature: Pick<Enrichment, 'jutsu' | 'archive'> = {
  archive: {},
  jutsu: {
    /* Water ----------------------------------------------------------- */
    'water-clone-technique': {
      facts: [fact('Nature', 'Water'), fact('Strength', 'About a tenth of the user\'s power'), at(12, { label: 'Notable user', value: 'Zabuza Momochi' }, read(12, 'Clone against clone.'))],
      sections: [
        S('how',
          now('Water is shaped into copies of the user. Unlike illusory clones they are solid and can fight, but each carries only a fraction of the user\'s strength, and they cannot stray far from the original.'),
          at(12, 'Zabuza used water clones to hold Kakashi in his Water Prison while the clones dealt with the genin — and Kakashi, copying the technique with his Sharingan, turned the trick back on him.', read(12, 'Clone against clone.')),
        ),
      ],
      related: [now(j('shadow-clone'))],
    },
    'water-release-water-dragon-bullet-technique': {
      facts: [fact('Nature', 'Water'), fact('Hand seals', 'Forty-four'), at(15, { label: 'Notable users', value: 'Zabuza Momochi; Kakashi Hatake, who copied it' }, read(15, 'The mirror fight.'))],
      sections: [
        S('how',
          now('The user shapes a large body of water into a dragon that slams into the target. It needs a long chain of hand signs, and works best where there is already water to draw on.'),
          at(15, 'In their battle on the lake, Kakashi copied Zabuza\'s signs as he made them, and the two dragons met head-on.', read(15, 'The mirror fight.')),
        ),
      ],
      related: [at(15, j('water-release-great-waterfall-technique'), read(15, 'The next move.')), now(j('sharingan'))],
    },
    'water-release-great-waterfall-technique': {
      facts: [fact('Nature', 'Water'), at(15, { label: 'Notable user', value: 'Kakashi Hatake' }, read(15, 'The mirror fight.'))],
      sections: [
        S('how',
          now('Raises a huge mass of water and brings it down on the enemy like a waterfall.'),
          at(15, 'Kakashi used it to finish his fight with Zabuza: he had read his opponent so completely that he cast the technique before Zabuza could.', read(15, 'The mirror fight.')),
        ),
      ],
      related: [now(j('water-release-water-dragon-bullet-technique'))],
    },
    'water-release-water-bullet-technique': {
      facts: [fact('Nature', 'Water')],
      sections: [S('how', now('The user fires compressed water from the mouth as a bullet or a stream. The pressure, not the volume, is what does the damage.'))],
      related: [],
    },
    'water-release-water-formation-wall': {
      facts: [fact('Nature', 'Water'), fact('Type', 'Defensive')],
      sections: [
        S('how',
          now('The user spits or calls up water to form a wall around themselves, blocking attacks — especially fire.'),
          at(560, 'In the war, many Allied ninja raised water walls together to stop the vast fire of the revived Madara.', read(560, 'Against an army.')),
        ),
      ],
      related: [],
    },

    /* Wind, fire, earth, lightning ------------------------------------- */
    'wind-release-breakthrough': {
      facts: [fact('Nature', 'Wind')],
      sections: [S('how', now('Releases a powerful gust from the mouth or hands to blow the enemy away, or to scatter weapons and smoke. Wind is strong against lightning and is itself weak to fire.'))],
      related: [now(j('wind-release-great-breakthrough'))],
    },
    'wind-release-great-breakthrough': {
      facts: [fact('Nature', 'Wind')],
      sections: [S('how', now('A stronger form of Breakthrough: a blast of wind able to uproot trees and tear apart the ground.'))],
      related: [now(j('wind-release-breakthrough'))],
    },
    'fire-release-phoenix-sage-fire-technique': {
      facts: [fact('Nature', 'Fire'), fact('Clan', 'Uchiha')],
      sections: [
        S('how',
          now('The user spits a volley of small fireballs that fly in different directions. Shuriken can be hidden inside them, so a target who dodges the flames still has to deal with the blades.'),
        ),
      ],
      related: [now(j('great-fireball'))],
    },
    'earth-release-earth-style-wall': {
      facts: [fact('Nature', 'Earth'), fact('Type', 'Defensive')],
      sections: [
        S('how',
          now('The user raises a thick wall of earth to stop an attack. Several users can combine their walls into a barrier able to hold back far stronger techniques.'),
          at(630, 'When the Ten-Tails fired on the Allied forces, they raised walls by the hundred to absorb the blast.', read(630, 'A thousand earth walls.')),
        ),
      ],
      related: [],
    },
    'earth-release-hiding-like-a-mole-technique': {
      facts: [fact('Nature', 'Earth')],
      sections: [S('how', now('The user tunnels through the ground to hide, to approach unseen, or to strike from below — and to escape from danger at the last moment.'))],
      related: [],
    },
    'lightning-release-purple-electricity': {
      facts: [fact('Nature', 'Lightning'), at(700, { label: 'Continuity', value: 'After the war (sequel material)' }, epilogue, sequel('Purple Electricity.'))],
      sections: [
        S('history',
          at(700, 'After the war Kakashi no longer had a Sharingan, and with it lost the techniques he had copied. Purple Electricity is the lightning technique he developed in its place.', epilogue, sequel('Kakashi after the war.')),
        ),
      ],
      related: [now(j('chidori'))],
    },

    /* Combined natures and other bloodlines --------------------------- */
    'ice-release': {
      facts: [combo('Wind', 'Water'), fact('Clan', 'Yuki'), now({ label: 'Notable user', value: 'Haku' }, read(24, 'Demonic Mirroring Ice Crystals.'))],
      sections: [
        S('how', now(KG), now('Ice Release lets its user create ice from nothing, even where there is no water.')),
        S('history',
          now('Haku used it to build a dome of ice mirrors around Sasuke and Naruto, moving between the mirrors faster than the eye could follow.', read(24, 'Demonic Mirroring Ice Crystals.'), read(25, 'Naruto enters the mirrors.')),
          at(29, 'Haku grew up in the Land of Water, where bloodline users were feared and hunted after its civil wars. When his power showed itself, his own father turned on the family — and Zabuza, who later found him alone, was the first to give his existence a purpose.', read(29, 'Haku\'s past.'), read(29, 'A life as Zabuza\'s tool.')),
        ),
      ],
      related: [now(c('yuki'))],
    },
    'boil-release': {
      facts: [combo('Fire', 'Water'), at(466, { label: 'Notable user', value: 'Mei Terumi, the Fifth Mizukage' }, read(466, 'Lava and vapour.'))],
      sections: [
        S('how', now(KG), now('Boil Release produces a hot, acidic vapour that melts flesh and metal alike.')),
        S('history', at(466, 'The Mizukage turned it on Sasuke at the Kage Summit, alongside her Lava Release.', read(466, 'Lava and vapour.'))),
      ],
      related: [now(j('lava-release')), at(684, j('boil-release-unrivalled-strength'), read(684, 'The Five-Tails\' version.'))],
    },
    'boil-release-unrivalled-strength': {
      facts: [fact('Source', 'The Five-Tails\' power')],
      sections: [S('how', now('Steam built up inside the body and released with each blow, turning punches into explosions of force. It draws on the power of the Five-Tails, a beast of steam.'))],
      related: [now(j('boil-release'))],
    },
    'lava-release': {
      facts: [combo('Fire', 'Earth'), at(565, { label: 'Notable users', value: 'Mei Terumi; Rōshi, the Four-Tails\' host' }, read(466, 'Mei.'), read(565, 'Rōshi.'))],
      sections: [
        S('how', now(KG), now('Lava Release produces molten rock — spat, sprayed or coated over the body — and, in some hands, quicklime that hardens instantly to trap a target.')),
        S('history', at(565, 'The reanimated Rōshi coated himself in lava to fight Naruto, the heat searing anyone who touched him.', read(565, 'Lava and claws.'))),
      ],
      related: [now(j('boil-release'))],
    },
    'storm-release': {
      facts: [combo('Lightning', 'Water'), fact('Notable user', 'Darui of Kumogakure')],
      sections: [S('how', now(KG), now('Storm Release fires beams of energy that can bend in mid-air to chase their target.'))],
      related: [],
    },
    'scorch-release': {
      facts: [combo('Fire', 'Wind'), fact('Notable user', 'Pakura of Sunagakure')],
      sections: [
        S('how', now(KG), now('Scorch Release creates floating spheres of burning heat. Whatever they touch is dried out from inside — the water in a body evaporates, leaving a husk.')),
        S('history', now('Its best-known user, Pakura of Sunagakure, appears in the manga only as one of the dead Kabuto revived and sent against the Allied forces.', read(522, 'Pakura revived.'))),
      ],
      related: [],
    },
    'explosion-release': {
      facts: [combo('Earth', 'Lightning'), fact('Notable user', 'Deidara')],
      sections: [
        S('how', now(KG), now('Explosion Release turns chakra-infused matter into explosives. Deidara mixes it into clay that he shapes and detonates at will.')),
      ],
      related: [now(j('explosive-clay'))],
    },
    'explosive-clay': {
      facts: [fact('User', 'Deidara'), fact('Nature', 'Explosion Release'), at(360, { label: 'Built to beat', value: 'The Sharingan' }, read(360, 'Years of preparation.'))],
      sections: [
        S('how',
          now('Mouths on Deidara\'s palms chew clay and knead explosive chakra into it. He shapes it into birds, spiders and other creatures that fly or crawl to their target and explode. Deidara calls this art: "art is an explosion."'),
          at(277, 'He grades his clay from small C1 creatures to massive bombs, and can make clay clones of himself as decoys.', read(277, 'A clay clone.')),
        ),
        S('history',
          at(360, 'Deidara had trained for years to beat the Sharingan, which had once humiliated him.', read(360, 'Years of preparation.')),
          at(362, 'Against Sasuke he finally turned himself into a bomb — his final, ultimate art.', read(362, 'C0.')),
        ),
      ],
      related: [now(j('explosion-release'))],
    },
    'magnet-release': {
      facts: [fact('Notable users', 'The Third and Fourth Kazekage'), at(268, { label: 'Best-known form', value: 'Iron Sand' }, read(268, 'Iron Sand.'))],
      sections: [
        S('how', now('A rare nature that magnetises whatever the user\'s chakra touches, letting them gather and shape metal dust or other matter.')),
        S('history',
          at(268, 'The Third Kazekage\'s Iron Sand was feared in its time. Sasori turned the Kazekage\'s body into a puppet that kept the ability, and used it against Chiyo and Sakura.', read(268, 'Iron Sand.'), read(270, 'Sakura falls.')),
          at(546, 'The Fourth Kazekage — Gaara\'s father — used Gold Dust in the same way, and faced his son with it in the war.', read(546, 'Old and new Kage.')),
        ),
      ],
      related: [at(268, j('puppet-technique'), read(268, 'The human puppet.'))],
    },
    'wood-release': {
      facts: [combo('Earth', 'Water'), fact('Original user', 'Hashirama Senju, the First Hokage'), at(291, { label: 'Other users', value: 'Yamato, through Hashirama\'s cells' }, read(291, 'Orochimaru gave Yamato his Wood Release.'))],
      sections: [
        S('how', now('Hashirama Senju\'s signature power: trees, roots and wooden structures called up from chakra. It combines earth and water, and with it Hashirama could even restrain the tailed beasts.')),
        S('history',
          now('Revived against his will by Orochimaru, the First Hokage turned it on his own student\'s student, the Third Hokage.', read(120, 'Fire, water and wood.')),
          at(291, 'For decades no one could reproduce it. Orochimaru implanted Hashirama\'s cells into children in his experiments; only one, Yamato, survived and gained the power.', read(291, 'Three tails.')),
          at(608, 'Madara, who had taken Hashirama\'s cells, used it in the war.', read(608, 'Madara\'s wood dragon.')),
        ),
      ],
      related: [at(293, j('wood-clone-technique'), read(293, 'Wood clones.')), at(608, j('wood-release-wood-dragon-technique'), read(608, 'The wood dragon.')), now(c('senju'))],
    },
    'wood-clone-technique': {
      facts: [fact('Requirements', 'Wood Release'), fact('Notable user', 'Yamato')],
      sections: [S('how',
        now('Wooden copies of the user that can travel far away and blend into trees. Unlike shadow clones they do not dissolve at a blow, and they report what they see.'),
        at(293, 'Yamato sent one after the four-tailed Naruto to keep track of him.', read(293, 'A wood clone.')),
      )],
      related: [now(j('wood-release'))],
    },
    'wood-release-wood-dragon-technique': {
      facts: [fact('Requirements', 'Wood Release'), fact('Effect', 'Drains chakra while it binds')],
      sections: [S('how',
        now('A huge dragon of wood that coils around its target and drains its chakra — a way of subduing even a tailed beast.'),
        at(608, 'Madara used it to drain Kurama\'s chakra, breaking Naruto\'s Tailed Beast Mode.', read(608, 'Madara\'s wood dragon.')),
      )],
      related: [now(j('wood-release'))],
    },
    'wood-release-great-forest-technique': {
      facts: [fact('Requirements', 'Wood Release')],
      sections: [S('how', now('Grows a mass of trees from the user\'s arm or the ground, to strike and to bind.'))],
      related: [now(j('wood-release'))],
    },
    'wood-release-secret-technique-nativity-of-a-world-of-trees': {
      facts: [fact('Requirements', 'Wood Release'), fact('User', 'Hashirama Senju')],
      sections: [S('how', now('The First Hokage\'s secret technique: in moments, an entire forest rises across a battlefield, its trees crushing and binding everything in their path.'))],
      related: [now(j('wood-release'))],
    },
    shikotsumyaku: {
      aliases: [now('Dead Bone Pulse')],
      facts: [fact('Clan', 'Kaguya'), now({ label: 'Notable user', value: 'Kimimaro' }, read(199, 'Kimimaro.'))],
      sections: [
        S('how', now('The Kaguya clan\'s bloodline: the user controls their own skeleton, growing bones out through the skin as blades, armour and spears, and regrowing them at will.')),
        S('history',
          at(217, 'Kimimaro, its last known user, fought Lee and Gaara to the end despite a fatal illness. Even his strongest attack, a forest of bones, could not get through Gaara\'s defence — and he died mid-strike.', read(199, 'Kimimaro.'), read(217, 'The shield holds.')),
        ),
      ],
      related: [now(c('kaguya'))],
    },
    'jugo-s-clan-s-kekkei-genkai': {
      facts: [fact('Clan', 'Jūgo\'s clan'), at(349, { label: 'Linked to', value: 'Orochimaru\'s cursed seal, created from Jūgo\'s body' }, read(349, 'Where the seals came from.'))],
      sections: [
        S('how',
          now('Jūgo\'s clan absorbs natural energy without any training, reshaping their bodies into weapons. The cost is control: the energy drives them into murderous rages.'),
          at(349, 'Orochimaru studied Jūgo to create the cursed seal — the reason those who carry it transform the way they do.', read(349, 'Where the seals came from.')),
        ),
      ],
      related: [now(c('jugo-s')), at(377, j('sage-mode'), read(377, 'Natural energy.'))],
    },
    'sakon-and-ukon-s-kekkei-genkai': {
      facts: [fact('Users', 'Sakon and Ukon of the Sound Four')],
      sections: [
        S('how',
          now('The brothers can merge their bodies at the level of cells: one lives inside the other, emerging to attack, and can even slip into an enemy\'s body to destroy it from within.'),
          at(205, 'Ukon merged with Kiba — so when Kiba stabbed himself, Ukon took the same wound and had to pull out.', read(204, 'Kiba stabs himself.'), read(205, 'Ukon pulls out.')),
        ),
      ],
      related: [],
    },
  },
};
