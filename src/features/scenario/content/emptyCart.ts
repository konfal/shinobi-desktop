/**
 * INV-01 · The Empty Cart — a SHINOBI Original Scenario.
 *
 * Internal specification (never shown before the result):
 * - Truth: around midnight the rotten axle of Tomoe's medicine cart broke as
 *   Haru, a boy from a woodcutters' camp, ran out of the trees asking for help:
 *   the camp's children have a fever. The ox panicked, tore its old harness and
 *   bolted east. Tomoe took the one crate she could carry (feverleaf, the
 *   cheapest), hung her lantern as a marker and walked north with Haru.
 * - Misleading: a Konoha kunai in the grass (lost by an outpost patrol two days
 *   earlier); Isamu's report of "bandit" lights (woodcutters carrying sick
 *   children to a cold spring) and "shouting" (the ox).
 * - Stakes: the outpost will sweep the north woods at dawn.
 * - Difficulty changes how obvious the footprints are, what they cost, how
 *   much the team advises, the clock, and what the report must justify. The
 *   facts never change.
 *
 * Canonical characters: Kurenai Yūhi and Team 8 (Kiba Inuzuka with Akamaru,
 * Hinata Hyūga, Shino Aburame) as Part I genin. Abilities used: Inuzuka scent
 * tracking with a ninken, the Byakugan's long-range sight, Aburame insects
 * that sense chakra. Everything else here is invented for SHINOBI.
 */
import { defineInvestigation } from '../schema.ts';

