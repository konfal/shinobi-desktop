/**
 * CASE 001 — THE MISSING INTELLIGENCE SCROLL
 *
 * SCENARIO FICTION. Everything here except the items marked CANON is
 * invented for SHINOBI: the annex, the scroll, the operation, the people and
 * the records. None of it happened in the manga or anime.
 *
 * ── Internal case specification (spoilers for the case) ──────────────────
 * What happened: Haruto Kuze, a courier who had delivered to the annex nine
 * times that month, used a disguise — most plausibly the Transformation
 * Technique — to pass as archivist Naoe Tsuruga at 21:40. He signed in as
 * "N. Tsuruga" in his own hand, took the guard-post duplicate key (21:41),
 * broke seal A-0417, swapped K-17 for a blank he had brought, resealed the
 * case with courier tag C-2290 torn from his own pad, wrote a false 21:50
 * ledger line claiming A-0418, returned the key (22:04) and left (22:05).
 * Motive (plausible only): money — two advance requests, one refused; an
 * intercepted message expects plans from "our friend of the satchel".
 * Opportunity: absent from the dispatch office 21:20–22:25; 12 minutes away.
 * Misleading: the access log and Sen's identification (Naoe), the ledger
 * line (Naoe), Kaede's refused request (Kaede), the Hokage Building stamp
 * (not an alibi), the rear hatch / prints (route), the anonymous tip (Sen).
 * Minimum to solve: tag serial → issuance → Haruto's pad; night log vs his
 * statement; handwriting vs Sen's identification; key register.
 * Genuinely unknown: the buyer, where K-17 is now, the exact disguise, motive.
 */
import { defineCase } from '../engine/schema.ts';

const T = (h: number, m: number, nextDay = false) => (nextDay ? 1440 : 0) + h * 60 + m;
const G1 = { manga: 1, anime: { series: 'naruto' as const, episode: 1 } };

