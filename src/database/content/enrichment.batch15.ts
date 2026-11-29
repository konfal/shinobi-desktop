import type { Enrichment, JutsuEnrichment } from '../enrich.ts';
import type { Citation, Jutsu } from '../types.ts';

import { editor, now, read, reveal } from './enrichmentKit.ts';

/**
 * Batch 15 — descriptions for the remaining techniques.
 *
 * - Sequel-era techniques (Boruto's generation) are held back until the end of
 *   the manga (ch. 700) instead of showing from chapter 1.
 * - War-era techniques get a reveal at the scene they belong to.
 * - Basic or general techniques keep their existing reveal (or none, if they
 *   had none): their text describes only how they work, nothing of the story.
 *
 * Still without text, because we cannot yet say accurately what they are in
 * the manga: Area Scanning Technique, Assassination Technique, Binding Snake
 * Glare Spell, Earth Release: Practice Brick Technique, Healing Resuscitation
 * Regeneration Technique, Human Bullet Yo-Yo, Sensing Water Sphere.
 */

type Kind = Jutsu['classification'][number];
const how = (tagline: string, classification: Kind[], ...text: string[]): JutsuEnrichment => ({
  tagline, classification, description: text.map((t) => now(t)),
});
const at = (chapter: number, cite: Citation, entry: JutsuEnrichment): JutsuEnrichment => ({ reveal: reveal(chapter, cite), ...entry });
const sequel = editor(700, 'A technique of the sequel era: held until the end of the manga.');

