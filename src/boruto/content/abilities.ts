import { G, at, p, tbv } from './kit.ts';
import type { BorutoEntry } from './schema.ts';

/**
 * Abilities and power systems of the Boruto era. Each family uses the
 * fields that fit it: Karma has a mechanism and limits, a dōjutsu has a
 * profile, a tool has a function. Users are links on the users' records.
 */
export const abilities: BorutoEntry[] = [
  {
    id: 'karma', kind: 'ability', name: 'Karma', nameJp: '楔',
    aliases: [{ value: 'Kāma' }],
    kanji: '楔', kanjiMeaning: 'Wedge — the word the story uses for Karma',
    tagline: 'A seal an Ōtsutsuki leaves on a chosen vessel.',
    era: 'chunin-exams', importance: 'major', sources: ['manga', 'anime'], gate: G.momoshiki,
    ability: {
      type: 'karma',
      profile: [
        { label: 'Origin', value: 'Ōtsutsuki clan' },
        { label: 'Appears as', value: 'A diamond-shaped mark that spreads in black lines when active' },
        { label: 'Known bearers', value: 'Boruto (Momoshiki)', gate: G.momoshiki },
        { label: 'Known bearers', value: 'Kawaki and Jigen (Isshiki)', gate: G.isshikiReveal },
      ],
      mechanism: [
        p('An Ōtsutsuki marks a vessel, and the mark holds that Ōtsutsuki’s information.'),
        p('When active, it lets the bearer absorb ninjutsu and draw on powers beyond their own.'),
        p('Over time the Karma works to rebuild its owner inside the bearer: the bearer becomes the Ōtsutsuki’s means of rebirth.', G.isshikiReveal),
      ],
      limits: [
        p('Drawing on it strains the bearer’s body.'),
        p('A vessel’s body can wear out under the Ōtsutsuki’s power, as Jigen’s does.', G.isshikiReveal),
      ],
    },
    overview: [p('The Karma ties the Boruto story to the Ōtsutsuki. It is power and threat at once: what makes the bearer stronger is also how they are being replaced.')],
    links: [
      { to: 'otsutsuki-clan', type: 'origin', note: 'An Ōtsutsuki technique' },
      { to: 'momoshiki-otsutsuki', type: 'origin', note: 'Boruto’s Karma' },
      { to: 'isshiki-otsutsuki', type: 'origin', note: 'Jigen’s and Kawaki’s Karma', gate: G.isshikiReveal },
    ],
  },
  {
    id: 'scientific-ninja-tools', kind: 'ability', name: 'Scientific Ninja Tools', nameJp: '科学忍具',
    kanji: '科', kanjiMeaning: 'Science',
    aliases: [{ value: 'Shinobi-Ware', gate: G.kara }],
    tagline: 'Technology that lets anyone use stored techniques.',
    era: 'new-generation', importance: 'major', sources: ['manga', 'anime'], gate: at(3, 51),
    ability: {
      type: 'tool',
      profile: [
        { label: 'Developed in', value: 'Konohagakure' },
        { label: 'Form', value: 'A gauntlet loaded with technique scrolls' },
      ],
      mechanism: [
        p('Techniques are sealed into small scrolls.'),
        p('The scrolls are loaded into a device such as a gauntlet, which releases the technique without the user’s own chakra or hand seals.'),
        p('Built into the body, as Shinobi-Ware, they become prosthetics and implants: puppet engineering and research into Hashirama’s cells, wired in through artificial chakra pathways. Ao’s rebuilt body is the first example the story shows.', G.kara),
        p('Kara’s versions, designed by Amado, go further: Kawaki’s implants reach down to the cells of his body.', at(47, 220)),
      ],
      limits: [
        p('Their use is barred at the Chūnin Exams; Boruto is disqualified for using one.', at(7, 66)),
      ],
    },
    overview: [p('The era’s great shift: ninjutsu that can be stored and released by machine. Many shinobi distrust it; others build whole new bodies around it.')],
    links: [
      { to: 'konoha', type: 'origin', note: 'Developed there' },
      { to: 'ninja-tool-gauntlet', type: 'related', note: 'The usual device' },
      { to: 'katasuke-tono', type: 'related', note: 'Their lead developer' },
    ],
  },
  {
    id: 'sharingan', kind: 'ability', name: 'Sharingan', nameJp: '写輪眼',
    kanji: '写', kanjiMeaning: 'Copy — the copy wheel eye',
    tagline: 'The Uchiha clan’s eye.',
    canonical: { kind: 'jutsu', id: 'sharingan' }, importance: 'supporting', sources: ['manga', 'anime', 'tbv'],
    ability: {
      type: 'dojutsu',
      profile: [
        { label: 'Clan', value: 'Uchiha' },
        { label: 'Users this era', value: 'Sarada, Sasuke' },
        { label: 'Advanced form', value: 'Sarada awakens the Mangekyō', gate: tbv(24) },
      ],
    },
    overview: [p('The Uchiha dōjutsu, which reads movement and sees through illusions. Sarada carries it into the new generation.')],
    links: [{ to: 'uchiha-clan', type: 'origin', note: 'Uchiha kekkei genkai' }],
  },
  {
    id: 'byakugan', kind: 'ability', name: 'Byakugan', nameJp: '白眼',
    kanji: '白', kanjiMeaning: 'White — the white eye',
    tagline: 'The Hyūga clan’s all-seeing eye.',
    canonical: { kind: 'jutsu', id: 'byakugan' }, importance: 'supporting', sources: ['manga', 'anime'],
    ability: {
      type: 'dojutsu',
      profile: [
        { label: 'Clan', value: 'Hyūga' },
        { label: 'Users this era', value: 'Hinata, Himawari, Hiashi, Hanabi' },
      ],
    },
    overview: [p('Near-panoramic vision that sees through solid objects and the flow of chakra.')],
    links: [{ to: 'hyuga-clan', type: 'origin', note: 'Hyūga kekkei genkai' }, { to: 'gentle-fist', type: 'related', note: 'Used together' }],
  },
  {
    id: 'rinnegan', kind: 'ability', name: 'Rinnegan', nameJp: '輪廻眼',
    kanji: '輪', kanjiMeaning: 'Ring — the samsara eye',
    tagline: 'The eye of rippling rings.',
    canonical: { kind: 'jutsu', id: 'rinnegan' }, importance: 'supporting', sources: ['manga', 'anime'],
    ability: {
      type: 'dojutsu',
      profile: [
        { label: 'User this era', value: 'Sasuke' },
        { label: 'Status', value: 'Sasuke loses it fighting Isshiki', gate: G.isshikiEnd },
      ],
    },
    overview: [p('The legendary dōjutsu Sasuke carries into the new era, used to travel between dimensions in his search for the Ōtsutsuki.')],
  },
  {
    id: 'rasengan', kind: 'ability', name: 'Rasengan', nameJp: '螺旋丸',
    kanji: '螺', kanjiMeaning: 'Spiral',
    tagline: 'A sphere of spinning chakra.',
    canonical: { kind: 'jutsu', id: 'rasengan' }, importance: 'supporting', sources: ['manga', 'anime', 'tbv'],
    ability: {
      type: 'jutsu',
      profile: [
        { label: 'Classification', value: 'Ninjutsu' },
        { label: 'Hand seals', value: 'None' },
        { label: 'Users this era', value: 'Naruto, Konohamaru, Boruto' },
      ],
    },
    overview: [p('The technique handed down from the Fourth Hokage to Naruto, and from Naruto to a new generation — each of whom changes it.')],
    links: [
      { to: 'vanishing-rasengan', type: 'related', note: 'Boruto’s variation', gate: at(7, 66) },
      { to: 'rasengan-uzuhiko', type: 'related', note: 'Boruto’s later variation', gate: G.tbvStart },
    ],
  },
  {
    id: 'vanishing-rasengan', kind: 'ability', name: 'Vanishing Rasengan', nameJp: '消える螺旋丸',
    kanji: '消', kanjiMeaning: 'Vanish',
    tagline: 'Boruto’s Rasengan that disappears in flight.',
    era: 'chunin-exams', importance: 'supporting', sources: ['manga', 'anime'], gate: at(7, 66),
    ability: {
      type: 'jutsu',
      profile: [
        { label: 'Classification', value: 'Ninjutsu' },
        { label: 'Base', value: 'Rasengan' },
        { label: 'Delivery', value: 'Thrown; vanishes, then reappears before impact' },
      ],
    },
    overview: [p('Unable to make a large Rasengan, Boruto throws a small one that vanishes from sight and reappears at the target.')],
    links: [{ to: 'rasengan', type: 'origin', note: 'Based on the Rasengan' }],
  },
  {
    id: 'rasengan-uzuhiko', kind: 'ability', name: 'Rasengan Uzuhiko',
    kanji: '彦', kanjiMeaning: 'From Uzuhiko, the technique’s name',
    tagline: 'The technique Boruto built in the years away.',
    era: 'two-blue-vortex', importance: 'supporting', sources: ['tbv'], gate: G.tbvStart,
    ability: { type: 'jutsu', profile: [{ label: 'Classification', value: 'Ninjutsu' }, { label: 'Base', value: 'Rasengan' }] },
    overview: [p('A new Rasengan technique Boruto uses after his return.')],
    links: [{ to: 'rasengan', type: 'origin', note: 'Based on the Rasengan' }],
  },
  {
    id: 'iron-sand', kind: 'ability', name: 'Iron Sand', nameJp: '砂鉄',
    kanji: '鉄', kanjiMeaning: 'Iron',
    tagline: 'Magnet Release shaped from iron sand.',
    era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime'], gate: at(7, 66),
    ability: {
      type: 'kekkei-genkai',
      profile: [
        { label: 'Nature', value: 'Magnet Release' },
        { label: 'User this era', value: 'Shinki' },
      ],
    },
    overview: [p('Shinki shapes magnetised iron sand into spikes, shields and puppets.')],
  },
  {
    id: 'daikokuten', kind: 'ability', name: 'Daikokuten', nameJp: '大黒天',
    kanji: '黒', kanjiMeaning: 'Black — from Daikokuten',
    tagline: 'An Ōtsutsuki technique that summons from a space outside time.',
    era: 'kara', importance: 'supporting', sources: ['manga', 'anime'], gate: G.isshikiReveal,
    ability: {
      type: 'otsutsuki',
      profile: [
        { label: 'Origin', value: 'Isshiki Ōtsutsuki' },
        { label: 'Form', value: 'Objects — cubes, rods — called from a separate space' },
        { label: 'Later user', value: 'Kawaki', gate: G.eida },
      ],
      mechanism: [p('Objects are stored in a space where time does not flow, and called out at will.')],
    },
    overview: [p('One of the two techniques Isshiki uses against Naruto and Sasuke.')],
    links: [{ to: 'isshiki-otsutsuki', type: 'origin', note: 'His technique' }, { to: 'sukunahikona', type: 'related', note: 'Used together' }],
  },
  {
    id: 'sukunahikona', kind: 'ability', name: 'Sukunahikona', nameJp: '少名毘古那',
    kanji: '小', kanjiMeaning: 'Small',
    tagline: 'An Ōtsutsuki technique that shrinks and restores.',
    era: 'kara', importance: 'supporting', sources: ['manga', 'anime'], gate: G.isshikiReveal,
    ability: {
      type: 'otsutsuki',
      profile: [{ label: 'Origin', value: 'Isshiki Ōtsutsuki' }],
      mechanism: [p('Shrinks anything the user chooses, and returns it to full size when released.')],
    },
    overview: [p('Paired with Daikokuten: what Sukunahikona shrinks can be stored and released at full size.')],
    links: [{ to: 'isshiki-otsutsuki', type: 'origin', note: 'His technique' }, { to: 'daikokuten', type: 'related', note: 'Used together' }],
  },
  {
    id: 'baryon-mode', kind: 'ability', name: 'Baryon Mode', nameJp: '重粒子モード',
    kanji: '粒', kanjiMeaning: 'Particle — from “baryon”',
    tagline: 'Naruto and Kurama’s last transformation.',
    era: 'kara', importance: 'major', sources: ['manga', 'anime'], gate: G.isshikiEnd,
    ability: {
      type: 'transformation',
      profile: [
        { label: 'Users', value: 'Naruto with Kurama' },
        { label: 'Effect', value: 'Burns away the opponent’s life force with each contact' },
      ],
      mechanism: [p('Naruto’s and Kurama’s chakra are fused like a nuclear reaction, producing enormous power.')],
      limits: [
        p('It also consumes Naruto’s own life force.'),
        p('The cost falls on Kurama, who dies after the battle.'),
      ],
    },
    overview: [p('The form Naruto takes to fight Isshiki Ōtsutsuki.')],
    links: [{ to: 'naruto-uzumaki', type: 'user', note: 'With Kurama' }, { to: 'battle-with-isshiki', type: 'related', note: 'Used there' }],
  },
  {
    id: 'summoning-technique', kind: 'ability', name: 'Summoning Technique', nameJp: '口寄せの術',
    kanji: '召', kanjiMeaning: 'Summon',
    tagline: 'Calling a contracted creature across distance.',
    canonical: { kind: 'jutsu', id: 'summoning' }, importance: 'minor', sources: ['manga', 'anime'],
    ability: { type: 'summoning', profile: [{ label: 'Classification', value: 'Space–time ninjutsu' }, { label: 'Requires', value: 'A contract and a blood offering' }] },
    overview: [p('Summoning contracts carry on into the new era. Only users the story shows are linked here.')],
  },
];

