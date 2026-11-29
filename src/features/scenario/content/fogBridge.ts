/**
 * GEN-01 · The Fog Bridge — a SHINOBI Original Scenario (Genin rank challenge).
 *
 * Internal specification:
 * - Two thieves (the Kawara brothers) have sawn through the lashings under the
 *   middle of a rope bridge, expecting Grandmother Fumi's paper cart to stall
 *   there. They wait on the far bank.
 * - What the challenge tests: observation (the toll keeper's remark, the
 *   planks), teamwork (using each teammate's strengths), basic tactics (scout
 *   before committing, protect the client, choose the route).
 * - Every route reaches the village. Outcomes differ by what the client,
 *   the cargo and the team went through, and by whether Kakashi had to step in.
 *
 * Canonical characters: Team 7 (Naruto, Sasuke, Sakura) as new genin with
 * Kakashi as their jōnin leader. Abilities used: Naruto's Shadow Clones (from
 * chapter 1); otherwise only skills shown early in Part I (Sakura's sharp
 * reasoning, Sasuke's speed). Everything else is invented for SHINOBI.
 */
import { defineTrial } from '../schema.ts';

export const fogBridge = defineTrial({
  kind: 'trial',
  id: 'fog-bridge',
  code: 'GEN-01',
  rank: 'genin',
  tests: ['Observation', 'Teamwork', 'Basic tactics'],
  title: 'The Fog Bridge',
  kanji: '霧',
  premise: 'Escort a paper merchant and her cart across a fog-bound gorge. Something about the crossing isn’t right.',
  location: 'A gorge in the Land of Fire',
  period: 'part-1',
  when: 'Part I — Team 7’s first missions as genin',
  minutes: '8–12 min',
  gate: { manga: 9, anime: { series: 'naruto', episode: 6 } },
  cast: [
    { id: 'kakashi', character: 'kakashi', role: 'Kakashi', contributes: 'Team 7’s jōnin leader. Today he only observes — he’ll step in only if a life is at risk.' },
    { id: 'naruto', character: 'naruto', role: 'Naruto', contributes: 'Shadow Clones: extra hands, scouts and decoys.', teammate: true },
    { id: 'sasuke', character: 'sasuke', role: 'Sasuke', contributes: 'Fast, capable and inclined to go it alone.', teammate: true },
    { id: 'sakura', character: 'sakura', role: 'Sakura', contributes: 'Sharp at spotting what doesn’t add up.', teammate: true },
  ],
  extras: [
    { id: 'fumi', name: 'Grandmother Fumi', role: 'Paper merchant, your client', kanji: '紙' },
    { id: 'rokuro', name: 'Rokurō', role: 'Toll keeper at the bridge', kanji: '番' },
    { id: 'kawara', name: 'The Kawara brothers', role: 'Thieves', kanji: '賊' },
  ],
  briefing: {
    from: 'Kakashi Hatake, before the mission',
    situation: [
      'A C-rank escort: Grandmother Fumi is taking twelve bales of handmade paper to the village across the gorge, for the festival lanterns.',
      'Fog has settled over the gorge. The quickest way across is an old rope bridge.',
    ],
    objective: 'Get Fumi and her cargo to the village safely.',
    why: '“You’re leading this one. I’m only here to watch — so make your choices count.”',
  },
  start: 'trailhead',
  meters: [
    { id: 'client', label: 'Client', start: 3, max: 4 },
    { id: 'team', label: 'Teamwork', start: 2, max: 4 },
    { id: 'cargo', label: 'Cargo', start: 3, max: 3 },
  ],
  finish: 'arrived',
  scenes: [
    {
      id: 'trailhead',
      title: 'The trailhead',
      place: 'Toll hut above the gorge',
      art: 'trailhead',
      description: 'Morning fog fills the gorge. Somewhere on the far side is the village where Fumi sells her paper. Between here and there: one old rope bridge, and a toll hut with a sleepy keeper.',
      cast: ['kakashi', 'naruto', 'sasuke', 'sakura'],
      interactions: [
        {
          id: 'fumi', kind: 'talk', actor: 'fumi', label: 'Grandmother Fumi', verb: 'Talk', kanji: '紙', at: { x: 0.3, y: 0.68 },
          text: '“Twelve bales of washi on that cart, dears. The festival lanterns can’t be made without them — but I’d rather arrive late than not at all. I’d like to arrive with all twelve, and all of me.”',
          again: '“All twelve, and all of me.”',
          clues: ['festival'],
        },
        {
          id: 'rokuro', kind: 'talk', actor: 'rokuro', label: 'Rokurō, toll keeper', verb: 'Talk', kanji: '番', at: { x: 0.14, y: 0.5 },
          text: '“Bridge was sound when I walked it last night. Odd thing, though: two fellows crossed before dawn — no cart, no packs — and didn’t pay. Asked me whether the paper woman had come through yet.”',
          again: '“Two of them. Asked after the paper woman.”',
          clues: ['strangers'],
        },
        {
          id: 'sakura', kind: 'ability', actor: 'sakura', label: 'Sakura', verb: 'Ask', kanji: '桜', hidden: false,
          requires: [{ clue: 'strangers' }],
          locked: 'Sakura is ready to think it through, but you haven’t learned anything worth thinking about yet.',
          text: 'Sakura frowns. “Two men who carry nothing, don’t pay, and ask about our client by name? They aren’t travellers. They’re waiting for her.”',
          again: '“They’re waiting for her.”',
          clues: ['motive'], meters: { team: 1 },
        },
        {
          id: 'naruto', kind: 'ability', actor: 'naruto', label: 'Naruto', verb: 'Ask', kanji: '影',
          text: '“Leave it to me!” Two Narutos pop into being. One races into the fog and comes sprinting back a minute later. “Planks in the middle are loose — like, really loose! And there’s two guys crouching in the bushes on the other side!”',
          again: '“Loose planks in the middle, two guys on the far side!”',
          clues: ['loose-planks', 'ambush-seen'], flags: ['scouted'], meters: { team: 1 },
        },
        {
          id: 'sasuke', kind: 'ability', actor: 'sasuke', label: 'Sasuke', verb: 'Ask', kanji: '鷹', exclusive: true,
          text: 'Sasuke is already watching the bridge. “What do you want me to do?”',
          again: 'Sasuke is doing what you asked.',
          choices: [
            {
              id: 'scout', label: 'Scout the bridge alone',
              text: 'He’s gone before anyone can argue, and back a few minutes later with a cut on his hand. “Lashings in the middle are sawn through. Someone wants that bridge to fail.”',
              clues: ['loose-planks'], meters: { team: -1 },
              debrief: 'Sending Sasuke off alone found the sabotage — but splitting the squad without a plan strains the team.',
            },
            {
              id: 'guard', label: 'Stay with the client',
              text: 'Sasuke shrugs and takes up a position beside the cart. “Fine. I’ll watch her.”',
              meters: { client: 1 },
              debrief: 'A capable fighter beside the client is never wasted.',
            },
          ],
        },
        {
          id: 'route', kind: 'action', label: 'Which way?', verb: 'Decide', kanji: '道', at: { x: 0.64, y: 0.42 }, exclusive: true,
          prompt: 'Once you set out, there’s no turning back.',
          text: 'The bridge is quick. The old ford downstream adds half a day.',
          choices: [
            {
              id: 'bridge', label: 'Cross the bridge',
              text: 'You lead the cart onto the first planks. The bridge creaks and sways.',
              goto: 'bridge',
            },
            {
              id: 'ford', label: 'Take the old ford downstream',
              text: 'Fumi sighs. “The long way, then. We’ll still make it by dusk if the river is kind.”',
              flags: ['took-ford'], goto: 'ford',
              debrief: 'Avoiding a danger you’d identified is a sound tactic — though whoever was waiting is still free to try it on the next traveller.',
            },
          ],
        },
      ],
    },
    {
      id: 'bridge',
      title: 'Halfway across',
      place: 'The rope bridge',
      art: 'bridge',
      description: 'Fog below, fog behind, fog ahead. The bridge sways under the cart. The planks ahead look like all the others.',
      cast: ['kakashi', 'naruto', 'sasuke', 'sakura'],
      interactions: [
        {
          id: 'planks', kind: 'look', label: 'The planks ahead', verb: 'Inspect', kanji: '板', at: { x: 0.56, y: 0.62 },
          text: 'Kneeling, you find it: the lashings under six planks have been sawn most of the way through. A loaded cart would drop straight into the gorge.',
          again: 'Six planks, lashings sawn nearly through.',
          clues: ['loose-planks'],
        },
        {
          id: 'crossing', kind: 'action', label: 'Getting the cart across', verb: 'Decide', kanji: '渡', at: { x: 0.36, y: 0.44 }, exclusive: true,
          text: 'Fumi grips the cart handle. “Well? You’re the ninja.”',
          choices: [
            {
              id: 'push', label: 'Push on quickly before the fog thickens',
              text: 'The front wheel crashes through a plank and the cart tips toward the drop — then stops dead. Kakashi is standing on the rope rail with one hand on the cart, looking bored. “Carry on.” Two bales tumble away into the fog.',
              flags: ['kakashi-saved'], meters: { cargo: -2, client: -2, team: -1 }, goto: 'far-bank',
              debrief: 'Rushing a crossing you hadn’t checked put your client’s life at risk. Your instructor had to step in.',
            },
            {
              id: 'carry', label: 'Unload and carry the bales across by hand', requires: [{ clue: 'loose-planks' }],
              text: 'It takes an hour, and Naruto complains for most of it. But every bale crosses, and the empty cart rolls over the gaps without a creak.',
              meters: { client: 1 }, goto: 'far-bank',
              debrief: 'Slow and safe: the right trade when you know exactly where the danger is.',
            },
            {
              id: 'repair', label: 'Lash the planks with wire, then cross', requires: [{ clue: 'loose-planks' }],
              text: 'Sakura works out where the load will fall; Sasuke and Naruto bind the planks from underneath, hanging over the drop. Ten minutes later the cart rolls across.',
              meters: { team: 1, client: 1 }, goto: 'far-bank',
              debrief: 'Dividing the work by strengths fixed the problem fast. That’s teamwork.',
            },
          ],
        },
      ],
    },
    {
      id: 'far-bank',
      title: 'The far bank',
      place: 'Where the bridge meets the road',
      art: 'far-bank',
      description: 'Solid ground at last — and two men stepping out of the fog, cudgels in hand, between you and the road. “Easy now. Leave the cart and walk away.”',
      cast: ['kakashi', 'naruto', 'sasuke', 'sakura'],
      interactions: [
        {
          id: 'thieves', kind: 'action', actor: 'kawara', label: 'The Kawara brothers', verb: 'Decide', kanji: '賊', at: { x: 0.62, y: 0.5 }, exclusive: true,
          text: 'They expected a cart stuck in the middle of the bridge, not a squad on the bank. They’re nervous — and so is Fumi.',
          choices: [
            {
              id: 'flank', label: 'Use what the clone saw: get behind them first', requires: [{ flag: 'scouted' }],
              text: 'You knew where they’d be. By the time the brothers stand up to spring their trap, Sasuke is already behind them. They drop their cudgels without a swing.',
              flags: ['caught', 'arrived'], meters: { team: 1, client: 1 },
              debrief: 'Intelligence gathered early turned an ambush into a surrender.',
            },
            {
              id: 'clones', label: 'Naruto’s clones draw them off; Sasuke and Sakura guard Fumi',
              text: 'Six Narutos charge, yelling. The brothers swing at clone after clone while Sasuke and Sakura stand firm in front of Fumi. When the smoke clears, both men are sitting in the mud with Naruto on top of them.',
              flags: ['caught', 'arrived'], meters: { team: 1 },
              debrief: 'One teammate’s technique covered the others’ job: a real plan, with everyone in a role.',
            },
            {
              id: 'charge', label: 'Charge them head-on',
              text: 'Naruto and Sasuke race each other at the brothers. One goes down; the other snatches a bale off the cart and vanishes into the fog. Fumi is shaken, but unhurt.',
              flags: ['arrived'], meters: { cargo: -1, team: -1 },
              debrief: 'Charging left the client and cargo unguarded — and turned the fight into a race between teammates.',
            },
            {
              id: 'pay', label: 'Offer them a bale to let you pass',
              text: 'The brothers take the bale and back away, grinning. Naruto is furious. Fumi says nothing all the way to the village.',
              flags: ['arrived'], meters: { cargo: -1, team: -1 },
              debrief: 'Giving in avoided a fight, but two thugs with cudgels were no match for a squad — and now they’ll try it again.',
            },
          ],
        },
      ],
    },
    {
      id: 'ford',
      title: 'The old ford',
      place: 'Downstream, where the gorge opens',
      art: 'ford',
      description: 'Downstream the gorge widens into a shallow river running fast over stones. No one is waiting here.',
      cast: ['kakashi', 'naruto', 'sasuke', 'sakura'],
      interactions: [
        {
          id: 'wade', kind: 'action', label: 'Crossing the ford', verb: 'Decide', kanji: '浅', at: { x: 0.5, y: 0.6 }, exclusive: true,
          text: 'The water is knee-deep and quick. The cart is heavy.',
          choices: [
            {
              id: 'together', label: 'Everyone on the cart: clones push, Sasuke and Sakura steady the wheels',
              text: 'It’s loud, wet and undignified, but the cart climbs the far bank with every bale dry.',
              flags: ['arrived'], meters: { team: 1 },
              debrief: 'Everyone pulling together got a heavy cart through fast water.',
            },
            {
              id: 'wait', label: 'Wait for the water to drop',
              text: 'By late afternoon the river has fallen. You reach the village at dusk, just in time for the lantern makers.',
              flags: ['arrived'],
              debrief: 'Patience was safe, if slow — the festival very nearly went without its lanterns.',
            },
          ],
        },
      ],
    },
  ],
  clues: [
    { id: 'festival', title: 'Late is better than lost', kind: 'testimony', source: 'Grandmother Fumi', text: 'The paper is for festival lanterns. Fumi would rather arrive late than lose the cargo.' },
    { id: 'strangers', title: 'Two men asked about Fumi', kind: 'testimony', source: 'Rokurō', text: 'Two men with no cargo crossed before dawn without paying and asked whether the paper merchant had come through.' },
    { id: 'motive', title: 'Someone is waiting for her', kind: 'observation', source: 'Sakura', text: 'Sakura: those men aren’t travellers. They’re waiting for Fumi.' },
    { id: 'loose-planks', title: 'Sabotaged planks', kind: 'physical', source: 'The bridge', text: 'The lashings under the middle planks have been sawn nearly through.' },
    { id: 'ambush-seen', title: 'Two men on the far bank', kind: 'observation', source: 'Naruto’s shadow clone', text: 'Two men are hiding in the bushes where the bridge meets the road.' },
  ],
  endings: [
    {
      id: 'exemplary', title: 'Exemplary', grade: 'exemplary',
      when: { flags: ['caught'], not: ['kakashi-saved'], min: { client: 4, team: 3, cargo: 3 } },
      text: '“Every bale delivered, a happy client, and two thieves for the village guard. You found out what you were walking into before you walked into it — and you used all three of you. Not bad at all.”',
    },
    {
      id: 'caught', title: 'Mission complete', grade: 'success',
      when: { flags: ['caught'], not: ['kakashi-saved'], min: { client: 3 } },
      text: '“Client safe, thieves caught. Some of it was luck rather than planning — think about what you could have known before you set out.”',
    },
    {
      id: 'ford', title: 'Mission complete — the long way', grade: 'success',
      when: { flags: ['took-ford'], min: { client: 3, cargo: 3 } },
      text: '“Everything arrived. Avoiding the bridge was sensible. But you left whoever sabotaged it free to try again — next time, think about telling someone.”',
    },
    {
      id: 'rescued', title: 'Mission complete — with help', grade: 'costly',
      when: { flags: ['kakashi-saved'] },
      text: '“The cart arrived. It nearly didn’t, and neither did your client. I won’t always be standing on the rail. Check before you commit.”',
    },
    {
      id: 'costs', title: 'Mission complete, with costs', grade: 'partial',
      when: {},
      text: '“The client made it, but not everything she brought did — and the team didn’t work as a team. You had the tools to do better. Use them.”',
    },
  ],
  truth: [
    'Two thieves, the Kawara brothers, sawed through the lashings under the middle of the bridge before dawn and asked the toll keeper about Fumi.',
    'They expected the cart to break through mid-crossing and Fumi to abandon it, and waited on the far bank to collect.',
  ],
});