export const batch15: Enrichment = {
  characters: {},
  jutsu: {
    /* -------------------- Sequel era (held until ch. 700) -------------------- */
    'boruto-stream': at(700, sequel, how('Boruto\'s own style of technique.', ['ninjutsu'],
      'A technique of Boruto\'s, from the stories of his generation after the war.')),
    jogan: at(700, sequel, how('Boruto\'s mysterious eye.', ['kekkei-genkai', 'dojutsu'],
      'A rare eye that Boruto awakens in the stories of his generation. It sees flows of chakra and things hidden from ordinary sight.')),
    'parent-and-child-rasengan': at(700, sequel, how('A Rasengan made by a parent and child together.', ['ninjutsu'],
      'A Rasengan formed jointly by a parent and their child, each feeding chakra into the same sphere.')),
    'lightning-release-purple-electricity': at(700, sequel, how('Kakashi\'s purple lightning, after the Sharingan.', ['ninjutsu'],
      'A lightning technique of purple electricity, which Kakashi uses after the war, once he no longer has a Sharingan to copy with.')),

    /* -------------------- The war -------------------- */
    'boil-release-unrivalled-strength': at(684, read(684, 'Steam-powered.'), how('Steam that drives monstrous strength.', ['ninjutsu'],
      'The Five-Tails\' power: steam built up inside the body and released with each blow to give it overwhelming force.')),
    'continuous-tailed-beast-balls': at(572, read(572, 'Beast balls.'), how('Tailed-beast balls fired one after another.', ['ninjutsu'],
      'A barrage of tailed-beast balls, fired in quick succession instead of one at a time.')),
    'tailed-beast-full-charge': at(572, read(572, 'Beast balls.'), how('A tailed beast\'s full-body charge.', ['ninjutsu'],
      'A tailed beast throws its whole weight and chakra into a single ramming charge.')),
    'wisdom-wolf-decay': at(673, read(673, 'A new power.'), how('The Six-Tails\' corrosive power.', ['ninjutsu'],
      'A technique drawing on the Six-Tails\' corrosive power.')),
    'flying-thunder-god-slash': at(640, editor(640, 'Minato and Tobirama strike together through Flying Thunder God.'), how('A sword stroke delivered by teleport.', ['ninjutsu'],
      'A sword stroke delivered in the instant of a Flying Thunder God teleport, so the target is cut before they see the user arrive.')),
    'susanoo-fist': at(392, read(392, 'Susanoo.'), how('A blow from a Susanoo\'s giant fist.', ['dojutsu'],
      'The giant chakra warrior of the Mangekyō Sharingan, striking with its fist.')),

    /* -------------------- Techniques with a known reveal -------------------- */
    'flying-thunder-god-technique': how('Instant teleport to a marked point.', ['ninjutsu'],
      'Its user marks people, weapons or places with a special formula, then teleports to any mark instantly. The Fourth Hokage\'s mastery of it made him the fastest shinobi of his time.'),
    'flying-thunder-formation-technique': how('Teleporting others by Flying Thunder God.', ['ninjutsu'],
      'Several users combine their chakra to send someone else, rather than themselves, to a Flying Thunder God mark.'),
    'explosive-clay': how('Deidara\'s exploding sculptures.', ['ninjutsu'],
      'Clay kneaded with explosive chakra by the mouths in Deidara\'s palms, shaped into birds, spiders and other creatures that fly or crawl to their target and explode.'),
    'fang-rotating-fang': how('Kiba and Akamaru, spinning like drills.', ['taijutsu'],
      'Kiba and his dog spin at high speed and drill into their target from two directions at once.'),
    'passing-fang': how('A spinning charge that passes through the target.', ['taijutsu'],
      'An Inuzuka spinning attack that tears straight through the target and out the other side.'),
    'shadow-shuriken-technique': how('A second shuriken hidden in the first one\'s shadow.', ['ninjutsu'],
      'Two shuriken thrown as one: the second hides in the shadow of the first, so a target who dodges or blocks the first is hit by the second.'),
    'silent-killing': how('Killing without a sound.', ['taijutsu'],
      'The art of killing in silence and unseen — often under cover of mist — mastered by the assassins of the Hidden Mist.'),
    'earth-release-hiding-like-a-mole-technique': how('Moving underground.', ['ninjutsu'],
      'The user tunnels through the ground to hide, approach unseen or strike from below.'),
    'mystical-palm-technique': how('Healing with chakra in the palms.', ['ninjutsu'],
      'The basic healing technique of medical ninja: chakra from the palms speeds the body\'s own repair of wounds.'),
    'katsuyu-immense-network-healing': how('Healing spread across a battlefield by slugs.', ['ninjutsu'],
      'Katsuyu splits into countless small slugs that attach to the wounded and pass on a healer\'s chakra, so one medic can treat thousands at once.'),
    'mind-body-transmission-technique': how('Linking many minds at once.', ['ninjutsu'],
      'A Yamanaka technique that links the minds of many people so they can hear each other\'s thoughts across great distances.'),
    'reverse-summoning-technique': how('Being summoned by one\'s own summons.', ['ninjutsu'],
      'A summoned creature\'s realm calls the summoner to them, instead of the other way round.'),
    'sage-transformation': how('Taking on the features of a sage\'s animal.', ['ninjutsu'],
      'In Sage Mode the user\'s body takes on the features of the animal they trained with — a toad\'s warts, a snake\'s scales.'),
    'sensing-technique': how('Feeling the chakra of others.', ['ninjutsu'],
      'The ability of sensor-type ninja to feel other people\'s chakra — where they are, how many, and sometimes what they feel.'),
    'six-paths-senjutsu': how('Senjutsu with the power of the Six Paths.', ['ninjutsu'],
      'Senjutsu at the level of the Sage of the Six Paths himself, which can affect what ordinary ninjutsu cannot.'),
    'six-paths-technique': how('The powers of the Sage of the Six Paths.', ['dojutsu'],
      'The techniques of the Sage of the Six Paths, born of the Rinnegan.'),
    'six-paths-yin-power': how('The Sage\'s power of the spirit.', ['dojutsu'],
      'The Yin half of the Sage of the Six Paths\' power, carried in the Rinnegan, governing the spirit and imagination.'),
    'regeneration-ability': how('Healing almost instantly.', ['ninjutsu'],
      'The ability to regrow injured flesh in moments, from special cells or chakra.'),
    'scorch-release': how('Fire and wind, that burn the water out of a body.', ['kekkei-genkai'],
      'A combined nature of fire and wind. Its user\'s burning spheres evaporate the water in whatever they touch, leaving the target dried and dead.'),

    /* -------------------- General techniques (no story content) -------------------- */
    'body-flicker-technique': how('Moving faster than the eye can follow.', ['ninjutsu'],
      'A high-speed movement technique that carries the user to a nearby point almost instantly.'),
    'chakra-enhanced-strength': how('Chakra focused for monstrous strength.', ['ninjutsu'],
      'Chakra gathered and released at the precise moment of impact, giving a single blow enough force to shatter the ground.'),
    'chakra-transfer-technique': how('Giving one\'s chakra to another.', ['ninjutsu'],
      'Passing chakra directly into someone else to restore or strengthen them.'),
    'calorie-control': how('The Akimichi\'s fuel.', ['ninjutsu'],
      'The Akimichi clan\'s way of turning stored calories into chakra — the reason they eat so much.'),
    'partial-multi-size-technique': how('Enlarging only part of the body.', ['ninjutsu'],
      'An Akimichi technique that swells a single part of the body — an arm, a hand — to giant size.'),
    'formation-ino-shika-cho': how('The Yamanaka, Nara and Akimichi fighting as one.', ['ninjutsu'],
      'The coordinated attack of the Ino–Shika–Chō trio: the Nara binds the enemy, the Yamanaka takes their mind, the Akimichi strikes.'),
    'psycho-mind-transmission': how('Speaking and reading mind to mind.', ['ninjutsu'],
      'A Yamanaka technique to pass thoughts directly into another person\'s mind, or draw out what they know.'),
    'many-hidden-shadow-snake-hands': how('A swarm of snakes from the sleeves.', ['ninjutsu'],
      'Many snakes launched at once from the user\'s sleeves to bite and bind.'),
    'soft-physique-modification': how('A body that bends and stretches like a snake.', ['ninjutsu'],
      'The user makes their body supple enough to stretch the neck and limbs and coil around an opponent.'),
    'orochimaru-style-body-replacement-technique': how('Shedding a damaged body.', ['ninjutsu'],
      'Escaping a wounded body by shedding it whole, like a snake its skin.'),
    'hiding-in-surface-technique': how('Merging into walls and floors.', ['ninjutsu'],
      'The user melds into a surface — a wall, a tree, the ground — to hide or move unseen.'),
    'telescope-technique': how('Watching far-off places through a crystal ball.', ['ninjutsu'],
      'Lets the user watch distant places, and the people in them, through a crystal ball.'),
    'water-release-water-bullet-technique': how('Bullets of water.', ['ninjutsu'],
      'The user fires compressed water from the mouth as a bullet or stream.'),
    'water-release-water-formation-wall': how('A wall of water.', ['ninjutsu'],
      'Raises a wall of water around the user to block attacks.'),
    'wind-release-breakthrough': how('A blast of wind.', ['ninjutsu'],
      'Releases a powerful gust of wind from the mouth or hands to blow away the enemy.'),
    'wind-release-great-breakthrough': how('A great blast of wind.', ['ninjutsu'],
      'A stronger form of Breakthrough: a gust strong enough to tear up trees.'),
    'fire-release-phoenix-sage-fire-technique': how('A volley of small fireballs.', ['ninjutsu'],
      'The user spits a volley of small fireballs. Shuriken hidden inside them make them harder still to avoid.'),
    'summoning-food-cart-destroyer-technique': how('Dropping a giant toad on the enemy.', ['ninjutsu'],
      'Summoning a giant toad in mid-air, so that it lands on the enemy with its full weight.'),
    'wood-release-great-forest-technique': how('A forest grown on command.', ['ninjutsu'],
      'Wood Release that grows a mass of trees from the user\'s arm or the ground to strike and bind.'),
    'wood-release-secret-technique-nativity-of-a-world-of-trees': how('A whole forest summoned at once.', ['ninjutsu'],
      'A secret Wood Release technique that raises an entire forest in moments, over a whole battlefield.'),
  },
  archive: {},
};