/** Objects that matter to the story. */
export const artifacts: BorutoEntry[] = [
  {
    id: 'ninja-tool-gauntlet', kind: 'artifact', name: 'Ninja Tool Gauntlet', nameJp: '籠手',
    kanji: '籠', kanjiMeaning: 'From kote, “gauntlet”',
    tagline: 'The arm-mounted device that fires stored techniques.',
    era: 'new-generation', importance: 'minor', sources: ['manga', 'anime'], gate: at(3, 51),
    overview: [p('A gauntlet that takes scrolls of sealed techniques, the most common form of scientific ninja tool.')],
    links: [{ to: 'scientific-ninja-tools', type: 'related', note: 'Its technology' }],
  },
  {
    id: 'sasukes-forehead-protector', kind: 'artifact', name: 'Sasuke’s Forehead Protector', nameJp: '額当て',
    kanji: '額', kanjiMeaning: 'Forehead',
    tagline: 'The scratched Konoha plate Sasuke gives Boruto.',
    era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime'], gate: G.momoshiki,
    overview: [p('Sasuke’s old forehead protector, its Leaf symbol struck through. He gives it to Boruto, who wears it from then on.')],
    links: [{ to: 'sasuke-uchiha', type: 'origin', note: 'Its first owner' }, { to: 'boruto-uzumaki', type: 'related', note: 'Wears it' }],
  },
  {
    id: 'chakra-fruit', kind: 'artifact', name: 'Chakra Fruit', nameJp: 'チャクラの実',
    kanji: '実', kanjiMeaning: 'Fruit',
    tagline: 'Concentrated chakra that the Ōtsutsuki consume.',
    era: 'chunin-exams', importance: 'minor', sources: ['manga', 'anime'], gate: G.momoshiki,
    overview: [p('The Ōtsutsuki feed on chakra in the form of a fruit. Momoshiki even turns his companion Kinshiki into one.')],
    links: [{ to: 'otsutsuki-clan', type: 'related', note: 'What they seek' }, { to: 'kinshiki-otsutsuki', type: 'related', note: 'Became one' }],
  },
];
