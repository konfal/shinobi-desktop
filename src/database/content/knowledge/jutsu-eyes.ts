import type { Enrichment } from '../../enrich.ts';
import { at, epilogue, now, read, sequel } from '../enrichmentKit.ts';

import { S, fact } from './kit.ts';

/**
 * The great eyes and their powers: the Sharingan's higher stages, the
 * Rinnegan and its Six Paths, and the techniques built on them.
 */
const j = (id: string) => ({ kind: 'jutsu' as const, id });
const c = (id: string) => ({ kind: 'clan' as const, id });
const o = (id: string) => ({ kind: 'organization' as const, id });

const path = (summary: string) => fact('Part of', `The Six Paths of Pain — ${summary}`);

export const jutsuEyes: Pick<Enrichment, 'jutsu' | 'archive'> = {
  archive: {},
  jutsu: {
    /* The Sharingan's higher stages ----------------------------------- */
    'mangekyo-sharingan': {
      aliases: [now('Kaleidoscope Copy Wheel Eye')],
      facts: [
        fact('Clan', 'Uchiha'),
        at(225, { label: 'How it awakens', value: 'Through the trauma of a loved one\'s death' }, read(225, 'Shisui.'), read(605, 'Two Mangekyō.')),
        at(386, { label: 'Cost', value: 'Each use moves the user closer to blindness' }, read(386, 'A brother\'s eyes.')),
        at(392, { label: 'Powers', value: 'Unique to each user: Tsukuyomi, Amaterasu, Kamui; Susanoo with both eyes' }, read(392, 'Susanoo.'), read(276, 'Kamui.')),
      ],
      sections: [
        S('how',
          now('A stage beyond the ordinary Sharingan, its pattern different for every user. Each pair of eyes holds its own powers, and a user who awakens it in both eyes can call forth Susanoo.'),
          at(225, 'Itachi told Sasuke the condition was to kill his closest friend. That was Itachi\'s own story, not the whole truth: the eye awakens through the shock of losing someone dear, as Kakashi and Obito both did at Rin\'s death.', read(225, 'Shisui.'), read(605, 'Two Mangekyō.')),
        ),
        S('limits',
          at(386, 'Every use darkens the user\'s sight, until the eyes go blind. Madara escaped that fate only by taking his brother\'s eyes — the origin of the Eternal Mangekyō.', read(386, 'A brother\'s eyes.')),
        ),
      ],
      related: [now(j('sharingan')), now(j('tsukuyomi')), now(j('amaterasu')), at(276, j('kamui'), read(276, 'Kakashi\'s power.')), at(392, j('susanoo'), read(392, 'Susanoo.')), at(624, j('eternal-mangekyo-sharingan'), read(624, 'The eternal form.'))],
    },

    'eternal-mangekyo-sharingan': {
      facts: [
        fact('Requirements', 'A Mangekyō user who takes the Mangekyō eyes of a close relative'),
        fact('Users', 'Madara Uchiha, Sasuke Uchiha'),
        now({ label: 'Benefit', value: 'No more blindness, and stronger powers' }),
      ],
      sections: [
        S('history',
          now('Madara went blind from overusing his Mangekyō and regained his sight by taking his younger brother Izuna\'s eyes. The new eyes no longer darkened with use.', read(386, 'A brother\'s eyes.'), read(624, 'Izuna\'s eyes.')),
          now('Sasuke did the same with Itachi\'s eyes after his brother\'s death — the very thing Itachi had once pretended to want from him.'),
        ),
      ],
      related: [now(j('mangekyo-sharingan')), now(c('uchiha'))],
    },

    'genjutsu-sharingan': {
      facts: [fact('Requirements', 'Sharingan'), fact('Trigger', 'Eye contact')],
      sections: [
        S('how',
          now('Anyone who meets the eyes of a Sharingan user can be caught in an illusion. At its simplest it confuses or paralyses; at its strongest it can plant orders in a victim\'s mind or control them completely.'),
          at(510, 'Tobi used it to force Konan to reveal where Nagato\'s body was hidden.', read(510, 'Konan forced to speak.')),
        ),
      ],
      related: [now(j('sharingan'))],
    },

    izanagi: {
      facts: [
        fact('Classification', 'Forbidden Uchiha technique'),
        at(479, { label: 'Cost', value: 'The Sharingan that casts it goes permanently blind' }, read(479, 'Izanagi.')),
        at(479, { label: 'Notable users', value: 'Danzō Shimura, Tobi' }, read(479, 'Danzō.'), read(510, 'Tobi.')),
      ],
      sections: [
        S('how',
          now('For a short time, the user can turn reality into an illusion of their choosing: a fatal wound becomes something that never happened. The price is the eye that casts it, which goes blind for good.'),
          at(479, 'Danzō, who had implanted many Sharingan in his arm, used it again and again against Sasuke, surviving one killing blow after another until he ran out of eyes.', read(479, 'Izanagi.'), read(480, 'Turned against him.')),
        ),
        S('history',
          at(587, 'The Uchiha once used it freely. Because it let its user rewrite every outcome to suit themselves, a counter-technique was created: Izanami.', read(587, 'Izanagi and Izanami.')),
        ),
      ],
      related: [at(586, j('izanami'), read(586, 'Its counterpart.')), now(j('sharingan'))],
    },

    izanami: {
      facts: [
        fact('Classification', 'Forbidden Uchiha technique'),
        fact('Cost', 'The Sharingan that casts it goes blind'),
        at(586, { label: 'Notable use', value: 'Itachi Uchiha against Kabuto Yakushi' }, read(586, 'Izanami.')),
      ],
      sections: [
        S('how',
          now('The user records two moments in the target\'s body and joins them into a loop. The target relives the same stretch of time again and again — and the only way out is to accept who they truly are instead of trying to change the outcome.'),
          at(587, 'It was created to stop Uchiha who abused Izanagi, not to destroy them: the loop is meant to correct, and its victim can always escape it.', read(587, 'Izanagi and Izanami.')),
        ),
        S('history',
          at(667, 'Itachi used it to stop Kabuto and end the reanimation of the dead. Kabuto later broke free by accepting himself.', read(586, 'Izanami.'), read(667, 'Kabuto heals Sasuke.')),
        ),
      ],
      related: [now(j('izanagi'))],
    },

    kamui: {
      facts: [
        fact('Requirements', 'Mangekyō Sharingan'),
        at(597, { label: 'Users', value: 'Kakashi Hatake and Obito Uchiha, whose eyes share one dimension' }, read(597, 'The same dimension.')),
      ],
      sections: [
        S('how',
          now('The user warps whatever they focus on — a weapon, an explosion, part of a body — into a separate dimension. Kakashi uses it at a distance, twisting space around his target.'),
          at(278, 'It saved Team Kakashi from Deidara\'s final blast, sent into the other dimension before it could reach them.', read(278, 'The blast swallowed.')),
        ),
        S('history',
          at(597, 'The masked man\'s strange intangibility turned out to be the same power used differently: he warped the parts of himself that were attacked into the same dimension. Only one person could share Kakashi\'s eye — the owner of the other one.', read(597, 'The same dimension.'), read(597, 'How is that possible?')),
        ),
        S('limits',
          at(484, 'It exhausts its user; Kakashi often collapses after using it.', read(278, 'Kakashi collapses.'), read(484, 'Worn out from using Kamui.')),
        ),
      ],
      related: [now(j('mangekyo-sharingan'))],
    },

    'susanoo-fist': {
      facts: [fact('Requirements', 'Susanoo')],
      sections: [
        S('how',
          now('Strikes delivered by the arms of Susanoo, the chakra giant that forms around a Mangekyō user. They hit with the giant\'s full size and force.'),
        ),
      ],
      related: [now(j('susanoo'))],
    },

    'infinite-tsukuyomi': {
      aliases: [now('Eye of the Moon Plan', read(467, 'The plan named.'))],
      facts: [
        fact('Requirements', 'The Ten-Tails\' power and the Rinnegan, cast off the moon'),
        at(699, { label: 'Ended by', value: 'Naruto and Sasuke' }, read(699, 'Everyone wakes.')),
      ],
      sections: [
        S('how',
          now('A genjutsu projected onto the moon and reflected onto every living person at once. Each one is trapped in a dream of the life they would have wished for.'),
          at(681, 'Its sleepers were bound in the roots of the Divine Tree, which fed on their chakra — and Black Zetsu, who had pushed Madara toward the plan all along, used it to bring back Kaguya Ōtsutsuki.', read(681, 'Black Zetsu\'s purpose.')),
        ),
        S('history',
          at(677, 'It was the goal of Akatsuki\'s Eye of the Moon Plan. Madara finally cast it, catching almost everyone; Sasuke\'s Susanoo protected the few who escaped.', read(677, 'The whole world sleeps.'), read(677, 'Inside Susanoo.')),
          at(699, 'Naruto and Sasuke released it together after defeating Kaguya.', read(699, 'Everyone wakes.')),
        ),
      ],
      related: [now(j('tsukuyomi')), now(o('akatsuki'))],
    },

    /* The Rinnegan --------------------------------------------------- */
    rinnegan: {
      aliases: [now('Samsara Eye')],
      facts: [
        now({ label: 'Legend', value: 'The eye of the founder of ninjutsu, the Sage of the Six Paths' }, read(373, 'The legend.')),
        at(379, { label: 'Famous wielder', value: 'Nagato, through the Six Paths of Pain' }, read(379, 'The Six Paths.')),
        at(677, { label: 'Other users', value: 'Madara Uchiha; Sasuke Uchiha (one eye)' }, read(560, 'Madara\'s Rinnegan.'), read(677, 'Sasuke\'s Rinnegan.')),
      ],
      sections: [
        S('how',
          now('Rings ripple outward across the whole eye. Its owner can use every nature transformation and the Six Paths techniques, from controlling gravity to summoning, and command bodies from a distance.'),
          at(376, 'The toads\' prophecy spoke of a student of Jiraiya who would change the world. On seeing Nagato\'s Rinnegan, Jiraiya thought he had found that child.', read(373, 'Teacher and students.'), read(376, 'The prophecy.')),
        ),
        S('history',
          at(606, 'Nagato was not born with it: Madara had implanted his own Rinnegan in the boy, intending to reclaim it one day.', read(606, 'Madara\'s eyes.')),
        ),
      ],
      related: [at(379, j('deva-path'), read(379, 'The Six Paths.')), at(447, j('outer-path'), read(447, 'The Outer Path.')), at(606, j('six-paths-technique'), read(606, 'The Sage\'s techniques.'))],
    },

    'deva-path': {
      facts: [path('the leader body, using Yahiko\'s corpse'), at(423, { label: 'Weakness', value: 'About five seconds between uses of its repelling force' }, read(423, 'The secret of the Deva Path.'))],
      sections: [
        S('how',
          now('Controls attraction and repulsion. The Deva Path can push away everything around it, or pull a target to it.'),
          at(423, 'Kakashi discovered the catch: it has to wait a few seconds between pushes.', read(423, 'The secret of the Deva Path.')),
        ),
        S('history',
          at(429, 'At full strength its repelling force, Shinra Tensei, flattened the whole of Konoha in a single blast.', read(429, 'Pain flattens Konoha.')),
          at(439, 'Its greatest technique, Chibaku Tensei, builds a sphere of rock around its target.', read(439, 'Chibaku Tensei.')),
        ),
      ],
      related: [now(j('rinnegan')), at(439, j('chibaku-tensei'), read(439, 'Chibaku Tensei.'))],
    },

    'asura-path': {
      facts: [path('the weapon body')],
      sections: [
        S('how',
          now('Turns its own body into a weapon: extra arms, blades, rockets and missiles fired from inside it.'),
          at(422, 'It fought alongside the Deva Path against Kakashi in Konoha, the two sharing their sight.', read(422, 'Rescued.')),
        ),
      ],
      related: [now(j('rinnegan')), now(j('deva-path'))],
    },

    'human-path': {
      facts: [path('the mind reader')],
      sections: [
        S('how',
          now('Lays a hand on a victim to read their memories, then pulls out the soul, killing them.'),
          at(429, 'It killed Shizune by taking Naruto\'s location from her mind.', read(429, 'Shizune\'s death.')),
        ),
      ],
      related: [now(j('rinnegan'))],
    },

    'animal-path': {
      facts: [path('the summoner')],
      sections: [
        S('how',
          now('Summons giant beasts — and the other Paths themselves, letting Pain bring its bodies anywhere at once.'),
          at(429, 'It pulled the other Paths out of Konoha before the Deva Path destroyed the village.', read(429, 'Pain flattens Konoha.')),
          at(425, 'The body it used during the attack on Konoha replaced one destroyed by Jiraiya; Inoichi recognised it as an Amegakure woman whose memory he had searched.', read(425, 'The woman from the memory.')),
        ),
      ],
      related: [now(j('rinnegan')), now(j('summoning'))],
    },

    'preta-path': {
      facts: [path('the absorber')],
      sections: [
        S('how',
          now('Absorbs any chakra-based technique aimed at it, and drains chakra from anyone it holds.'),
          at(435, 'Draining Naruto in Sage Mode, it took in natural energy it could not control, and turned to stone as a toad statue.', read(435, 'A stone toad.')),
        ),
      ],
      related: [now(j('rinnegan'))],
    },

    'naraka-path': {
      facts: [path('the healer and interrogator')],
      sections: [
        S('how',
          now('Summons the King of Hell, a giant head. It judges a victim questioned before it and can tear out the souls of liars — and it repairs the other Paths, devouring their wounded bodies and restoring them.'),
          at(433, 'Naruto saw that it was what kept bringing the others back, and destroyed it first.', read(433, 'The healer goes first.')),
        ),
      ],
      related: [now(j('rinnegan'))],
    },

    'outer-path': {
      facts: [
        fact('Classification', 'The seventh, hidden power of the Rinnegan'),
        at(449, { label: 'Greatest technique', value: 'Reviving the dead, at the cost of the user\'s life' }, read(449, 'Everyone returns.')),
      ],
      sections: [
        S('how',
          now('It governs life and death. It binds its user to the Demonic Statue of the Outer Path, sends out the black receivers through which the Six Paths are controlled, and can return the dead to life.'),
          at(447, 'Nagato first called the Statue to protect Konan from Hanzō, binding himself to it — the source of his wasted body.', read(447, 'The Outer Path.')),
        ),
        S('history',
          at(449, 'Convinced by Naruto, Nagato used it to revive everyone killed in his attack on Konoha, and died doing it.', read(449, 'Everyone returns.'), read(449, 'Nagato\'s last words.')),
          at(656, 'Obito used the same power to revive Madara, then turned it around to save others at the end of the war.', read(656, 'Like Nagato.')),
        ),
      ],
      related: [now(j('rinnegan'))],
    },

    'chibaku-tensei': {
      facts: [fact('Requirements', 'Rinnegan'), at(439, { label: 'Cost', value: 'Enormous chakra; it nearly killed Nagato' }, read(439, 'Chibaku Tensei.'))],
      sections: [
        S('how',
          now('A small black sphere is launched into the air. It pulls in the ground, rock and everything nearby to build a giant sphere around the target.'),
          at(439, 'Nagato used it through the Deva Path to imprison Naruto, at a cost his fragile body could barely survive.', read(439, 'Chibaku Tensei.')),
        ),
        S('history',
          at(676, 'Madara used it on a far greater scale, dropping masses of rock on his enemies.', read(676, 'Madara\'s meteors.')),
        ),
      ],
      related: [now(j('deva-path')), at(690, j('six-paths-chibaku-tensei'), read(690, 'The sealing version.'))],
    },

    'six-paths-chibaku-tensei': {
      facts: [fact('Users', 'Naruto and Sasuke, together'), fact('Effect', 'Seals its target inside a new moon')],
      sections: [
        S('how',
          now('A sealing technique given to Naruto and Sasuke by the Sage of the Six Paths. Each received one seal on a palm; together they encase their target in rock and lift it away as a new moon.'),
          at(690, 'They used it to seal Kaguya Ōtsutsuki, the mother of chakra, ending the threat she posed.', read(690, 'Kaguya sealed.')),
        ),
      ],
      related: [now(j('chibaku-tensei'))],
    },

    'six-paths-technique': {
      facts: [fact('Origin', 'The Sage of the Six Paths')],
      sections: [
        S('how',
          now('The techniques born of the Rinnegan and handed down from the Sage of the Six Paths, the founder of ninshū. They include the powers of the Six Paths themselves and the Sage\'s ability to create form from nothing.'),
        ),
      ],
      related: [now(j('rinnegan')), at(670, j('six-paths-senjutsu'), read(670, 'The Sage\'s senjutsu.'))],
    },

    'six-paths-yin-power': {
      facts: [fact('Holder', 'Sasuke Uchiha'), fact('Pair', 'Naruto\'s Six Paths Yang Power')],
      sections: [
        S('how',
          now('Half of the Sage of the Six Paths\' power, given to Sasuke with his Rinnegan. Yin governs spirit and imagination — the power to give form. Naruto received the Yang half.'),
          at(690, 'Together, the two halves could seal Kaguya and release the Infinite Tsukuyomi.', read(690, 'The two halves.')),
        ),
      ],
      related: [now(j('six-paths-sage-mode')), now(j('rinnegan'))],
    },

    jogan: {
      facts: [at(700, { label: 'Continuity', value: 'Boruto: Naruto Next Generations (sequel)' }, epilogue, sequel('Boruto\'s eye.'))],
      sections: [
        S('how',
          at(700, 'In the sequel, Boruto has a mysterious right eye. It sees the flow of chakra and things hidden from ordinary sight, and its full nature is one of the sequel\'s mysteries.', epilogue, sequel('The Jōgan.')),
        ),
      ],
      related: [],
    },
  },
};