export const case001 = defineCase({
  id: 'case-001',
  code: 'CASE 001',
  title: 'The Missing Intelligence Scroll',
  kanji: '巻',
  classification: 'Classified — Konoha Intelligence Division',
  tagline: 'A restricted scroll vanished from a sealed case during a closed night. The records disagree.',
  gate: G1,
  recommended: 'chunin',
  disclaimer: 'Scenario fiction. Case 001 is an original mystery written for SHINOBI. Its people, records and incident are invented and did not happen in the manga or anime. Canon material is marked CANON and cited; conclusions are marked INFERENCE.',
  setting: 'Konohagakure in a quiet season. The case is set at no particular point in the story and touches no canonical event.',

  briefing: {
    from: "Hokage's office — Intelligence Division desk",
    incident: [
      'At 06:30 on the 15th, the archivist of the Third Records Annex opened sealed case K-17 and found a blank scroll where the K-17 scroll should have been.',
      'K-17 holds the relay schedule and safehouse routes of Operation Kawasemi, a protected operation. It was last checked present at 19:05 on the 14th.',
      'The annex was closed for an inventory audit from 18:00 to 06:00. Only rostered staff were allowed inside.',
    ],
    objectives: [
      'Establish what happened to K-17 and how it left the case.',
      'Determine which records can be trusted.',
      'Identify who had the opportunity — and who is actually responsible.',
      'Reconstruct the night in order, with the window in which the scroll was taken.',
      'State plainly what remains uncertain.',
    ],
    known: [
      'The case was found sealed, with a seal that appeared unbroken.',
      'The annex has one staff entrance, past a guard post that keeps the access log.',
      'Four people are on the night roster, and one courier delivery was scheduled.',
    ],
    unknown: [
      'When the scroll was taken.',
      'How whoever took it got into the vault room.',
      'Whether the records of the night are accurate.',
    ],
    resources: [
      'Scene access: the annex is held as it was found.',
      'Archive requests across Konoha offices.',
      'Interviews with everyone on the roster and the scheduled courier.',
      'The analysis desk, the district map and the case chronology.',
    ],
  },

  people: [
    {
      id: 'naoe', name: 'Naoe Tsuruga', role: 'Senior archivist, Third Records Annex', layer: 'fiction', kanji: '鶴', ofInterest: true,
      summary: 'Ran the audit. Found K-17 missing.',
      dossier: ['Twelve years in records; senior archivist of the annex for five.', 'Keeps the seal ledger and draws the A-series seal tags for every audit.', 'Carries her own vault-room key.'],
    },
    {
      id: 'kaede', name: 'Kaede Kanzaki', role: 'Analyst, cryptanalysis office (seconded to the audit)', layer: 'fiction', kanji: '楓', ofInterest: true,
      summary: 'Helped catalogue during the audit. Asked to see K-17 two days earlier.',
      dossier: ['Cryptanalyst; seconded to the annex audit for cataloguing.', 'Has been working on an intercepted message since the 12th.'],
    },
    {
      id: 'sen', name: 'Sen Imari', role: 'Chūnin, annex door guard (18:00–00:00)', layer: 'fiction', kanji: '泉', ofInterest: true,
      summary: 'Kept the access log and the duplicate vault key on the evening shift.',
      dossier: ['Six years on the annex door.', 'Writes the time column of the access log as visitors sign.'],
    },
    {
      id: 'tomoe', name: 'Tomoe Ogura', role: 'Night relief guard (00:00–06:00)', layer: 'fiction', kanji: '巴', ofInterest: true,
      summary: 'Took over the door at midnight.',
      dossier: ['Night relief on the annex and two other record stores.'],
    },
    {
      id: 'haruto', name: 'Haruto Kuze', role: 'Courier, Courier Corps', layer: 'fiction', kanji: '久', ofInterest: true,
      summary: 'Scheduled for a 22:30 delivery to the annex that night.',
      dossier: ['Regular courier on the annex route.', 'Carries a C-series seal-tag pad for sealing dispatch satchels.'],
    },
  ],

  locations: [
    {
      id: 'annex', name: 'Third Records Annex', layer: 'fiction', sketch: { x: 0.56, y: 0.56 },
      description: 'A two-storey records store a few streets from the administrative quarter.',
      approx: 'Fictional building. Its position on this sketch is invented for the case.',
    },
    {
      id: 'dispatch', name: 'Courier Corps dispatch office', layer: 'fiction', sketch: { x: 0.18, y: 0.78 },
      description: 'Where couriers collect and sort satchels. Keeps a night log of who is in and out.',
      approx: 'Fictional office; position invented.',
    },
    {
      id: 'crypt', name: 'Cryptanalysis office', layer: 'fiction', sketch: { x: 0.86, y: 0.28 },
      description: 'Where intercepted messages are worked. Keeps a door log.',
      approx: 'The office and its position are scenario fiction.',
      canonRef: { kind: 'organization', id: 'konoha-cryptanalysis-team' },
    },
    {
      id: 'hokage', name: 'Hokage Building', layer: 'canon', sketch: { x: 0.42, y: 0.2 },
      description: 'The seat of the village leader. Its records office stamps every document it receives.',
      approx: 'The building is a real Konoha landmark; its records office procedures and the distances on this sketch are scenario estimates.',
      atlasPlace: 'hokage-building',
      canonRef: { kind: 'location', id: 'hokage-building' },
    },
  ],

  rooms: [
    { id: 'rear', label: 'Stacks & rear hatch', rect: { x: 0.04, y: 0.04, w: 0.44, h: 0.24 } },
    { id: 'vault', label: 'Vault room', rect: { x: 0.52, y: 0.04, w: 0.44, h: 0.24 } },
    { id: 'reading', label: 'Reading room', rect: { x: 0.04, y: 0.31, w: 0.92, h: 0.38 } },
    { id: 'entrance', label: 'Entrance & guard post', rect: { x: 0.04, y: 0.72, w: 0.5, h: 0.24 } },
  ],

  objects: [
    {
      id: 'guard-post', location: 'entrance', label: 'Guard post', kanji: '番', at: { x: 0.24, y: 0.84 },
      prompt: 'Read the access log and key register',
      description: 'A desk by the only staff door. The access log lies open; the duplicate vault key hangs on a hook behind it.',
      reveals: ['access-log', 'key-register'],
    },
    {
      id: 'archivist-desk', location: 'reading', label: "Archivist's desk", kanji: '帳', at: { x: 0.7, y: 0.42 },
      prompt: 'Open the seal ledger',
      description: 'Beside the vault-room door. The seal ledger records every case opened and every tag applied.',
      reveals: ['seal-ledger'],
    },
    {
      id: 'vault-case', location: 'vault', label: 'Case K-17', kanji: '函', at: { x: 0.66, y: 0.16 },
      prompt: 'Examine the case and its contents',
      description: 'A lacquered document case on the vault shelf, held shut by a paper seal tag.',
      reveals: ['vault-case', 'decoy-scroll'],
    },
    {
      id: 'waste-basket', location: 'vault', label: 'Waste basket', kanji: '屑', at: { x: 0.87, y: 0.17 },
      prompt: 'Search the basket',
      description: 'A small basket under the vault shelf.',
      reveals: ['torn-seal'],
    },
    {
      id: 'rear-hatch', location: 'rear', label: 'Rear hatch', kanji: '扉', at: { x: 0.2, y: 0.16 },
      prompt: 'Inspect the hatch',
      description: 'A low hatch for deliveries, barred from inside. Opened only for scheduled drops.',
      reveals: ['rear-hatch', 'hatch-prints'],
    },
  ],

  evidence: [
    /* Briefing pack ----------------------------------------------------- */
    {
      id: 'incident-report', title: 'Incident report', category: 'documentary', form: 'document', layer: 'fiction', via: 'briefing', essential: true,
      source: 'Naoe Tsuruga, filed 06:40 on the 15th',
      summary: 'K-17 found replaced by a blank at 06:30; last verified at 19:05.',
      lines: [
        { text: 'INCIDENT — Third Records Annex — filed 06:40', margin: 'Report' },
        { text: '06:25  Arrived. Opened the vault room with my key.', hand: 'A' },
        { text: '06:30  Case K-17: seal unbroken. Broke it for the morning count.', hand: 'A', detail: 'unbroken' },
        { text: 'Tube holds a blank scroll of the same length. K-17 is missing.', hand: 'A' },
        { text: 'Last verified present: 19:05 on the 14th, during the audit.', hand: 'A' },
        { text: '— Naoe Tsuruga', hand: 'A' },
      ],
      details: [{ id: 'unbroken', label: '"Seal unbroken"', reveals: 'She checked that the seal was unbroken — not which seal it was.' }],
      reliability: 'verified', reliabilityNote: 'A first-hand account of what was found, written within minutes.',
      mentions: ['p:naoe', 'l:annex'],
    },
    {
      id: 'duty-roster', title: 'Restricted-period roster', category: 'documentary', form: 'document', layer: 'fiction', via: 'briefing', essential: true,
      source: 'Records Division', summary: 'Who was allowed in between 18:00 and 06:00, and the one scheduled delivery.',
      lines: [
        { text: 'THIRD RECORDS ANNEX — CLOSED FOR AUDIT — 14th 18:00 to 15th 06:00', margin: 'Roster' },
        { text: 'Audit: Naoe Tsuruga (archivist) · Kaede Kanzaki (analyst, cataloguing)' },
        { text: 'Door: Sen Imari 18:00–00:00 · Tomoe Ogura 00:00–06:00' },
        { text: 'Scheduled delivery: 22:30, rear hatch — Courier Corps (H. Kuze)' },
      ],
      reliability: 'verified', reliabilityNote: 'Official roster.',
      mentions: ['p:naoe', 'p:kaede', 'p:sen', 'p:tomoe', 'p:haruto'],
    },
    {
      id: 'annex-layout', title: 'Annex layout', category: 'environmental', form: 'document', layer: 'fiction', via: 'briefing',
      source: 'Facility plan', summary: 'One staff door, one barred rear hatch, a single locked vault room.',
      lines: [
        { text: 'Staff entrance: one door, past the guard post. All entries logged.' },
        { text: 'Rear hatch: deliveries only; barred from inside; opened by the archivist for scheduled drops.' },
        { text: 'Vault room: one door off the reading room; keyed lock. Archivist holds a key; a duplicate hangs at the guard post.' },
        { text: 'Windows: barred on both floors.' },
      ],
      reliability: 'verified', reliabilityNote: 'Facility plan, checked on site.',
      mentions: ['l:annex'],
    },
    {
      id: 'naoe-statement', title: "Naoe's statement", category: 'testimonial', form: 'statement', layer: 'fiction', via: 'briefing',
      source: 'Naoe Tsuruga, 07:10 on the 15th',
      summary: 'Left at 21:00, locked the vault room, took the interim report to the Hokage Building, went home.',
      lines: [
        { text: '"I checked K-17 at 19:05 — it was there — and resealed it with A-0417."' },
        { text: '"I locked the vault room and signed out at 21:00, took the interim report to the Hokage Building, then went home. I didn\'t come back until 06:25."' },
      ],
      reliability: 'unverified', reliabilityNote: 'Her own account. Parts can be checked against records.',
      mentions: ['p:naoe'],
    },
    {
      id: 'sen-statement', title: "Sen's statement", category: 'testimonial', form: 'statement', layer: 'fiction', via: 'briefing', essential: true,
      source: 'Sen Imari, door guard, 07:20 on the 15th',
      summary: 'The archivist came back around half past nine, took the duplicate key, left a little after ten.',
      lines: [
        { text: '"Archivist Tsuruga came back around half past nine — said she\'d left something — and asked for the vault key."' },
        { text: '"She left a little after ten and brought the key back. Nobody else came in on my shift."' },
      ],
      details: [
        { id: 'no-greeting', label: 'On her manner', reveals: 'Asked whether she seemed as usual: "She didn\'t call me Sen-kun. She always does. I thought she was tired."' },
        { id: 'time', label: 'On the time', reveals: 'On "half past nine": "The log\'s right — I write the time as they sign. Half past nine was a guess."' },
      ],
      reliability: 'unverified', reliabilityNote: 'An honest-sounding eyewitness account — of what he saw.',
      misleading: 'Sen told the truth about what he saw: someone with Naoe\'s face. His identification was the mistake, not a lie.',
      mentions: ['p:sen', 'p:naoe'],
    },
    {
      id: 'kaede-statement', title: "Kaede's statement", category: 'testimonial', form: 'statement', layer: 'fiction', via: 'briefing',
      source: 'Kaede Kanzaki, 07:30 on the 15th',
      summary: 'Left at 20:30; worked at the cryptanalysis office until about 23:30.',
      lines: [
        { text: '"I catalogued in the reading room until 20:30, then went back to the cryptanalysis office. I worked there until about half eleven."' },
      ],
      details: [{ id: 'saw-scroll', label: 'On the 19:05 check', reveals: '"Naoe opened K-17 with the door wide. I saw the scroll. Then she locked the room and worked at her desk outside it."' }],
      reliability: 'unverified', reliabilityNote: 'Her own account.',
      mentions: ['p:kaede'],
    },
    {
      id: 'haruto-statement', title: "Haruto's statement", category: 'testimonial', form: 'statement', layer: 'fiction', via: 'briefing', essential: true,
      source: 'Haruto Kuze, 08:00 on the 15th',
      summary: 'Delivery postponed; stayed at the dispatch office sorting satchels until eleven.',
      lines: [{ text: '"My 22:30 drop was called off, so I stayed at the dispatch office sorting satchels until eleven. Never went near the annex."' }],
      reliability: 'unverified', reliabilityNote: 'His own account.',
      misleading: 'A false alibi — the dispatch office\'s own night log shows him out from 21:20 to 22:25.',
      mentions: ['p:haruto', 'l:dispatch'],
    },
    {
      id: 'anonymous-tip', title: 'Anonymous note', category: 'documentary', form: 'document', layer: 'fiction', via: 'briefing', minDifficulty: 'anbu',
      source: 'Unsigned; left at the division door', summary: 'Insinuates that the door guard kept a key he should not.',
      lines: [{ text: '"Ask the door guard why he keeps a key that isn\'t his."', hand: 'Z' }],
      reliability: 'unverified', reliabilityNote: 'Unsigned and unsourced.',
      misleading: 'Pure insinuation. Regulation keeps the duplicate at the guard post, and its one use that night is logged.',
      mentions: ['p:sen'],
    },

    /* Scene ------------------------------------------------------------- */
    {
      id: 'access-log', title: 'Access log', category: 'documentary', form: 'document', layer: 'fiction', via: 'scene', essential: true,
      source: 'Guard post — time column by the guard, names signed by each visitor',
      summary: 'Every entry and exit at the staff door, 14th–15th.',
      lines: [
        { text: 'ACCESS LOG — STAFF DOOR', margin: 'Log' },
        { text: '18:10  in   Naoe Tsuruga', hand: 'A', detail: 'sig-1810' },
        { text: '18:12  in   Kaede Kanzaki', hand: 'K' },
        { text: '20:30  out  Kaede Kanzaki', hand: 'K' },
        { text: '21:00  out  Naoe Tsuruga', hand: 'A', detail: 'sig-2100' },
        { text: '21:40  in   N. Tsuruga', hand: 'X', detail: 'sig-2140' },
        { text: '22:05  out  N. Tsuruga', hand: 'X' },
        { text: '00:00  shift — S. Imari to T. Ogura', hand: 'S' },
        { text: '06:25  in   Naoe Tsuruga', hand: 'A' },
      ],
      details: [
        { id: 'sig-1810', label: '18:10 signature', reveals: '"Naoe Tsuruga" in full, a looping hand that slopes to the left.' },
        { id: 'sig-2100', label: '21:00 signature', reveals: 'The same left-sloping hand, signed in full.' },
        { id: 'sig-2140', label: '21:40 signature', reveals: '"N. Tsuruga" — initial only, in heavy upright strokes. Every other entry in her name is signed in full and slopes left.' },
      ],
      reliability: 'verified', reliabilityNote: 'A contemporaneous record. It shows the names visitors wrote — not who they were.',
      misleading: 'The 21:40 line names the archivist. The log can only record the name a visitor writes.',
      mentions: ['p:naoe', 'p:kaede', 'p:sen'],
    },
    {
      id: 'key-register', title: 'Duplicate-key register', category: 'documentary', form: 'document', layer: 'fiction', via: 'scene', essential: true,
      source: 'Guard post', summary: 'The vault-room duplicate went out at 21:41 and came back at 22:04.',
      lines: [
        { text: 'VAULT ROOM — DUPLICATE KEY (Regulation 7: kept at the post, issued to the duty archivist only)', margin: 'Register', detail: 'header' },
        { text: '21:41  out  — Tsuruga        (guard: S.I.)', hand: 'X', detail: 'only-use' },
        { text: '22:04  returned               (guard: S.I.)', hand: 'S' },
      ],
      details: [
        { id: 'header', label: 'Regulation 7', reveals: 'The duplicate is meant to hang at the guard post; the guard hands it only to the duty archivist.' },
        { id: 'only-use', label: '21:41 entry', reveals: 'The only use of the duplicate this month. Naoe has never needed it before.' },
      ],
      reliability: 'verified', reliabilityNote: 'Contemporaneous; countersigned by the guard.',
      mentions: ['p:sen', 'p:naoe'],
    },
    {
      id: 'seal-ledger', title: 'Seal ledger', category: 'documentary', form: 'document', layer: 'fiction', via: 'scene', essential: true,
      source: "Archivist's desk", summary: 'Every case opened and every tag applied during the audit.',
      lines: [
        { text: 'SEAL LEDGER — 14th', margin: 'Ledger' },
        { text: '18:10  Pad A-0411 to A-0420 drawn for audit. — N.T.', hand: 'A' },
        { text: '18:40–19:00  Cases K-09 to K-16 checked; resealed A-0411 to A-0416. — N.T.', hand: 'A' },
        { text: '19:05  K-17 opened for audit; contents verified; resealed A-0417. — N.T.', hand: 'A', detail: 'line-1905' },
        { text: '21:50  K-17 re-audit; resealed A-0418. — N.T.', hand: 'X', detail: 'line-2150' },
      ],
      details: [
        { id: 'line-1905', label: '19:05 line', reveals: "Naoe's left-sloping hand — the same as her signatures in the access log." },
        { id: 'line-2150', label: '21:50 line', reveals: 'Heavier, upright strokes in darker ink. "Re-audit" appears nowhere else — the audit is logged by case range, never one case at a time.' },
      ],
      reliability: 'verified', reliabilityNote: 'The official ledger of the annex.',
      misleading: 'Its last line is a forgery written to make a second opening look routine.',
      mentions: ['p:naoe'],
    },
    {
      id: 'vault-case', title: 'Case K-17', category: 'physical', form: 'object', layer: 'fiction', via: 'scene', essential: true,
      source: 'Vault room shelf', summary: 'The sealed case that held K-17.',
      faces: [
        { id: 'front', label: 'Front', motif: 'case-front', description: 'Lacquered case. Label: "K-17 — Kawasemi relay schedule — RESTRICTED". No pry marks on the latch.', details: ['latch'] },
        { id: 'side', label: 'Seal side', motif: 'case-side', description: 'The paper seal tag across the lid joint, intact until this morning.', details: ['serial'] },
        { id: 'open', label: 'Inside', motif: 'case-open', description: 'A scroll tube holding a blank scroll.', details: [] },
      ],
      details: [
        { id: 'latch', label: 'Latch', reveals: 'No pry marks. The case was opened by breaking its seal, not by force.' },
        { id: 'serial', label: 'Seal serial', reveals: 'The seal reads C-2290. Archivists seal cases with A-series tags; the C-series is issued to the Courier Corps for dispatch satchels.', establishes: 'courier-seal' },
      ],
      reliability: 'verified', reliabilityNote: 'Examined in place.',
      mentions: ['l:annex'],
    },
    {
      id: 'decoy-scroll', title: 'Blank scroll from the case', category: 'physical', form: 'object', layer: 'fiction', via: 'scene',
      source: 'Inside case K-17', summary: 'A blank left in K-17\'s tube.',
      faces: [{ id: 'scroll', label: 'Scroll', motif: 'scroll', description: 'Unmarked paper on a plain rod.', details: ['stock'] }],
      details: [{ id: 'stock', label: 'Paper and length', reveals: 'General-supply stock, available in any office — cut to K-17\'s exact length.' }],
      reliability: 'verified', reliabilityNote: 'Examined in place.',
      mentions: [],
    },
    {
      id: 'torn-seal', title: 'Torn seal tag', category: 'physical', form: 'object', layer: 'fiction', via: 'scene',
      source: 'Vault-room waste basket', summary: 'A torn A-series seal.',
      faces: [{ id: 'fragment', label: 'Fragment', motif: 'seal-fragment', description: 'Two halves of a paper seal tag.', details: ['number', 'tear'] }],
      details: [
        { id: 'number', label: 'Serial', reveals: 'A-0417 — the tag Naoe applied to K-17 at 19:05.' },
        { id: 'tear', label: 'Edges', reveals: 'Torn by hand, not cut.' },
      ],
      reliability: 'verified', reliabilityNote: 'Found in place.',
      mentions: [],
    },
    {
      id: 'rear-hatch', title: 'Rear hatch', category: 'environmental', form: 'object', layer: 'fiction', via: 'scene',
      source: 'Stacks, ground floor', summary: 'The only other way in or out.',
      faces: [{ id: 'hatch', label: 'Hatch and bar', motif: 'hatch', description: 'A low hatch, barred from inside.', details: ['dust'] }],
      details: [{ id: 'dust', label: 'Bar and sill', reveals: 'An unbroken film of dust along the bar and the sill. The bar has not been lifted for days.' }],
      reliability: 'verified', reliabilityNote: 'Examined in place.',
      mentions: ['l:annex'],
    },
    {
      id: 'hatch-prints', title: 'Prints by the hatch', category: 'physical', form: 'object', layer: 'fiction', via: 'scene', minDifficulty: 'jonin',
      source: 'Stacks floor, inside the hatch', summary: 'Damp sandal prints near the rear hatch.',
      faces: [{ id: 'prints', label: 'Floor', motif: 'prints', description: 'Dried-damp prints on the boards.', details: ['damp'] }],
      details: [{ id: 'damp', label: 'Prints', reveals: 'Standard-issue sandals, damp when made. They come up to the bar and turn back.' }],
      reliability: 'verified', reliabilityNote: 'Found in place.',
      misleading: "Tomoe's 02:00 round, after a shower. They show someone checked the hatch — not that anyone used it.",
      mentions: [],
    },

    /* Archives ---------------------------------------------------------- */
    {
      id: 'request-memo', title: 'Refused request to consult K-17', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive',
      source: 'Records Division registry, 12th', summary: 'Kaede asked to see K-17 two days before; refused.',
      lines: [
        { text: 'REQUEST — consult K-17, appendix 3 (cipher table), to decrypt intercept of the 12th.', hand: 'K' },
        { text: '— Kaede Kanzaki', hand: 'K', detail: 'kaede-sig' },
        { text: 'DECISION: Refused. K-17 is restricted to the operation\'s planners. — Records Division' },
      ],
      details: [{ id: 'kaede-sig', label: 'Signature', reveals: "Kaede's signature: a narrow, rapid cursive." }],
      reliability: 'verified', reliabilityNote: 'Registry copy.',
      misleading: 'It gives Kaede a reason to want K-17. Wanting is not taking — and she was elsewhere during the only time the vault room was opened.',
      mentions: ['p:kaede'],
    },
    {
      id: 'night-log', title: 'Dispatch office night log', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive', essential: true,
      source: 'Courier Corps — kept by night clerk M. Shirane', summary: 'Who was in and out of the dispatch office on the 14th.',
      lines: [
        { text: 'COURIER CORPS — DISPATCH OFFICE — NIGHT LOG — 14th', margin: 'Log' },
        { text: '18:00  Kuze H. — on shift (sorting)' },
        { text: '20:00  Notice to Third Annex: 22:30 drop postponed (audit)' },
        { text: '21:20  Kuze H. — out', detail: 'out' },
        { text: '22:25  Kuze H. — in' },
        { text: '23:05  Kuze H. — off shift' },
        { text: 'Each entry countersigned — M. Shirane, night clerk' },
      ],
      details: [{ id: 'out', label: '21:20–22:25', reveals: 'Out for sixty-five minutes. No destination recorded.' }],
      reliability: 'verified', reliabilityNote: 'Contemporaneous; countersigned by the clerk.',
      mentions: ['p:haruto', 'l:dispatch'],
    },
    {
      id: 'dispatch-schedule', title: 'Courier delivery schedule', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive',
      source: 'Courier Corps', summary: 'The 22:30 annex drop was postponed at 20:00.',
      lines: [
        { text: '14th — 22:30 — Third Records Annex — H. Kuze' },
        { text: 'POSTPONED — annex closed for audit. Notice sent 20:00.' },
      ],
      reliability: 'verified', reliabilityNote: 'Official schedule.',
      mentions: ['p:haruto'],
    },
    {
      id: 'tag-issuance', title: 'Seal-tag issuance register (courier series)', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive', essential: true,
      source: 'Courier Corps stores', summary: 'Which courier was issued which block of C-series tags.',
      lines: [
        { text: 'SEAL TAGS — COURIER SERIES', margin: 'Register' },
        { text: '10th  C-2261 to C-2280  Ryōta Asagi (on leave from the 11th; pad returned complete)' },
        { text: '12th  C-2281 to C-2300  Haruto Kuze', detail: 'range' },
        { text: '13th  C-2301 to C-2320  reserve — not issued' },
      ],
      details: [{ id: 'range', label: 'C-2281 to C-2300', reveals: "C-2290 falls inside Haruto Kuze's block. No other issued block contains it." }],
      reliability: 'verified', reliabilityNote: 'Stores register.',
      mentions: ['p:haruto'],
    },
    {
      id: 'haruto-pad', title: "Haruto's seal-tag pad", category: 'physical', form: 'object', layer: 'fiction', via: 'archive', essential: true,
      source: 'Inspected at the Courier Corps', summary: 'The stubs of C-2281 to C-2300.',
      faces: [{ id: 'pad', label: 'Stubs', motif: 'pad', description: 'A tag pad with numbered stubs.', details: ['stub'] }],
      details: [
        { id: 'stub', label: 'Stubs', reveals: 'C-2281 to C-2289 each match a dispatch entry. C-2290 is torn out — no entry. C-2291 onward unused.' },
        { id: 'claim-spoiled', label: "Haruto's explanation", reveals: 'Haruto: "I spoiled one and threw it away." Nothing supports or refutes this.' },
      ],
      reliability: 'verified', reliabilityNote: 'Inspected by the division.',
      mentions: ['p:haruto'],
    },
    {
      id: 'delivery-receipts', title: 'Annex delivery receipts', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive',
      source: 'Third Records Annex', summary: 'Deliveries to the annex over the past month.',
      lines: [
        { text: 'Nine deliveries in the past month — every one by H. KUZE.' },
        { text: 'Each satchel opened and resealed by the archivist in the courier\'s presence; countersigned "Naoe Tsuruga".' },
        { text: 'Courier entries in block capitals (Courier Corps regulation).', detail: 'block' },
      ],
      details: [{ id: 'block', label: 'Block capitals', reveals: "Couriers write in block capitals by regulation: Haruto's ordinary hand appears nowhere here." }],
      reliability: 'verified', reliabilityNote: 'Annex receipts.',
      mentions: ['p:haruto', 'p:naoe'],
    },
    {
      id: 'personnel-note', title: 'Personnel file: Haruto Kuze', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive',
      source: 'Courier Corps', summary: 'Two salary advances requested this season; the second refused.',
      lines: [{ text: 'Advance requested 2nd — granted. Advance requested 9th — refused.' }],
      reliability: 'partial', reliabilityNote: 'The requests are on file; why he wanted the money is not.',
      mentions: ['p:haruto'],
    },
    {
      id: 'crypt-log', title: 'Cryptanalysis office door log', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive', essential: true,
      source: 'Cryptanalysis office duty officer', summary: 'Kaede in 20:45, out 23:30.',
      lines: [
        { text: '20:45  in   K. Kanzaki', hand: 'K' },
        { text: '23:30  out  K. Kanzaki', hand: 'K' },
        { text: 'Countersigned by the duty officer.' },
      ],
      reliability: 'verified', reliabilityNote: 'Contemporaneous; countersigned.',
      mentions: ['p:kaede', 'l:crypt'],
    },
    {
      id: 'records-stamp', title: 'Hokage Building receipt stamp', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive',
      source: 'Hokage Building records office', summary: "Naoe's interim report received at 21:15.",
      lines: [{ text: 'RECEIVED — Interim audit report, Third Records Annex — 21:15 — delivered in person by N. Tsuruga' }],
      reliability: 'verified', reliabilityNote: 'Office stamp.',
      misleading: 'It places Naoe at the Hokage Building at 21:15 — and nine minutes is enough to be back by 21:40. It is not an alibi.',
      mentions: ['p:naoe', 'l:hokage'],
    },
    {
      id: 'patrol-sheet', title: 'Night patrol sheet', category: 'documentary', form: 'document', layer: 'fiction', via: 'archive', minDifficulty: 'jonin',
      source: 'Tomoe Ogura', summary: '02:00 round: rear hatch checked from inside.',
      lines: [
        { text: '01:30  Rain shower.', hand: 'T' },
        { text: '02:00  Round: rear hatch bar checked from inside — secure.', hand: 'T' },
      ],
      reliability: 'verified', reliabilityNote: 'Patrol record.',
      mentions: ['p:tomoe'],
    },

    /* Interviews -------------------------------------------------------- */
    {
      id: 'morning-note', title: "Tomoe's handover note", category: 'documentary', form: 'document', layer: 'fiction', via: 'interview', essential: true,
      source: 'Tomoe Ogura, night door', summary: 'Naoe opened the vault room with her own key at 06:25.',
      lines: [
        { text: '00:00  Took over from S. Imari. Duplicate key on its hook.', hand: 'T', detail: 'hook' },
        { text: 'Quiet night. No entries.', hand: 'T' },
        { text: '06:25  Archivist Tsuruga in; opened the vault room with her own key.', hand: 'T', detail: 'own-key' },
        { text: '— T. Ogura', hand: 'T' },
      ],
      details: [
        { id: 'hook', label: 'Duplicate key', reveals: 'The duplicate hung on its hook from midnight to morning.' },
        { id: 'own-key', label: '06:25', reveals: 'Tomoe watched Naoe open the vault room with a key from her own ring.' },
      ],
      reliability: 'partial', reliabilityNote: 'A guard\'s note, written at the end of the shift.',
      mentions: ['p:tomoe', 'p:naoe'],
    },
    {
      id: 'naoe-pad', title: "Naoe's A-series pad", category: 'physical', form: 'object', layer: 'fiction', via: 'interview', essential: true,
      source: 'Produced by Naoe during interview', summary: 'The pad she drew at 18:10.',
      faces: [{ id: 'pad', label: 'Pad', motif: 'pad', description: 'Seal-tag pad, A-0411 to A-0420.', details: ['remaining'] }],
      details: [{ id: 'remaining', label: 'Remaining tags', reveals: 'A-0418, A-0419 and A-0420 are still attached. A-0411 to A-0417 have been used.' }],
      reliability: 'verified', reliabilityNote: 'Inspected by you.',
      mentions: ['p:naoe'],
    },
    {
      id: 'intercept', title: 'Intercepted message', category: 'technical', form: 'intercept', layer: 'fiction', via: 'intercept',
      source: 'East checkpoint, 12th — decrypted by Kaede Kanzaki',
      summary: 'Someone outside expects "the nest plans" from "our friend of the satchel".',
      lines: [
        { text: 'INTERCEPT — east checkpoint — 12th — hand cipher', margin: 'Intercept' },
        { text: '"The nest plans come with our friend of the satchel."', detail: 'satchel' },
        { text: '"Third night, the stone lanterns. Payment as agreed."', detail: 'night' },
      ],
      details: [
        { id: 'satchel', label: '"Friend of the satchel"', reveals: 'A courier is the obvious reading. It names no one.' },
        { id: 'night', label: '"Third night"', reveals: 'Counting from the 12th, the third night is the 14th — the night K-17 vanished. If that reading is right.' },
      ],
      reliability: 'partial', reliabilityNote: 'The interception is logged; the decryption is Kaede\'s reading of a hand cipher.',
      mentions: ['p:kaede'],
    },
    {
      id: 'haruto-revised', title: "Haruto's revised account", category: 'testimonial', form: 'statement', layer: 'fiction', via: 'interview',
      source: 'Haruto Kuze, shown the night log', summary: '"I stepped out to eat."',
      lines: [{ text: '"I… stepped out to eat. Somewhere on the market road. I don\'t remember which stall."' }],
      reliability: 'unverified', reliabilityNote: 'Unverifiable as given.',
      mentions: ['p:haruto'],
    },

    /* Analysis and map -------------------------------------------------- */
    {
      id: 'handwriting', title: 'Handwriting comparison', category: 'technical', form: 'analysis', layer: 'inference', via: 'analysis', essential: true,
      source: 'Your comparison at the analysis desk', summary: 'The 21:40 visitor and the 21:50 ledger writer share one hand — not Naoe\'s.',
      lines: [
        { text: 'Hand A — left-sloping, signed in full: access log 18:10, 21:00, 06:25; ledger 18:10–19:05.' },
        { text: 'Hand X — upright, heavy: access log 21:40 and 22:05; key register 21:41; ledger 21:50.' },
        { text: 'Conclusion: one person wrote every "Tsuruga" entry between 21:40 and 22:05, and it was not the person who wrote the rest.' },
      ],
      reliability: 'partial', reliabilityNote: 'A comparison by eye, not a formal examination — but the difference is not subtle.',
      mentions: ['p:naoe'],
    },
    {
      id: 'route-dispatch', title: 'Route: dispatch office ↔ annex', category: 'environmental', form: 'measurement', layer: 'fiction', via: 'map',
      source: 'District sketch — scenario estimate', summary: 'About twelve minutes at a brisk walk.',
      lines: [{ text: 'Dispatch office → Third Records Annex: about 12 minutes at a brisk walk.' }],
      reliability: 'partial', reliabilityNote: 'A scenario estimate, not survey data.',
      mentions: ['l:dispatch', 'l:annex'],
    },
    {
      id: 'route-hokage', title: 'Route: Hokage Building ↔ annex', category: 'environmental', form: 'measurement', layer: 'fiction', via: 'map',
      source: 'District sketch — scenario estimate', summary: 'About nine minutes.',
      lines: [{ text: 'Hokage Building → Third Records Annex: about 9 minutes.' }],
      reliability: 'partial', reliabilityNote: 'A scenario estimate, not survey data.',
      mentions: ['l:hokage', 'l:annex'],
    },
    {
      id: 'route-crypt', title: 'Route: cryptanalysis office ↔ annex', category: 'environmental', form: 'measurement', layer: 'fiction', via: 'map',
      source: 'District sketch — scenario estimate', summary: 'About fifteen minutes.',
      lines: [{ text: 'Cryptanalysis office → Third Records Annex: about 15 minutes.' }],
      reliability: 'partial', reliabilityNote: 'A scenario estimate, not survey data.',
      mentions: ['l:crypt', 'l:annex'],
    },
  ],

  requests: [
    { id: 'req-memo', label: 'Access requests concerning K-17', office: 'Records Division registry', description: 'Anyone who asked to see K-17 recently.', reveals: ['request-memo'] },
    { id: 'req-nightlog', label: 'Dispatch office night log, 14th', office: 'Courier Corps', description: 'The courier office logs its staff in and out.', reveals: ['night-log'] },
    { id: 'req-schedule', label: 'Courier delivery schedule, 14th', office: 'Courier Corps', description: 'What was due at the annex, and whether it came.', reveals: ['dispatch-schedule'] },
    { id: 'req-receipts', label: 'Annex delivery receipts, past month', office: 'Third Records Annex', description: 'Who has been delivering to the annex.', reveals: ['delivery-receipts'] },
    { id: 'req-crypt', label: 'Cryptanalysis office door log, 14th', office: 'Cryptanalysis office', description: 'Checks Kaede\'s account.', reveals: ['crypt-log'] },
    { id: 'req-stamp', label: 'Hokage Building records office receipts, 14th', office: 'Hokage Building', description: 'Checks Naoe\'s account of her evening.', reveals: ['records-stamp'], requires: [{ evidence: 'naoe-statement' }] },
    { id: 'req-issuance', label: 'Seal-tag issuance register — courier series', office: 'Courier Corps stores', description: 'Who was issued which C-series tags.', reveals: ['tag-issuance'], requires: [{ detail: 'vault-case/serial' }] },
    { id: 'req-pad', label: "Inspect Haruto Kuze's tag pad", office: 'Courier Corps', description: 'Account for every tag in his block.', reveals: ['haruto-pad'], requires: [{ evidence: 'tag-issuance' }] },
    { id: 'req-personnel', label: 'Personnel file: Haruto Kuze', office: 'Courier Corps', description: 'Background on a person of interest.', reveals: ['personnel-note'], requires: [{ evidence: 'tag-issuance' }] },
    { id: 'req-patrol', label: 'Night patrol sheet', office: 'Annex door', description: "The night guard's rounds.", reveals: ['patrol-sheet'], requires: [{ evidence: 'hatch-prints' }], minDifficulty: 'jonin' },
  ],

  witnesses: [
    {
      person: 'naoe', statement: 'naoe-statement', setting: 'Records Division interview room, morning of the 15th.',
      topics: [
        { id: 'key', label: 'Where was your vault-room key overnight?', kind: 'location', answer: ['"On my ring. It never leaves me."', '"I opened the vault room with it this morning — ask the night guard, she saw me."'], reveals: ['morning-note'] },
        { id: 'evening', label: 'What did you do after 21:00?', kind: 'time', answer: ['"Took the interim report to the records office in the Hokage Building. They stamp the time. Then home."'], reveals: [] },
        { id: 'kaede', label: 'Did Kaede go near the vault room?', kind: 'clarify', answer: ['"Only to watch the 19:05 check from the doorway. I locked it after and worked at my desk beside the door until I left. She was cataloguing across the room."'] },
        { id: 'procedure', label: 'Who knows how you seal cases?', kind: 'clarify', answer: ['"The archivists. And anyone who has watched me — the couriers stand there every week while I reseal their satchels."'] },
        { id: 'ledger', label: 'Show her the 21:50 ledger line', kind: 'present', present: 'seal-ledger', requires: [{ detail: 'seal-ledger/line-2150' }], answer: ['She reads it twice. "That isn\'t my hand. I never write \'re-audit\'."', 'She takes a pad from her sleeve. "And A-0418 is still here."'], reveals: ['naoe-pad'] },
        { id: 'signature', label: 'Show her the 21:40 signature', kind: 'present', present: 'access-log', requires: [{ detail: 'access-log/sig-2140' }], answer: ['"I sign my full name. Always. Whoever wrote that, it wasn\'t me."'] },
      ],
    },
    {
      person: 'sen', statement: 'sen-statement', setting: 'Guard post, end of shift.',
      topics: [
        { id: 'manner', label: 'Did she seem herself?', kind: 'clarify', answer: ['"She didn\'t call me Sen-kun. She always does. I thought she was tired."'], addsDetail: ['sen-statement/no-greeting'] },
        { id: 'time', label: 'You said half past nine; the log says 21:40', kind: 'time', requires: [{ evidence: 'access-log' }], answer: ['"The log\'s right — I write the time as they sign. Half past nine was a guess."'], addsDetail: ['sen-statement/time'] },
        { id: 'key', label: 'Why give her the duplicate?', kind: 'clarify', answer: ['"She\'s the archivist. Regulation says it goes to her. I thought hers was at home."'] },
        { id: 'hatch', label: 'Did anyone use the rear hatch?', kind: 'location', answer: ['"The 22:30 drop was called off — the courier office sent word at eight. Nothing came through."'], reveals: ['dispatch-schedule'] },
        { id: 'tip', label: 'Show him the anonymous note', kind: 'present', present: 'anonymous-tip', minDifficulty: 'anbu', answer: ['He reads it and goes red. "Regulation seven. The key lives on that hook. Check the register — it went out once, and I wrote it down."'] },
      ],
    },
    {
      person: 'kaede', statement: 'kaede-statement', setting: 'Cryptanalysis office.',
      topics: [
        { id: 'check', label: 'Did you see K-17 at 19:05?', kind: 'time', answer: ['"Yes. Naoe opened it with the door wide. I saw the scroll. Then she locked the room."'], addsDetail: ['kaede-statement/saw-scroll'] },
        { id: 'alibi', label: 'Can anyone confirm where you were?', kind: 'location', answer: ['"The office keeps a door log, countersigned by the duty officer."'], reveals: ['crypt-log'] },
        { id: 'request', label: 'Show her the refused request', kind: 'present', present: 'request-memo', answer: ['"I needed K-17\'s cipher table to read an intercept from the east checkpoint. Refused — quite properly. So I broke it by hand."', '"Here. I finished it last night."'], reveals: ['intercept'] },
      ],
    },
    {
      person: 'haruto', statement: 'haruto-statement', setting: 'Courier Corps, a side room.',
      topics: [
        { id: 'deliveries', label: 'How often do you deliver to the annex?', kind: 'clarify', answer: ['"Twice a week lately. Archivist Tsuruga opens the satchels and reseals them while I wait."'], reveals: ['delivery-receipts'] },
        { id: 'nightlog', label: 'Show him the night log', kind: 'present', present: 'night-log', answer: ['A long pause. "I… stepped out to eat."'], reveals: ['haruto-revised'] },
        { id: 'tag', label: 'Ask about the missing C-2290', kind: 'present', present: 'haruto-pad', answer: ['"I spoiled one. Tore it out and threw it away. Happens."'], addsDetail: ['haruto-pad/claim-spoiled'] },
        { id: 'money', label: 'Ask about the refused advance', kind: 'present', present: 'personnel-note', answer: ['"Everyone\'s short this season." He doesn\'t say more.'] },
      ],
    },
  ],

  comparisons: [
    {
      a: 'access-log', b: 'seal-ledger', outcome: 'match', reveals: ['handwriting'],
      requires: [{ detail: 'access-log/sig-2140' }, { detail: 'seal-ledger/line-2150' }],
      result: 'The 21:40 sign-in and the 21:50 ledger line share one hand — upright and heavy. Naoe\'s own entries in both books slope left and are signed in full.',
    },
    {
      a: 'access-log', b: 'request-memo', outcome: 'mismatch', establishes: 'kaede-hand-differs',
      requires: [{ detail: 'access-log/sig-2140' }],
      result: "Kaede's narrow, rapid cursive — on her memo and at 18:12 and 20:30 — is not the 21:40 hand.",
    },
    {
      a: 'access-log', b: 'morning-note', outcome: 'mismatch', establishes: 'tomoe-hand-differs',
      requires: [{ detail: 'access-log/sig-2140' }],
      result: "Tomoe's small, cramped hand is not the 21:40 hand.",
    },
    {
      a: 'access-log', b: 'delivery-receipts', outcome: 'inconclusive',
      requires: [{ detail: 'access-log/sig-2140' }],
      result: 'Inconclusive. Courier entries are in block capitals by regulation; they cannot be compared with a cursive signature.',
    },
    {
      a: 'access-log', b: 'key-register', outcome: 'related', establishes: 'theft-window', basis: 'key-window',
      result: 'The duplicate went out one minute after "N. Tsuruga" signed in and came back one minute before she signed out. The late visitor took it.',
    },
  ],

  routes: [
    { from: 'dispatch', to: 'annex', minutes: 12, note: 'Brisk walk through the market lanes.', reveals: ['route-dispatch'] },
    { from: 'hokage', to: 'annex', minutes: 9, note: 'Down the main avenue.', reveals: ['route-hokage'] },
    { from: 'crypt', to: 'annex', minutes: 15, note: 'Across the administrative quarter.', reveals: ['route-crypt'] },
    { from: 'dispatch', to: 'hokage', minutes: 8, note: 'Scenario estimate.' },
    { from: 'crypt', to: 'hokage', minutes: 10, note: 'Scenario estimate.' },
  ],

  chronology: [
    { id: 'restricted', label: 'Annex closes for the audit', at: T(18, 0), sources: ['duty-roster'], truth: 'genuine', explain: 'Official roster.' },
    { id: 'haruto-claim', label: 'Haruto: "at the dispatch office until eleven"', at: T(18, 0), until: T(23, 0), sources: ['haruto-statement'], truth: 'false-claim', explain: 'The night log shows him out from 21:20 to 22:25.' },
    { id: 'naoe-in', label: 'Naoe signs in', at: T(18, 10), sources: ['access-log'], truth: 'genuine', explain: 'Her hand.' },
    { id: 'kaede-in', label: 'Kaede signs in', at: T(18, 12), sources: ['access-log'], truth: 'genuine', explain: 'Her hand.' },
    { id: 'audit-k17', label: 'K-17 checked present; resealed A-0417', at: T(19, 5), sources: ['seal-ledger', 'kaede-statement'], truth: 'corroborated', explain: 'Ledger in Naoe\'s hand; Kaede saw the scroll.' },
    { id: 'delivery-off', label: 'Courier office calls off the 22:30 drop', at: T(20, 0), sources: ['dispatch-schedule', 'night-log'], truth: 'genuine', explain: 'Schedule and night log agree.' },
    { id: 'kaede-out', label: 'Kaede signs out', at: T(20, 30), sources: ['access-log'], truth: 'genuine', explain: 'Her hand.' },
    { id: 'kaede-crypt', label: 'Kaede at the cryptanalysis office', at: T(20, 45), until: T(23, 30), sources: ['crypt-log'], truth: 'genuine', explain: 'Countersigned door log.' },
    { id: 'naoe-out', label: 'Naoe signs out; vault room locked', at: T(21, 0), sources: ['access-log', 'naoe-statement'], truth: 'corroborated', explain: 'Her hand in the log; her account.' },
    { id: 'naoe-stamp', label: "Naoe's report received at the Hokage Building", at: T(21, 15), sources: ['records-stamp'], truth: 'genuine', explain: 'Office stamp.' },
    { id: 'haruto-leaves', label: 'Haruto leaves the dispatch office', at: T(21, 20), sources: ['night-log'], truth: 'genuine', explain: 'Countersigned night log.' },
    { id: 'visitor-in', label: 'A visitor signs in as "N. Tsuruga"', at: T(21, 40), sources: ['access-log'], truth: 'genuine', explain: 'Someone did sign in. The record is accurate; the name is not.' },
    { id: 'sen-ident', label: 'Sen: "the archivist came back"', at: T(21, 40), sources: ['sen-statement'], truth: 'false-claim', explain: 'Untrue, but honestly believed: Sen saw Naoe\'s face. A mistake, not a lie.' },
    { id: 'key-out', label: 'Duplicate vault key signed out — "Tsuruga"', at: T(21, 41), sources: ['key-register'], truth: 'genuine', explain: 'The key did go out.' },
    { id: 'ledger-line', label: 'Ledger: "K-17 re-audit; resealed A-0418"', at: T(21, 50), sources: ['seal-ledger'], truth: 'falsified', explain: 'A-0418 is still on Naoe\'s pad, and the case carries C-2290.' },
    { id: 'key-in', label: 'Duplicate key returned', at: T(22, 4), sources: ['key-register'], truth: 'genuine', explain: 'Guard\'s entry.' },
    { id: 'visitor-out', label: '"N. Tsuruga" signs out', at: T(22, 5), sources: ['access-log'], truth: 'genuine', explain: 'The record is accurate; the name is not.' },
    { id: 'haruto-back', label: 'Haruto back at the dispatch office', at: T(22, 25), sources: ['night-log'], truth: 'genuine', explain: 'Countersigned night log.' },
    { id: 'shift', label: 'Door shift change: Sen to Tomoe', at: T(0, 0, true), sources: ['access-log'], truth: 'genuine', explain: 'Both guards agree.' },
    { id: 'patrol', label: 'Tomoe checks the rear hatch: secure', at: T(2, 0, true), sources: ['patrol-sheet'], truth: 'genuine', explain: 'Patrol sheet.', minDifficulty: 'jonin' },
    { id: 'naoe-back', label: 'Naoe opens the vault room with her own key', at: T(6, 25, true), sources: ['access-log', 'morning-note'], truth: 'corroborated', explain: 'Her hand; Tomoe watched.' },
    { id: 'discovery', label: 'K-17 found missing', at: T(6, 30, true), sources: ['incident-report'], truth: 'genuine', explain: 'Incident report.' },
    { id: 'seal-broken', label: 'Seal A-0417 torn off', sources: ['torn-seal'], truth: 'unknown-time', trueAt: T(21, 45), explain: 'Between 21:41 and 22:04.' },
    { id: 'scroll-swapped', label: 'K-17 swapped for a blank', sources: ['incident-report'], truth: 'unknown-time', trueAt: T(21, 46), explain: 'Between 21:41 and 22:04 — the only time anyone could open the vault room.' },
    { id: 'case-resealed', label: 'Case resealed with C-2290', sources: ['vault-case'], truth: 'unknown-time', trueAt: T(21, 47), explain: 'Between 21:41 and 22:04.' },
  ],

  presence: [
    { lane: 'Naoe', place: 'Annex', from: T(18, 10), to: T(21, 0), source: 'access-log' },
    { lane: 'Naoe', place: 'Hokage Building', from: T(21, 15), to: T(21, 15), source: 'records-stamp' },
    { lane: 'Naoe', place: 'Annex', from: T(6, 25, true), to: T(6, 30, true), source: 'access-log' },
    { lane: 'Kaede', place: 'Annex', from: T(18, 12), to: T(20, 30), source: 'access-log' },
    { lane: 'Kaede', place: 'Cryptanalysis office', from: T(20, 45), to: T(23, 30), source: 'crypt-log' },
    { lane: '"N. Tsuruga"', place: 'Annex', from: T(21, 40), to: T(22, 5), source: 'access-log' },
    { lane: 'Duplicate key', place: 'Out of the post', from: T(21, 41), to: T(22, 4), source: 'key-register' },
    { lane: 'Haruto', place: 'Dispatch office (his account)', from: T(18, 0), to: T(23, 0), source: 'haruto-statement', claim: true },
    { lane: 'Haruto', place: 'Dispatch office', from: T(18, 0), to: T(21, 20), source: 'night-log' },
    { lane: 'Haruto', place: 'Unaccounted for', from: T(21, 20), to: T(22, 25), source: 'night-log' },
    { lane: 'Haruto', place: 'Dispatch office', from: T(22, 25), to: T(23, 5), source: 'night-log' },
    { lane: 'Sen', place: 'Guard post', from: T(18, 0), to: T(0, 0, true), source: 'duty-roster' },
    { lane: 'Tomoe', place: 'Guard post', from: T(0, 0, true), to: T(6, 0, true), source: 'duty-roster' },
  ],

  findings: [
    { id: 'courier-seal', statement: 'The case was resealed with a courier-series tag, C-2290 — not an archivist\'s tag.', status: 'confirmed', explain: 'Read directly off the case.' },
    { id: 'ledger-falsified', statement: 'The 21:50 ledger line is false: A-0418 was never applied.', status: 'confirmed', explain: 'A-0418 is still on Naoe\'s pad, and the case carries C-2290.' },
    { id: 'visitor-not-naoe', statement: 'The 21:40 visitor who signed as "N. Tsuruga" was not Naoe.', status: 'strong', support: 2, explain: 'Another hand, and a key the real archivist did not need.' },
    { id: 'impersonation', statement: 'Someone made themselves look like Naoe to pass the door and take the duplicate key.', status: 'strong', derivedFrom: ['visitor-not-naoe'], explain: 'Sen saw Naoe\'s face; the visitor was not Naoe.' },
    { id: 'tag-haruto-range', statement: 'Tag C-2290 belongs to the block issued to Haruto Kuze.', status: 'confirmed', explain: 'Issuance register.' },
    { id: 'tag-haruto-pad', statement: 'C-2290 was torn from Haruto\'s own pad, with no dispatch entry to account for it.', status: 'confirmed', explain: 'His pad stub.' },
    { id: 'haruto-away', statement: 'Haruto was away from the dispatch office from 21:20 to 22:25.', status: 'confirmed', explain: 'Countersigned night log.' },
    { id: 'haruto-lied', statement: 'Haruto\'s first account — at the dispatch office all evening — is false.', status: 'confirmed', explain: 'Night log against his statement.' },
    { id: 'haruto-could-reach', statement: 'His absence covers the late visit, with twelve minutes each way to spare.', status: 'strong', explain: 'Route estimate against the night log.' },
    { id: 'haruto-knew', statement: 'Haruto knew the sealing procedure, the vault room and Naoe\'s face.', status: 'strong', explain: 'Nine deliveries in a month, each resealed in front of him.' },
    { id: 'haruto-responsible', statement: 'Haruto Kuze is the person most likely to have taken K-17.', status: 'strong', derivedFrom: ['tag-haruto-pad', 'haruto-away', 'impersonation'], explain: 'His tag on the case, his absence at the time, and an impersonation only someone with his knowledge could stage. Strong — not confirmed: no one saw his face.' },
    { id: 'theft-window', statement: 'The vault room could only have been opened between 21:41 and 22:04.', status: 'strong', explain: 'Naoe locked it at 21:00 and kept her key; the duplicate was out only then.' },
    { id: 'seal-broken-after', statement: 'Seal A-0417 was broken after the 19:05 check.', status: 'confirmed', explain: 'The torn tag against the ledger.' },
    { id: 'hatch-unused', statement: 'Nothing went through the rear hatch that night.', status: 'strong', explain: 'Undisturbed dust and a cancelled delivery.' },
    { id: 'kaede-elsewhere', statement: 'Kaede was at the cryptanalysis office throughout the late visit.', status: 'confirmed', explain: 'Countersigned door log.' },
    { id: 'kaede-hand-differs', statement: 'Kaede\'s hand is not the 21:40 hand.', status: 'confirmed', explain: 'Comparison.' },
    { id: 'tomoe-hand-differs', statement: 'Tomoe\'s hand is not the 21:40 hand.', status: 'confirmed', explain: 'Comparison.' },
    { id: 'naoe-at-hokage', statement: 'Naoe was at the Hokage Building at 21:15 — which does not account for 21:40.', status: 'confirmed', explain: 'Office stamp; nine minutes away.' },
    { id: 'naoe-opportunity', statement: 'Naoe had opportunity: inside with the scroll from 18:10 to 21:00.', status: 'confirmed', explain: 'Opportunity, not proof.' },
    { id: 'kaede-opportunity', statement: 'Kaede had opportunity: inside from 18:12 to 20:30.', status: 'confirmed', explain: 'Opportunity, not proof.' },
    { id: 'sen-opportunity', statement: 'Sen had access to the duplicate key all evening.', status: 'confirmed', explain: 'Access, not proof.' },
    { id: 'technique-transformation', statement: 'The impersonation fits the Transformation Technique: the face changed, the hand did not.', status: 'plausible', explain: 'Fits; a skilled physical disguise would leave the same traces.' },
    { id: 'swap-premeditated', statement: 'The swap was planned: a blank cut to K-17\'s length was brought in.', status: 'plausible', explain: 'Nobody carries a blank of that length by chance.' },
    { id: 'motive-money', statement: 'Money is a plausible motive: an advance was refused on the 9th.', status: 'plausible', explain: 'A pressure, not a proven motive.' },
    { id: 'outside-buyer', statement: 'Someone outside the village expected the plans.', status: 'plausible', explain: 'The intercept, on Kaede\'s reading.' },
    { id: 'prints-explained', statement: 'The prints by the hatch are from Tomoe\'s 02:00 round.', status: 'strong', minDifficulty: 'jonin', explain: 'Patrol sheet and the 01:30 shower.' },
    { id: 'tip-baseless', statement: 'The anonymous note is insinuation: the duplicate key was used once, by the regulation.', status: 'strong', minDifficulty: 'anbu', explain: 'Regulation 7 and the register.' },
  ],

  deductions: [
    { id: 'd-tag-range', a: 'e:vault-case', b: 'e:tag-issuance', relation: 'identifies', establishes: 'tag-haruto-range', requires: [{ detail: 'vault-case/serial' }], feedback: 'C-2290 sits inside the block issued to Haruto Kuze on the 12th. That tells you whose pad the tag came from — not yet whose hand applied it.' },
    { id: 'd-tag-who', a: 'e:tag-issuance', b: 'p:haruto', relation: 'identifies', establishes: 'tag-haruto-range', requires: [{ detail: 'vault-case/serial' }], feedback: 'The register identifies whose issue C-2290 belongs to: Haruto\'s. On its own it does not show he used it.' },
    { id: 'd-tag-pad', a: 'e:vault-case', b: 'e:haruto-pad', relation: 'identifies', establishes: 'tag-haruto-pad', requires: [{ detail: 'vault-case/serial' }], feedback: 'C-2290 is the one tag torn from Haruto\'s pad with no dispatch entry to explain it.' },
    { id: 'd-tag-pad2', a: 'e:tag-issuance', b: 'e:haruto-pad', relation: 'supports', establishes: 'tag-haruto-pad', requires: [{ detail: 'vault-case/serial' }], feedback: 'Issued to him, and missing from his pad without a dispatch entry. The tag on the case came from Haruto\'s own pad.' },
    { id: 'd-haruto-away', a: 'e:night-log', b: 'p:haruto', relation: 'opportunity', establishes: 'haruto-away', feedback: 'The night log puts Haruto outside the dispatch office from 21:20 to 22:25. That gives him the opportunity — on its own, nothing more.' },
    { id: 'd-route', a: 'e:night-log', b: 'e:route-dispatch', relation: 'chronology', establishes: 'haruto-could-reach', feedback: 'Twelve minutes each way: out at 21:20, at the annex by 21:40; out at 22:05, back by 22:25. It fits with almost no slack.' },
    { id: 'd-knew', a: 'e:delivery-receipts', b: 'p:haruto', relation: 'opportunity', establishes: 'haruto-knew', feedback: 'Nine deliveries in a month, each satchel resealed by Naoe in front of him: he knew the procedure, the room and her face.' },
    { id: 'd-log-hand', a: 'e:access-log', b: 'e:handwriting', relation: 'contradicts', establishes: 'visitor-not-naoe', basis: 'handwriting', feedback: 'The log names Tsuruga at 21:40, but the hand that wrote it is not hers. The name is false.' },
    { id: 'd-hand-naoe', a: 'e:handwriting', b: 'p:naoe', relation: 'contradicts', establishes: 'visitor-not-naoe', basis: 'handwriting', feedback: 'The hand at 21:40 and 21:50 is not Naoe\'s.' },
    { id: 'd-key', a: 'e:key-register', b: 'e:morning-note', relation: 'contradicts', establishes: 'visitor-not-naoe', basis: 'key', feedback: 'The real archivist had her own key on her — she opened the vault room with it at 06:25. She had no need of the duplicate. The "Tsuruga" who took it at 21:41 is unlikely to have been Naoe.' },
    { id: 'd-kaede', a: 'e:crypt-log', b: 'p:kaede', relation: 'location', establishes: 'kaede-elsewhere', feedback: 'The cryptanalysis office door log puts Kaede there from 20:45 to 23:30 — across the whole late visit.' },
    { id: 'd-kaede2', a: 'e:crypt-log', b: 'e:kaede-statement', relation: 'supports', establishes: 'kaede-elsewhere', feedback: 'Her account and the countersigned door log agree.' },
    { id: 'd-hatch', a: 'e:rear-hatch', b: 'e:dispatch-schedule', relation: 'supports', establishes: 'hatch-unused', requires: [{ detail: 'rear-hatch/dust' }], feedback: 'The delivery was called off, and the dust on the bar was never disturbed. Nothing went through the hatch.' },
    { id: 'd-seal', a: 'e:torn-seal', b: 'e:seal-ledger', relation: 'chronology', establishes: 'seal-broken-after', requires: [{ detail: 'torn-seal/number' }], feedback: 'A-0417 went on at 19:05 and was later torn off by hand. The case was opened again after the audit check.' },
    { id: 'd-window', a: 'e:key-register', b: 'e:naoe-statement', relation: 'chronology', establishes: 'theft-window', basis: 'key-window', feedback: 'Naoe locked the vault room at 21:00 and kept her key. The only other way in was the duplicate — out at 21:41, back at 22:04.' },
    { id: 'd-window2', a: 'e:key-register', b: 'e:access-log', relation: 'chronology', establishes: 'theft-window', basis: 'key-window', feedback: 'The duplicate was out from 21:41 to 22:04, inside the late visit. That is the window in which the vault room was opened.' },
    { id: 'd-stamp', a: 'e:records-stamp', b: 'p:naoe', relation: 'location', establishes: 'naoe-at-hokage', feedback: 'Naoe was at the Hokage Building records office at 21:15. Note what it does not show: where she was at 21:40.' },
    { id: 'd-transform', a: 'c:transformation', b: 'e:handwriting', relation: 'method', establishes: 'technique-transformation', basis: 'transform', feedback: 'Someone who looked exactly like Naoe but wrote in another hand: what the Transformation Technique would produce. It fits; it isn\'t proven — a skilled physical disguise would leave the same traces.' },
    { id: 'd-transform2', a: 'c:transformation', b: 'e:sen-statement', relation: 'method', establishes: 'technique-transformation', basis: 'transform', feedback: 'Sen saw Naoe\'s face but not her manner. A disguise of appearance — such as the Transformation Technique — fits. It isn\'t proven.' },
    { id: 'd-decoy', a: 'e:decoy-scroll', b: 'e:vault-case', relation: 'method', establishes: 'swap-premeditated', requires: [{ detail: 'decoy-scroll/stock' }], feedback: 'A blank cut to exactly K-17\'s length, brought in and left in the tube: the swap was planned.' },
    { id: 'd-motive', a: 'e:personnel-note', b: 'p:haruto', relation: 'supports', establishes: 'motive-money', feedback: 'An advance refused on the 9th: a plausible pressure. It is not proof of motive.' },
    { id: 'd-buyer', a: 'e:intercept', b: 'p:haruto', relation: 'supports', establishes: 'outside-buyer', feedback: '"Our friend of the satchel" fits a courier, and someone outside was waiting for "the nest plans". It names no one.' },
    { id: 'd-prints', a: 'e:hatch-prints', b: 'e:patrol-sheet', relation: 'identifies', establishes: 'prints-explained', minDifficulty: 'jonin', feedback: 'Damp prints that reach the bar and turn back, after a 01:30 shower: Tomoe\'s 02:00 round.' },
    { id: 'd-tip', a: 'e:anonymous-tip', b: 'e:key-register', relation: 'contradicts', establishes: 'tip-baseless', minDifficulty: 'anbu', requires: [{ detail: 'key-register/header' }], feedback: 'Regulation keeps the duplicate at the post; it went out once and was logged. The note insinuates; the register answers it.' },
    { id: 'd-opp-naoe', a: 'e:access-log', b: 'p:naoe', relation: 'opportunity', establishes: 'naoe-opportunity', feedback: 'Naoe was inside with the scroll from 18:10 to 21:00: opportunity. Opportunity is not proof of responsibility.' },
    { id: 'd-opp-kaede', a: 'e:access-log', b: 'p:kaede', relation: 'opportunity', establishes: 'kaede-opportunity', feedback: 'Kaede was inside from 18:12 to 20:30: opportunity. Opportunity is not proof of responsibility.' },
    { id: 'd-opp-sen', a: 'e:key-register', b: 'p:sen', relation: 'opportunity', establishes: 'sen-opportunity', feedback: 'Sen held the duplicate key all evening. That is access, not evidence he used it.' },
  ],

  misreads: [
    { a: 'e:access-log', b: 'p:naoe', relation: 'identifies', feedback: 'The log records the name the visitor wrote — not who wrote it. It shows who was claimed, not who came.' },
    { a: 'e:sen-statement', b: 'p:naoe', relation: 'identifies', feedback: 'Sen recognised a face by lantern light. That identifies who the visitor looked like.' },
    { a: 'e:key-register', b: 'p:naoe', relation: 'identifies', feedback: 'The register records the name given at the post. It does not identify the person who gave it.' },
    { a: 'e:seal-ledger', b: 'p:naoe', relation: 'identifies', feedback: 'Initials in a ledger are only as good as the hand that wrote them. Check the hand.' },
    { a: 'e:access-log', b: 'p:kaede', relation: 'identifies', feedback: 'Being signed in during the audit gives Kaede opportunity. It does not show she took anything.' },
    { a: 'e:request-memo', b: 'p:kaede', relation: 'identifies', feedback: 'A refused request shows she wanted what was in K-17 — an interest, not an act.' },
    { a: 'e:request-memo', b: 'p:kaede', relation: 'method', feedback: 'The memo says why she wanted K-17, not how anything was done.' },
    { a: 'e:intercept', b: 'p:haruto', relation: 'identifies', feedback: '"A friend of the satchel" fits a courier, but it names no one.' },
    { a: 'e:night-log', b: 'p:haruto', relation: 'identifies', feedback: 'The log shows where Haruto was not. Being out is not the same as being at the annex.' },
    { a: 'e:records-stamp', b: 'p:naoe', relation: 'opportunity', feedback: 'The stamp is about where she was at 21:15. Whether that rules her out depends on distance and time.' },
    { a: 'e:hatch-prints', b: 'e:rear-hatch', relation: 'supports', feedback: 'Prints near a hatch do not show it was opened — the dust on the bar says it was not.' },
    { a: 'e:anonymous-tip', b: 'p:sen', relation: 'identifies', feedback: 'An unsigned insinuation is not evidence.' },
    { a: 'e:key-register', b: 'p:sen', relation: 'identifies', feedback: 'Sen kept the register; that makes him its author, not the key\'s user.' },
  ],

  contradictions: [
    {
      id: 'x-visitor', a: 'sen-statement', b: 'handwriting', kind: 'contradiction', key: true, establishes: 'visitor-not-naoe', basis: 'handwriting',
      explain: 'Sen identified the 21:40 visitor as Naoe by sight. The visitor did not write like Naoe. Both cannot be right about who it was — and a hand is harder to borrow than a face.',
      updates: [{ evidence: 'sen-statement', to: 'partial', note: 'Accurate about what he saw; his identification is contradicted by the handwriting.' }],
    },
    {
      id: 'x-ledger-pad', a: 'seal-ledger', b: 'naoe-pad', kind: 'contradiction', key: true, establishes: 'ledger-falsified',
      explain: 'The ledger says A-0418 was applied at 21:50. A-0418 is still attached to Naoe\'s pad. That line is false.',
      updates: [{ evidence: 'seal-ledger', to: 'partial', note: 'Genuine book — but its 21:50 line is falsified.' }],
      requires: [{ detail: 'naoe-pad/remaining' }],
    },
    {
      id: 'x-ledger-case', a: 'seal-ledger', b: 'vault-case', kind: 'contradiction', establishes: 'ledger-falsified',
      explain: 'The ledger says K-17 was resealed with A-0418. The case carries C-2290. That line is false.',
      updates: [{ evidence: 'seal-ledger', to: 'partial', note: 'Genuine book — but its 21:50 line is falsified.' }],
      requires: [{ detail: 'vault-case/serial' }],
    },
    {
      id: 'x-haruto', a: 'haruto-statement', b: 'night-log', kind: 'contradiction', key: true, establishes: 'haruto-lied', events: ['haruto-claim', 'haruto-leaves'],
      explain: 'Haruto says he never left the dispatch office before eleven. The office\'s own countersigned log has him out from 21:20 to 22:25.',
      updates: [{ evidence: 'haruto-statement', to: 'contradicted', note: 'Contradicted by the dispatch office night log.' }],
    },
    {
      id: 'n-sen-time', a: 'sen-statement', b: 'access-log', kind: 'discrepancy',
      explain: 'A discrepancy, not a contradiction. Sen\'s "half past nine" was an estimate; the log, written as she signed, says 21:40. Ten minutes of memory is not a lie.',
    },
    {
      id: 'n-stamp', a: 'records-stamp', b: 'access-log', kind: 'compatible',
      explain: 'Not a contradiction. The stamp puts Naoe at the Hokage Building at 21:15; the annex is minutes away. She could have been back by 21:40, so this does not clear her — something else must.',
    },
    {
      id: 'n-request', a: 'request-memo', b: 'kaede-statement', kind: 'compatible',
      explain: 'Not a contradiction. Wanting K-17 and leaving at 20:30 can both be true.',
    },
  ],

  axes: {
    culprit: [
      { id: 'naoe', label: 'Naoe Tsuruga' },
      { id: 'kaede', label: 'Kaede Kanzaki' },
      { id: 'sen', label: 'Sen Imari' },
      { id: 'tomoe', label: 'Tomoe Ogura' },
      { id: 'haruto', label: 'Haruto Kuze' },
      { id: 'outsider', label: 'Someone not on the roster' },
    ],
    method: [
      { id: 'own-access', label: 'The archivist used her own access', detail: 'Naoe came back and took it herself.' },
      { id: 'impersonation', label: 'Someone posed as the archivist', detail: 'Got past the door as Naoe and used the duplicate key.' },
      { id: 'during-audit', label: 'Taken during the audit', detail: 'Removed by someone inside between 19:05 and 21:00.' },
      { id: 'rear-hatch', label: 'Out through the rear hatch', detail: 'Passed out through the delivery hatch.' },
      { id: 'guard-key', label: 'A guard used the duplicate', detail: 'A door guard opened the vault room himself or herself.' },
    ],
    window: [
      { id: 'audit', label: 'During the audit', detail: '19:05–21:00' },
      { id: 'late-visit', label: 'During the late visit', detail: '21:40–22:05' },
      { id: 'night', label: 'Overnight', detail: '22:05–06:25' },
    ],
  },

  bearings: [
    { evidence: 'access-log', when: { culprit: 'naoe', window: 'late-visit' }, effect: 'supports', voidedBy: 'visitor-not-naoe', note: 'The log names "N. Tsuruga" at 21:40.' },
    { evidence: 'access-log', when: { method: 'own-access' }, effect: 'supports', voidedBy: 'visitor-not-naoe', note: 'On its face, the archivist came back.' },
    { evidence: 'access-log', when: { window: 'late-visit' }, effect: 'supports', note: 'Someone was inside from 21:40 to 22:05.' },
    { evidence: 'access-log', when: { culprit: 'naoe', window: 'audit' }, effect: 'supports', note: 'Naoe was inside with the scroll during the audit.' },
    { evidence: 'access-log', when: { culprit: 'kaede', window: 'audit' }, effect: 'supports', note: 'Kaede was inside during part of the audit.' },
    { evidence: 'key-register', when: { window: 'late-visit' }, effect: 'supports', note: 'The duplicate was out from 21:41 to 22:04.' },
    { evidence: 'key-register', when: { window: 'night' }, effect: 'contradicts', note: 'The duplicate never left its hook after 22:04, and Naoe kept her key.' },
    { evidence: 'morning-note', when: { method: 'impersonation' }, effect: 'supports', note: 'Naoe had her own key: the duplicate was taken by someone else.' },
    { evidence: 'morning-note', when: { window: 'night' }, effect: 'contradicts', note: 'The duplicate hung on its hook all night.' },
    { evidence: 'handwriting', when: { culprit: 'naoe', window: 'late-visit' }, effect: 'contradicts', note: 'The 21:40 visitor did not write in Naoe\'s hand.' },
    { evidence: 'handwriting', when: { method: 'own-access' }, effect: 'contradicts', note: 'The visitor did not write like the archivist.' },
    { evidence: 'handwriting', when: { method: 'impersonation' }, effect: 'supports', note: 'Someone signed as Naoe in another hand.' },
    { evidence: 'naoe-pad', when: { method: 'own-access' }, effect: 'contradicts', note: 'A-0418 is still on Naoe\'s pad; the 21:50 line was not hers.' },
    { evidence: 'naoe-pad', when: { method: 'impersonation' }, effect: 'supports', note: 'The 21:50 ledger line was written by someone without Naoe\'s pad.' },
    { evidence: 'seal-ledger', when: { culprit: 'naoe' }, effect: 'supports', voidedBy: 'ledger-falsified', note: 'The ledger shows "N.T." resealing K-17 at 21:50.' },
    { evidence: 'seal-ledger', when: { window: 'late-visit' }, effect: 'supports', note: 'Someone wrote in the ledger at 21:50.' },
    { evidence: 'sen-statement', when: { culprit: 'naoe' }, effect: 'supports', voidedBy: 'visitor-not-naoe', note: 'Sen says the archivist came back.' },
    { evidence: 'sen-statement', when: { window: 'late-visit' }, effect: 'supports', note: 'Sen handed over the key during the late visit.' },
    { evidence: 'vault-case', when: { method: 'own-access' }, effect: 'contradicts', needsDetail: 'vault-case/serial', note: 'An archivist reseals with A-series tags; this case carries a courier\'s tag.' },
    { evidence: 'vault-case', when: { method: 'during-audit' }, effect: 'contradicts', needsDetail: 'vault-case/serial', note: 'Nobody inside during the audit held courier tags.' },
    { evidence: 'tag-issuance', when: { culprit: 'haruto' }, effect: 'supports', needsDetail: 'vault-case/serial', note: 'C-2290 was issued to Haruto.' },
    { evidence: 'haruto-pad', when: { culprit: 'haruto' }, effect: 'supports', needsDetail: 'vault-case/serial', note: 'C-2290 is missing from Haruto\'s pad, unaccounted for.' },
    { evidence: 'night-log', when: { culprit: 'haruto', window: 'late-visit' }, effect: 'supports', note: 'Haruto was out from 21:20 to 22:25.' },
    { evidence: 'night-log', when: { culprit: 'haruto', window: 'audit' }, effect: 'contradicts', note: 'Haruto was at the dispatch office until 21:20.' },
    { evidence: 'haruto-statement', when: { culprit: 'haruto' }, effect: 'contradicts', voidedBy: 'haruto-lied', note: 'Haruto says he was at the dispatch office all evening.' },
    { evidence: 'route-dispatch', when: { culprit: 'haruto', window: 'late-visit' }, effect: 'supports', note: 'Twelve minutes each way fits his absence.' },
    { evidence: 'delivery-receipts', when: { culprit: 'haruto', method: 'impersonation' }, effect: 'supports', note: 'He had watched Naoe seal satchels, week after week.' },
    { evidence: 'personnel-note', when: { culprit: 'haruto' }, effect: 'supports', note: 'Financial pressure — a possible motive.' },
    { evidence: 'intercept', when: { culprit: 'haruto' }, effect: 'supports', note: '"Our friend of the satchel" fits a courier.' },
    { evidence: 'crypt-log', when: { culprit: 'kaede', window: 'late-visit' }, effect: 'contradicts', note: 'Kaede was at the cryptanalysis office from 20:45 to 23:30.' },
    { evidence: 'request-memo', when: { culprit: 'kaede' }, effect: 'supports', note: 'She wanted K-17\'s cipher table.' },
    { evidence: 'rear-hatch', when: { method: 'rear-hatch' }, effect: 'contradicts', needsDetail: 'rear-hatch/dust', note: 'The dust on the bar was undisturbed.' },
    { evidence: 'dispatch-schedule', when: { method: 'rear-hatch' }, effect: 'contradicts', note: 'The only delivery was called off at 20:00.' },
    { evidence: 'hatch-prints', when: { method: 'rear-hatch' }, effect: 'supports', voidedBy: 'prints-explained', note: 'Someone stood at the hatch.' },
    { evidence: 'patrol-sheet', when: { method: 'rear-hatch', window: 'night' }, effect: 'contradicts', note: 'The bar was secure at 02:00.' },
    { evidence: 'anonymous-tip', when: { culprit: 'sen' }, effect: 'supports', voidedBy: 'tip-baseless', note: 'An unsigned note accuses Sen.' },
    { evidence: 'kaede-statement', when: { window: 'audit' }, effect: 'contradicts', needsDetail: 'kaede-statement/saw-scroll', note: 'After 19:05 the vault room stayed locked with Naoe at its door.' },
  ],

  canon: [
    {
      id: 'transformation', title: 'Transformation Technique', kanji: '変化', gate: G1,
      canon: [
        'A basic technique practised at the Ninja Academy: the user takes on the appearance of another person or thing.',
      ],
      inference: [
        'A technique that changes how someone looks does not, by itself, give them another person\'s handwriting, keys or habits. An impersonator would still sign in their own hand and need their own way through any lock.',
      ],
      cite: 'Naruto, chapter 1 — the Academy class is tested on the Transformation Technique.',
      refs: [],
    },
    {
      id: 'konoha', title: 'Konohagakure', kanji: '木ノ葉', gate: G1,
      canon: ['The Village Hidden in the Leaves, the hidden village of the Land of Fire, led by the Hokage.'],
      inference: [],
      cite: 'Naruto, chapter 1.',
      refs: [{ kind: 'village', id: 'konoha' }, { kind: 'character', id: 'hiruzen-sarutobi' }],
    },
  ],

  related: [
    { kind: 'village', id: 'konoha' },
    { kind: 'organization', id: 'intelligence-division' },
    { kind: 'organization', id: 'konoha-cryptanalysis-team' },
    { kind: 'character', id: 'ibiki-morino' },
    { kind: 'character', id: 'inoichi-yamanaka' },
  ],

  hints: [
    { id: 'h-seal', until: 'courier-seal', requires: [{ evidence: 'vault-case' }], text: 'The incident report says the seal was unbroken. Nobody says which seal. Turn the case over.' },
    { id: 'h-hand', until: 'visitor-not-naoe', requires: [{ evidence: 'access-log' }], text: 'Every entry in the archivist\'s name should be in the archivist\'s hand. Inspect the signatures, then compare documents at the analysis desk.' },
    { id: 'h-tag', until: 'tag-haruto-range', requires: [{ finding: 'courier-seal' }], text: 'A serial number means little until you know who it was issued to. The archives keep issuance registers.' },
    { id: 'h-ledger', until: 'ledger-falsified', requires: [{ evidence: 'seal-ledger' }], text: 'If a ledger says a tag was used, it should be gone from the pad it came from — and it should be on the case.' },
    { id: 'h-courier', until: 'haruto-lied', requires: [{ evidence: 'haruto-statement' }], text: 'Couriers\' comings and goings are logged by their own office. Check his account against it.' },
    { id: 'h-window', until: 'theft-window', requires: [{ evidence: 'key-register' }], text: 'After 21:00, who could open the vault room — and with which key?' },
    { id: 'h-hatch', until: 'hatch-unused', requires: [{ evidence: 'rear-hatch' }], text: 'An obvious back way in. Was it used? Look at the bar, and at whether the delivery ever came.' },
    { id: 'h-kaede', until: 'kaede-elsewhere', requires: [{ evidence: 'request-memo' }], text: 'Kaede wanted K-17. Wanting is not taking — where was she at 21:40?' },
  ],

  stages: [
    { id: 'assignment', title: 'Assignment', kanji: '令', description: 'Read the classified briefing.', signal: 'briefing' },
    { id: 'examination', title: 'Initial examination', kanji: '検', description: 'Examine the scene.', done: [{ object: 'vault-case' }, { object: 'guard-post' }] },
    { id: 'intelligence', title: 'Intelligence gathering', kanji: '報', description: 'Request records and consult the archives.', signal: 'request' },
    { id: 'cross', title: 'Cross-examination', kanji: '問', description: 'Compare accounts and find what does not fit.', signal: 'contradiction' },
    { id: 'reconstruction', title: 'Reconstruction', kanji: '時', description: 'Place the theft on the chronology.', signal: 'window' },
    { id: 'hypotheses', title: 'Hypothesis testing', kanji: '説', description: 'Test competing explanations.', signal: 'hypothesis' },
    { id: 'report', title: 'Final report', kanji: '結', description: 'Submit your conclusion.', signal: 'report' },
  ],

  solution: {
    culprit: 'haruto',
    method: 'impersonation',
    window: 'late-visit',
    technique: 'transformation',
    motive: 'money',
    confidence: { culprit: 'strong', method: 'strong', technique: 'plausible', motive: 'plausible' },
    keyEvidence: {
      culprit: ['vault-case', 'tag-issuance', 'haruto-pad', 'night-log', 'haruto-statement'],
      method: ['handwriting', 'key-register', 'morning-note', 'naoe-pad', 'sen-statement'],
      window: ['key-register', 'access-log', 'seal-ledger'],
    },
    acceptable: {
      culprit: ['route-dispatch', 'delivery-receipts', 'personnel-note', 'intercept', 'haruto-revised'],
      method: ['access-log', 'seal-ledger', 'vault-case', 'rear-hatch', 'dispatch-schedule', 'annex-layout', 'decoy-scroll', 'delivery-receipts'],
      window: ['sen-statement', 'naoe-statement', 'torn-seal', 'morning-note', 'incident-report', 'kaede-statement'],
    },
    roles: {
      haruto: ['responsible'],
      naoe: ['impersonated', 'opportunity'],
      kaede: ['opportunity'],
      sen: ['witness', 'opportunity'],
      tomoe: ['witness', 'cleared', 'opportunity'],
    },
    theft: { event: 'scroll-swapped', tight: ['key-out', 'key-in'], loose: ['audit-k17', 'discovery'] },
    compatible: {
      'own-access': ['audit', 'late-visit'],
      impersonation: ['late-visit'],
      'during-audit': ['audit'],
      'rear-hatch': ['late-visit', 'night'],
      'guard-key': ['late-visit', 'night'],
    },
    uncertainties: [
      { id: 'u-buyer', text: 'Who, if anyone, Haruto was taking K-17 to', genuine: true, explain: 'The intercept points to someone outside but names no one.' },
      { id: 'u-where', text: 'Where K-17 is now', genuine: true, explain: 'Nothing in the evidence locates it.' },
      { id: 'u-technique', text: 'Whether the disguise was the Transformation Technique or a physical one', genuine: true, explain: 'Both would leave the same traces.' },
      { id: 'u-motive', text: 'Why Haruto did it', genuine: true, explain: 'Money is plausible; nothing proves it.' },
      { id: 'u-visitor', text: 'Whether the 21:40 visitor was really Naoe', genuine: false, explain: 'the handwriting and the key settle it — the visitor was not Naoe.' },
      { id: 'u-hatch', text: 'Whether K-17 left through the rear hatch', genuine: false, explain: 'the hatch was barred with its dust undisturbed, and the delivery was called off.' },
      { id: 'u-kaede', text: 'Whether Kaede was at the annex during the late visit', genuine: false, explain: 'the cryptanalysis office log places her elsewhere.' },
      { id: 'u-tag', text: 'Whose pad tag C-2290 came from', genuine: false, explain: 'the issuance register and Haruto\'s pad stub settle it.' },
    ],
    techniques: [
      { id: 'transformation', label: 'The Transformation Technique' },
      { id: 'physical', label: 'A physical disguise' },
      { id: 'undetermined', label: 'Undetermined — one of the two' },
    ],
    motives: [
      { id: 'money', label: 'Financial pressure' },
      { id: 'coerced', label: 'Coercion by an outside party' },
      { id: 'grievance', label: 'A grievance against the division' },
      { id: 'undetermined', label: 'Undetermined' },
    ],
  },

  resolution: {
    headline: 'A courier wore the archivist\'s face for twenty-five minutes.',
    steps: [
      { time: 'Past month', text: 'Haruto Kuze delivers to the annex nine times. Each time he watches Naoe open and reseal his satchels — the procedure, the room, her face.', evidence: ['delivery-receipts'] },
      { time: '20:00', text: 'The courier office calls off his 22:30 drop: the annex is closed, with two auditors and a door guard.', evidence: ['dispatch-schedule', 'night-log'] },
      { time: '21:00', text: 'Naoe locks the vault room, signs out and takes her report to the Hokage Building. Her key goes with her.', evidence: ['access-log', 'records-stamp', 'morning-note'] },
      { time: '21:20', text: 'Haruto leaves the dispatch office. Twelve minutes later he can be at the annex.', evidence: ['night-log', 'route-dispatch'] },
      { time: '21:40', text: 'Disguised as Naoe — most plausibly with the Transformation Technique — he signs in as "N. Tsuruga" in his own hand. Sen sees the archivist\'s face and does not question her.', evidence: ['access-log', 'handwriting', 'sen-statement'] },
      { time: '21:41', text: 'He asks for the duplicate key. The real archivist never needed it.', evidence: ['key-register', 'morning-note'] },
      { time: '≈21:45', text: 'He tears off A-0417, swaps K-17 for a blank cut to length, and reseals the case with C-2290 from his own courier pad.', evidence: ['torn-seal', 'decoy-scroll', 'vault-case', 'tag-issuance', 'haruto-pad'] },
      { time: '21:50', text: 'He writes a false ledger line — "re-audit; resealed A-0418" — so a second opening will look routine. A-0418 never left Naoe\'s pad.', evidence: ['seal-ledger', 'naoe-pad'] },
      { time: '22:04–22:25', text: 'Key back, signed out, and at the dispatch office by 22:25. Next morning he says he never left.', evidence: ['key-register', 'night-log', 'haruto-statement'] },
      { time: '06:30', text: 'Naoe opens the case for the morning count. The seal is unbroken — but it is the wrong seal.', evidence: ['incident-report'] },
    ],
    why: [
      'A refused advance on the 9th makes money a plausible motive — plausible, not proven.',
      'An intercept from the 12th expects "the nest plans" from "our friend of the satchel" on the third night. Someone outside was waiting.',
    ],
    unknown: [
      'Who the buyer is, and whether the handover at "the stone lanterns" has happened.',
      'Where K-17 is now.',
      'Whether the disguise was the Transformation Technique or a physical one.',
    ],
    recommendation: [
      'Treat Operation Kawasemi\'s relay schedule and safehouse routes as compromised.',
      'Hold Haruto Kuze for questioning about the stone lanterns.',
      'Require the duty archivist\'s own key, not the duplicate, for any vault-room opening after hours — and a second signature for the duplicate.',
    ],
  },
});