export const emptyCart = defineInvestigation({
  kind: 'investigation',
  id: 'empty-cart',
  code: 'INV-01',
  title: 'The Empty Cart',
  kanji: '荷',
  premise: 'A medicine cart stands abandoned on a forest road. Its driver is gone, and the outpost blames bandits. You have until dawn.',
  location: 'Forest road east of Konoha, Land of Fire',
  period: 'part-1',
  when: 'Part I — Team 8 as genin, shortly before the Chūnin Exams',
  minutes: '15–25 min',
  gate: { manga: 39, anime: { series: 'naruto', episode: 23 } },
  cast: [
    { id: 'kurenai', character: 'kurenai-yuhi', role: 'Kurenai', contributes: 'Supervising jōnin and Team 8’s leader. She lets you lead and backs what you can prove.' },
    { id: 'kiba', character: 'kiba-inuzuka', role: 'Kiba', contributes: 'Tracks by scent with his ninken partner, Akamaru.', teammate: true },
    { id: 'akamaru', character: 'akamaru', role: 'Akamaru', contributes: 'Kiba’s ninken. His nose leads the tracking.' },
    { id: 'hinata', character: 'hinata', role: 'Hinata', contributes: 'Her Byakugan can see chakra and look far through the forest.', teammate: true },
    { id: 'shino', character: 'shino-aburame', role: 'Shino', contributes: 'His insects can sense chakra across a wide area.', teammate: true },
  ],
  extras: [
    { id: 'isamu', name: 'Isamu', role: 'Runner from the eastern outpost', kanji: '走' },
    { id: 'tomoe', name: 'Tomoe', role: 'Herbalist, the cart’s driver', kanji: '薬' },
    { id: 'haru', name: 'Haru', role: 'A boy from the woodcutters’ camp', kanji: '童' },
    { id: 'sokichi', name: 'Sōkichi', role: 'Elder of the woodcutters’ camp', kanji: '翁' },
  ],
  briefing: {
    from: 'Kurenai Yūhi, for the Hokage’s office',
    situation: [
      'Tonight a medicine cart bound for the eastern border outpost was found abandoned on the forest road. Its driver, the herbalist Tomoe, is missing — and so is one crate.',
      'The outpost blames bandits in the north woods. Its commander will sweep the woods with an armed squad at first light.',
    ],
    objective: 'Find out what happened to Tomoe before dawn, then report what should be done.',
    why: 'Team 8 is Konoha’s tracking team, and tonight you are attached to it as the investigator. The team follows your lead.',
  },
  clock: { label: 'Before dawn', unit: 'step', out: 'Dawn is breaking — there’s no time left for that. File your report.' },
  rules: {
    genin: { clock: 12, tips: -1, highlight: true, supports: 1, misled: false, retry: true },
    chunin: { clock: 10, tips: 2, highlight: false, supports: 2, misled: false, retry: false },
    jonin: { clock: 9, tips: 0, highlight: false, supports: 2, misled: true, retry: false },
    anbu: { clock: 8, tips: 0, highlight: false, supports: 2, misled: true, retry: false },
  },
  start: 'cart',
  scenes: [
    {
      id: 'cart',
      title: 'The abandoned cart',
      place: 'Eastern forest road',
      art: 'forest-road',
      description: {
        default: 'A medicine cart sits tilted across the road, one wheel sunk in the mud. Three sealed crates are still lashed in the back, with space for a fourth. Somewhere to the east an animal is bellowing.',
        genin: 'A medicine cart sits tilted across the road, one wheel sunk in the mud. Three sealed crates are still lashed in the back, with space for a fourth. Somewhere to the east an animal is bellowing. Glowing markers show places worth a look.',
      },
      cast: ['kurenai', 'kiba', 'akamaru', 'hinata', 'shino'],
      interactions: [
        {
          id: 'axle', kind: 'look', label: 'Broken axle', verb: 'Examine', kanji: '軸', at: { x: 0.36, y: 0.66 }, lead: true,
          text: 'The axle has split along a dark, soft seam. The wood was rotten inside; there isn’t a blade mark anywhere. It broke under its own load.',
          again: 'Rotten through. Nobody cut it.',
          clues: ['axle'],
        },
        {
          id: 'crates', kind: 'look', label: 'Cargo and manifest', verb: 'Check', kanji: '荷', at: { x: 0.6, y: 0.52 }, lead: true,
          text: 'The manifest, nailed inside the tailboard, lists four crates: three of dried herbs and one of silver root. The silver root — worth more than everything else on the cart — is still sealed. The missing crate held feverleaf, the cheapest remedy on the list.',
          again: 'Silver root still here. Only the feverleaf is gone.',
          clues: ['manifest'],
        },
        {
          id: 'ground-easy', kind: 'look', label: 'Tracks in the mud', verb: 'Study', kanji: '跡', at: { x: 0.48, y: 0.84 }, lead: true, band: { max: 'chunin' },
          text: {
            default: 'Hoof marks churn the mud at the yoke and run east. Sandal prints, pressed deep, head north at a steady pace. Smaller, bare prints keep beside them.',
            genin: 'Around the yoke the mud is churned by hooves: the ox tore free and bolted east. From the cart, Tomoe’s sandal prints lead north into the trees — deep, evenly spaced, unhurried, as if she carried something heavy. Beside them run small bare footprints. A child walked with her.',
          },
          again: 'Hooves east. Sandals and small bare feet, north.',
          clues: ['churned', 'sandals', 'small-prints'],
        },
        {
          id: 'ground', kind: 'look', label: 'Tracks in the mud', verb: 'Study', kanji: '跡', at: { x: 0.48, y: 0.84 }, band: { min: 'jonin' },
          text: 'Mud, hoof marks and footprints, half trampled by the outpost runner’s boots. Where do you look?',
          again: 'You have read everything this patch of mud can tell you.',
          choices: [
            {
              id: 'yoke', label: 'The churned patch by the yoke',
              text: 'Deep hoof marks and a dragged strap. The ox fought its harness, broke free and ran east.',
              clues: ['churned'],
            },
            {
              id: 'north', label: 'The prints leading north',
              text: 'Sandal prints, Tomoe’s size, pressed deep and evenly spaced. She walked north steadily, carrying weight. No drag marks. No second adult beside her.',
              clues: ['sandals'],
            },
            {
              id: 'wheel', label: 'The soft mud by the sunken wheel', band: { max: 'jonin' },
              text: 'Half in the wheel’s shadow: small bare footprints — a child’s. They come out of the trees from the north, stop beside the sandal prints, then go back north with them.',
              clues: ['small-prints'],
            },
            {
              id: 'wheel-close', label: 'Look closer along the sandal prints', band: { min: 'anbu' }, requires: [{ clue: 'sandals' }],
              text: 'Something smaller than a sandal print, half hidden by the wheel. Bare toes. It keeps pace with Tomoe’s prints, heading north.',
              clues: ['small-prints'],
            },
          ],
        },
        {
          id: 'kunai', kind: 'look', label: 'A glint in the grass', verb: 'Pick up', kanji: '刃', at: { x: 0.16, y: 0.76 },
          text: 'A kunai lies in the wet grass at the roadside, its handle wrapped in grey cord. Konoha issue. A speck of rust has started at the tip.',
          again: 'Konoha issue, grey cord, a little rust.',
          clues: ['kunai'],
        },
        {
          id: 'isamu', kind: 'talk', actor: 'isamu', label: 'Isamu, outpost runner', verb: 'Talk', kanji: '走', at: { x: 0.84, y: 0.6 },
          text: 'Isamu keeps glancing at the sky. “You’re wasting time. Everybody knows there are bandits in the north woods.”',
          again: 'Isamu has nothing more to add.',
          choices: [
            {
              id: 'bandits', label: 'Ask about the bandits',
              text: '“Lights moving in the north woods three nights running. And the patrol heard shouting from this road around midnight. Bandits took her — I’d stake my rank on it.”',
              clues: ['report'],
            },
            {
              id: 'plan', label: 'Ask what the outpost will do', cost: 0,
              text: '“Commander Sato moves at first light with eight men. They’ll sweep the north woods and drive out whoever’s in there.” He sounds pleased about it.',
              flags: ['knows-raid'],
            },
            {
              id: 'show-kunai', label: 'Show him the kunai', requires: [{ clue: 'kunai' }],
              text: 'He turns it over and colours slightly. “Grey cord — that’s our patrol wrap. Kenji lost one on this road two days back.” It was lying here long before Tomoe’s cart.',
              clues: ['patrol-kunai'],
            },
          ],
        },
        {
          id: 'kiba-track', kind: 'ability', actor: 'kiba', label: 'Kiba and Akamaru', verb: 'Ask', kanji: '牙',
          prompt: 'Scent tracking costs time. Which trail?',
          text: 'Kiba crouches by the cart while Akamaru circles, nose low. “Two trails worth following. Pick one.”',
          again: 'Akamaru has given you everything his nose can.',
          choices: [
            {
              id: 'tomoe', label: 'Follow Tomoe’s scent',
              text: '“North. There’s something sweet and sour on it — fever sweat. A kid’s scent runs right next to hers. Nobody else. No blood.”',
              clues: ['scent'],
            },
            {
              id: 'ox', label: 'Follow the ox',
              text: 'Akamaru barks once and Kiba snorts. “The ox ran east on its own, scared out of its mind. That bellowing? That’s it. No people with it.”',
              clues: ['ox'],
            },
          ],
        },
        {
          id: 'shino-survey', kind: 'ability', actor: 'shino', label: 'Shino’s insects', verb: 'Ask', kanji: '蟲',
          text: 'Shino lifts a hand and a dark thread of insects pours from his sleeve into the trees. When they return, he speaks without hurry. “No chakra here except ours and the runner’s. No one fought on this road. Shinobi did not do this.”',
          again: '“No foreign chakra. No fight.”',
          clues: ['no-chakra'],
        },
        {
          id: 'hinata-scan', kind: 'ability', actor: 'hinata', label: 'Hinata’s Byakugan', verb: 'Ask', kanji: '眼', hidden: false,
          requires: [{ any: [{ clue: 'sandals' }, { clue: 'scent' }, { clue: 'small-prints' }] }],
          locked: 'Hinata can search far with her Byakugan, but the forest is wide. Find out which way Tomoe went first.',
          text: 'Hinata activates her Byakugan; the veins around her eyes stand out. She is quiet for a long moment. “North… about two kilometres. A clearing with small fires. Many people lying still — most of them small, with weak chakra. One adult is moving between them.”',
          again: '“A clearing to the north. Many small people lying still, one adult tending them.”',
          clues: ['sighted'],
        },
        {
          id: 'go-north', kind: 'move', label: 'Follow the trail north', verb: 'Go', kanji: '北', at: { x: 0.5, y: 0.22 }, lead: true, hidden: false,
          prompt: 'There won’t be time to come back to the road before dawn. Finish here first.',
          requires: [{ any: [{ clue: 'sandals' }, { clue: 'scent' }, { clue: 'small-prints' }, { clue: 'sighted' }] }],
          locked: 'The forest is dark in every direction. You don’t know which way to go yet.',
          text: 'You leave the road and follow the trail into the trees.',
          goto: 'woods',
        },
        {
          id: 'go-east', kind: 'move', label: 'Follow the hoof marks east', verb: 'Go', kanji: '東', at: { x: 0.9, y: 0.36 },
          requires: [{ any: [{ clue: 'churned' }, { clue: 'ox' }] }],
          text: 'You follow the hoof marks east, toward the bellowing.',
          goto: 'river',
        },
      ],
    },
    {
      id: 'river',
      title: 'The river',
      place: 'Riverbank east of the road',
      art: 'river',
      description: 'The ox stands knee-deep at the river’s edge, the remains of its harness hanging from its neck, flanks still heaving.',
      cast: ['kiba', 'akamaru'],
      interactions: [
        {
          id: 'harness', kind: 'look', label: 'Torn harness', verb: 'Examine', kanji: '綱', at: { x: 0.56, y: 0.6 },
          text: 'The leather tore at an old, cracked stitch. Rope burns on the ox’s neck say it fought the harness when the cart lurched, then pulled itself free. It has been bellowing ever since — loud enough to carry a long way at night.',
          again: 'An old stitch gave way. The ox has been bellowing ever since.',
          clues: ['harness'],
        },
        {
          id: 'back-road', kind: 'move', label: 'Return to the cart', verb: 'Go', kanji: '戻', at: { x: 0.12, y: 0.32 },
          text: 'You head back to the road.',
          goto: 'cart',
        },
      ],
    },
    {
      id: 'woods',
      title: 'The north woods',
      place: 'Cedar woods north of the road',
      art: 'forest-deep',
      description: 'Beyond the road the trail climbs through cedar. Woodsmoke hangs in the air, and somewhere ahead a child is coughing.',
      cast: ['kurenai', 'kiba', 'akamaru', 'hinata', 'shino'],
      interactions: [
        {
          id: 'lantern', kind: 'look', label: 'A lantern in the branches', verb: 'Examine', kanji: '灯', at: { x: 0.28, y: 0.4 }, lead: true,
          text: 'Tomoe’s lantern hangs from a low branch, wick trimmed, its shutter turned to face the road. Someone hung it carefully, as a marker for whoever came looking.',
          again: 'Hung on purpose, facing the road.',
          clues: ['lantern'],
        },
        {
          id: 'approach', kind: 'action', label: 'The clearing ahead', verb: 'Decide', kanji: '決', at: { x: 0.66, y: 0.34 }, lead: true, exclusive: true,
          prompt: 'This decision can’t be undone.',
          text: 'Through the trees: firelight, low voices, a child coughing. How do you go in?',
          choices: [
            {
              id: 'open', label: 'Walk in openly with Kurenai, hands visible',
              text: 'You step into the firelight with empty hands. The talking stops. Then a woman in a herbalist’s apron looks up from a sleeping child.',
              flags: ['open'], goto: 'camp',
            },
            {
              id: 'observe', label: 'Have Hinata watch first, then walk in', cost: 2,
              text: 'Hinata studies the clearing. “No weapons out. No guards. A woman is cooling a child’s forehead with a cloth.” You walk in slowly, hands visible.',
              clues: ['observed'], flags: ['open'], goto: 'camp',
            },
            {
              id: 'storm', label: 'Surround the clearing and move in fast',
              text: 'Kiba and Akamaru break cover on one side, Shino on the other. Someone screams. A man snatches up a hatchet — then Kurenai’s voice cuts through the noise: “Stand down. All of you.” The camp freezes, terrified.',
              flags: ['stormed'], goto: 'camp',
            },
          ],
        },
      ],
    },
    {
      id: 'camp',
      title: 'The woodcutters’ camp',
      place: 'A clearing in the north woods',
      art: 'camp',
      description: 'Lean-tos around three fires. Children lie on mats, flushed and coughing. A herbalist moves between them with a cup of something bitter.',
      cast: ['kurenai', 'kiba', 'akamaru', 'hinata', 'shino'],
      interactions: [
        {
          id: 'tomoe', kind: 'talk', actor: 'tomoe', label: 'Tomoe, the herbalist', verb: 'Talk', kanji: '薬', at: { x: 0.44, y: 0.52 }, lead: true,
          text: 'Tomoe keeps working while she talks. “A boy ran out of the dark just as my axle broke. The ox panicked and tore loose — nothing I could do. He said the little ones were burning up. Feverleaf was the only thing that would help, and I could carry one crate, so I took it. I hung my lantern so someone could follow. I meant to send word at first light.”',
          again: '“I had to choose, and I chose the children.”',
          clues: ['tomoe-account'],
        },
        {
          id: 'haru', kind: 'talk', actor: 'haru', label: 'Haru', verb: 'Talk', kanji: '童', at: { x: 0.72, y: 0.7 },
          requires: [{ not: 'stormed' }],
          text: 'The boy’s feet are bare and muddy to the ankle. “My sister’s sick. Everybody’s sick. I ran to the road because Grandfather said the medicine cart comes through on the new moon.”',
          again: 'Haru is back at his sister’s side.',
          clues: ['haru'],
        },
        {
          id: 'sokichi', kind: 'talk', actor: 'sokichi', label: 'Sōkichi, camp elder', verb: 'Talk', kanji: '翁', at: { x: 0.2, y: 0.62 },
          requires: [{ not: 'stormed' }],
          text: 'The old woodcutter bows stiffly. “The lights in the north woods? That’s us. We carry the sickest children to the spring at night, where the water runs cold. We keep away from the outpost — they don’t care for woodcutters.”',
          again: '“The lights were ours.”',
          clues: ['lights'],
        },
        {
          id: 'sokichi-closed', kind: 'talk', actor: 'sokichi', label: 'Sōkichi, camp elder', verb: 'Talk', kanji: '翁', at: { x: 0.2, y: 0.62 },
          requires: [{ flag: 'stormed' }],
          text: 'The old man stands between you and the children. “You came in with blades out. We have nothing to say to Konoha.” He won’t speak again, and the boy who ran to the road is nowhere to be seen.',
          again: 'Sōkichi turns his back on you.',
        },
        {
          id: 'fever', kind: 'look', label: 'The sick children', verb: 'Examine', kanji: '熱', at: { x: 0.56, y: 0.8 },
          text: 'Kurenai kneels beside one of the mats. “High fever, dry cough — and there are a dozen of them at least. This needs a medical team, not a squad.”',
          again: 'A dozen children with high fever.',
          clues: ['outbreak'],
        },
      ],
    },
  ],
  clues: [
    { id: 'axle', title: 'Rotten axle', kind: 'physical', source: 'The cart', text: 'The axle broke from old rot, not a blade. The cart stopped by accident.' },
    { id: 'manifest', title: 'Silver root left behind', kind: 'record', source: 'Cart manifest', text: 'Only the cheapest crate, feverleaf, is missing. The silver root — worth more than the rest of the cart — is still sealed.' },
    { id: 'churned', title: 'Churned mud at the yoke', kind: 'physical', source: 'The road', text: 'The ox tore free of its harness and bolted east.' },
    { id: 'sandals', title: 'Tomoe’s steady footprints', kind: 'physical', source: 'The road', text: 'Her prints go north, deep and evenly spaced: walking, not dragged, carrying something heavy.' },
    { id: 'small-prints', title: 'A child’s bare footprints', kind: 'physical', source: 'The road', text: 'Small bare prints came out of the north, met Tomoe’s, and went back north with hers.' },
    {
      id: 'kunai', title: 'Konoha kunai in the grass', kind: 'physical', source: 'Roadside', misleading: true,
      text: 'A Konoha-issue kunai with a grey cord wrap, starting to rust at the tip.',
      note: 'The kunai was lost by an outpost patrol two days before the cart broke down. It suggested a fight that never happened.',
    },
    {
      id: 'report', title: 'Isamu’s bandit report', kind: 'testimony', source: 'Isamu, outpost runner', reliable: false,
      text: 'Lights in the north woods three nights running, and shouting from the road around midnight. Isamu is certain bandits took Tomoe.',
      note: 'Isamu turned real observations into a conclusion. The lights were woodcutters carrying sick children; the “shouting” was the panicking ox. There were never any bandits.',
    },
    { id: 'patrol-kunai', title: 'The kunai is the patrol’s', kind: 'testimony', source: 'Isamu, outpost runner', text: 'The grey cord is the outpost patrol’s wrap. A patrol member lost that kunai on this road two days ago.' },
    { id: 'scent', title: 'Scent: north, with fever and a child', kind: 'ability', source: 'Kiba and Akamaru', text: 'Tomoe went north. Her scent carries fever sweat, and a child’s scent runs beside hers. No blood, no strangers.' },
    { id: 'ox', title: 'The ox ran alone', kind: 'ability', source: 'Kiba and Akamaru', text: 'The ox bolted east to the river on its own. Nobody went with it.' },
    { id: 'no-chakra', title: 'No sign of a fight', kind: 'ability', source: 'Shino', text: 'Shino’s insects found no foreign chakra and no trace of combat around the cart.' },
    { id: 'sighted', title: 'A camp to the north', kind: 'ability', source: 'Hinata', text: 'A clearing two kilometres north with small fires; many small people lying still, one adult tending them.' },
    { id: 'harness', title: 'Torn harness', kind: 'physical', source: 'The ox, at the river', text: 'The harness tore at an old stitch when the cart lurched. The ox has been bellowing since — the “shouting” the patrol heard.' },
    { id: 'lantern', title: 'The lantern marker', kind: 'physical', source: 'North woods', text: 'Tomoe hung her lantern on a branch, facing the road, so that searchers could follow her.' },
    { id: 'observed', title: 'No threat in the clearing', kind: 'ability', source: 'Hinata', text: 'No weapons, no guards — only a woman nursing sick children.' },
    { id: 'tomoe-account', title: 'Tomoe’s account', kind: 'testimony', source: 'Tomoe', text: 'A boy asked for help as the axle broke; the ox bolted. She carried the feverleaf to the sick children and hung her lantern as a marker.' },
    { id: 'haru', title: 'Haru’s account', kind: 'testimony', source: 'Haru', text: 'Haru ran to the road for medicine because the camp’s children are sick. The small footprints are his.' },
    { id: 'lights', title: 'The lights explained', kind: 'testimony', source: 'Sōkichi', text: 'The woodcutters carry sick children to a cold spring at night. Their lanterns are the “bandit” lights.' },
    { id: 'outbreak', title: 'Fever outbreak', kind: 'observation', source: 'Kurenai', text: 'A dozen or more children with high fever and cough. This needs medics, not a squad.' },
  ],
  questions: [
    { id: 'where', text: 'Where is Tomoe now?', closedBy: [{ clue: 'sighted' }, { clue: 'tomoe-account' }], answer: 'North, at a camp in the woods.' },
    { id: 'willing', text: 'Did she leave willingly, or was she taken?', closedBy: [{ clue: 'tomoe-account' }, { clue: 'haru' }, { clue: 'scent' }], answer: 'She walked north beside a child, unhurt — willingly.' },
    { id: 'crate', text: 'Why is only one crate missing?', closedBy: [{ clue: 'tomoe-account' }], answer: 'Feverleaf was what the sick children needed, and one crate was all she could carry.' },
    { id: 'lights', text: 'What are the lights in the north woods?', closedBy: [{ clue: 'lights' }], answer: 'Woodcutters carrying sick children to a cold spring at night.' },
    { id: 'shouting', text: 'What was the shouting the patrol heard?', closedBy: [{ clue: 'harness' }, { clue: 'ox' }], answer: 'The ox, bellowing after it tore free.' },
  ],
  tips: [
    { id: 'ground', actor: 'kurenai', text: 'Start with what can’t lie to you: the cart and the ground around it. Footprints in fresh mud tell you who went where.', until: [{ any: [{ clue: 'sandals' }, { clue: 'small-prints' }] }] },
    { id: 'thief', actor: 'kurenai', text: 'Ask yourself what a thief would take. Have you looked at the cargo?', until: [{ clue: 'manifest' }] },
    { id: 'nose', actor: 'kiba', text: 'Akamaru’s itching to get on her trail. Want us to follow Tomoe’s scent?', until: [{ clue: 'scent' }] },
    { id: 'far', actor: 'hinata', requires: [{ any: [{ clue: 'sandals' }, { clue: 'scent' }] }], text: 'If we know which way she went… I could look much further than we can walk.', until: [{ any: [{ clue: 'sighted' }, { visited: 'woods' }] }] },
    { id: 'go', actor: 'kurenai', requires: [{ any: [{ clue: 'sandals' }, { clue: 'scent' }, { clue: 'sighted' }] }], text: 'You know which way she went. Dawn won’t wait — follow her.', until: [{ visited: 'woods' }] },
    { id: 'approach', actor: 'kurenai', requires: [{ visited: 'woods' }], text: 'Think about how you go into that clearing. Frightened people don’t talk.', until: [{ visited: 'camp' }] },
    { id: 'lights', actor: 'kurenai', requires: [{ visited: 'camp' }], text: 'Before you report, find out what those lights in the woods were. The outpost will ask.', until: [{ any: [{ clue: 'lights' }, { flag: 'stormed' }] }] },
    { id: 'children', actor: 'kurenai', requires: [{ visited: 'camp' }], text: 'Look at the children before you decide what to recommend. Then file your report.', until: [{ clue: 'outbreak' }] },
  ],
  report: {
    theory: {
      prompt: 'What happened to Tomoe?',
      options: [
        { id: 'bandits', label: 'Bandits ambushed the cart and took Tomoe and a crate', verdict: 'wrong', explain: 'Nothing at the cart shows an attack: the axle rotted through, the valuable crate was left behind, and there was no blood and no strange chakra. The kunai and the “bandit” report pointed this way, but both had innocent explanations.' },
        { id: 'willing', label: 'She left on her own, carrying the feverleaf to someone who needed it', verdict: 'correct', explain: 'Right. The axle broke, the ox bolted, and Tomoe followed a boy north to his camp with the one crate she could carry.' },
        { id: 'help', label: 'The cart broke down and she went to find help', verdict: 'partial', explain: 'True as far as it goes — but she wasn’t looking for help. She was bringing it.' },
        { id: 'ox', label: 'She chased the bolting ox and got lost in the dark', verdict: 'wrong', explain: 'The ox did bolt — but east, and alone. Tomoe’s prints and scent go north, with a child’s beside them.' },
        { id: 'sold', label: 'She staged the breakdown to sell the crate secretly', verdict: 'wrong', explain: 'Someone selling cargo would have taken the silver root, worth more than the whole cart. She took only the cheapest remedy.' },
      ],
    },
    keyEvidence: ['manifest', 'sandals', 'small-prints', 'scent', 'lantern', 'tomoe-account', 'haru', 'no-chakra'],
    recommendation: {
      prompt: 'What should Konoha do at dawn?',
      options: [
        {
          id: 'raid', label: 'Let the dawn squad sweep the north woods', verdict: 'wrong',
          explain: 'There are no bandits in the north woods — only woodcutters and sick children.',
          epilogue: 'At first light eight armed shinobi burst into a camp of sick children. No one is badly hurt, but the woodcutters scatter into the forest with their sick, and the fever spreads for days. Konoha is not welcome in the north woods for a long time.',
        },
        {
          id: 'medics', label: 'Call off the squad and send a medical team to the camp', verdict: 'correct',
          explain: 'The right call: there is no enemy to fight, and the children need medics now.',
          epilogue: 'Commander Sato grumbles, but stands his squad down. By noon a medical team reaches the clearing. Tomoe’s feverleaf held off the worst overnight, and within a week every child is on their feet. The woodcutters start leaving firewood at the outpost gate.',
        },
        {
          id: 'recover', label: 'Call off the squad, bring Tomoe home and recover the cart', verdict: 'partial',
          explain: 'Right that there’s no enemy — but it leaves a camp of sick children with one herbalist and one crate of medicine.',
          epilogue: 'The squad stands down and Tomoe returns, reluctantly, to her cart. Days later word reaches the outpost that the fever is still spreading through the camp.',
        },
        {
          id: 'wait', label: 'Hold the squad back until more is known', verdict: 'partial',
          explain: 'Cautious, but you already knew enough. Waiting cost the children time.',
          epilogue: 'The squad waits a day, until a woodcutter brings word from the camp himself. A medical team goes at last — a day later than it could have.',
        },
      ],
      basis: ['outbreak', 'tomoe-account', 'haru', 'observed'],
    },
  },
  truth: [
    'Around midnight Tomoe’s axle — rotten inside — broke just as Haru, a boy from a woodcutters’ camp, ran out of the trees asking for help: the camp’s children had a fever.',
    'The jolt panicked the ox. It tore its old harness, bolted east to the river and bellowed for hours. That was the “shouting” the patrol heard.',
    'Tomoe took the one crate she could carry — feverleaf — hung her lantern on a branch as a marker, and walked north with Haru.',
    'The kunai in the grass had been lost by an outpost patrol two days earlier. The “bandit lights” were woodcutters carrying sick children to a cold spring at night.',
  ],
  bonuses: [
    { when: { clue: 'harness' }, text: 'Unexpected discovery: the “shouting” the patrol heard was the ox. One more rumour closed.' },
    { when: { clue: 'lights' }, text: 'Additional information: the outpost’s “bandit lights” are explained. Nobody needs to chase ghosts in the north woods again.' },
  ],
});
