/**
 * Chronicle perspectives: one canonical event, seen by one character.
 *
 * The event itself (overview, context, stages, consequences) lives once in
 * the Living Timeline archive. A perspective adds only what is specific to
 * this character — their role, what they knew before, what they did and saw,
 * what they believed and did not know, and what they learned later.
 *
 * Rules (docs/CHRONICLE.md):
 * - Every claim is gated through the historical kit, so a claim citing a
 *   later chapter stays hidden until the reader has reached that chapter.
 *   "What the audience knew" therefore follows the reader's own progress.
 * - `basis` separates what the page shows (canon) from what is read from it
 *   (inference) and editorial reading (interpretation).
 * - No invented thoughts or dialogue. Original wording only.
 * - Chapters newly cited here are written `review(n)`: they come from the
 *   chapter index and editorial reading, not yet from a matched footnote, so
 *   they are marked "needs review" until an editor checks them.
 */
import { at, H, review } from '../../../database/historical/kit.ts';
import type { ClaimBasis, Gated } from '../../../database/types.ts';

/** How the character came to hold this piece of knowledge, or that they did not. */
export type Knowing = 'witnessed' | 'did' | 'told' | 'believed' | 'knew' | 'did-not-know' | 'learned-later';

export interface Claim {
  text: string;
  basis: ClaimBasis;
  knowing: Knowing;
}

export type ContentStatus = 'missing' | 'researching' | 'draft' | 'needs-verification' | 'verified' | 'published';

export interface Perspective {
  event: string;
  character: string;
  status: ContentStatus;
  /** One line: their part in the event. */
  role: Gated<string>;
  before: Gated<Claim>[];
  during: Gated<Claim>[];
  after: Gated<Claim>[];
  /** Where it took them next. */
  consequences: Gated<{ text: string; basis: ClaimBasis; event?: string }>[];
}

const massacre = at(H.massacre);
const c = (text: string, knowing: Knowing, basis: ClaimBasis = 'canon'): Claim => ({ text, knowing, basis });

export const perspectives: Perspective[] = [
  {
    event: 'uchiha-downfall', character: 'itachi', status: 'needs-verification',
    role: massacre.p('The one who carried out the killing — and, as later revealed, on orders from within the village.', [review(400), review(401)]),
    before: [
      massacre.g(c('He served the village in the Anbu while the clan expected him to report on the village for them: a spy for both sides.', 'knew'), [review(400)]),
      massacre.g(c('He knew the clan was preparing to seize power in Konoha.', 'knew'), [review(400)]),
      massacre.g(c('His friend Shisui had tried to stop the coup and died; Shisui left Itachi his remaining eye.', 'witnessed'), [review(550), review(590)]),
      massacre.g(c('He was ordered to wipe out the clan, and accepted on the condition that Sasuke be spared.', 'did'), [review(400), review(590)]),
    ],
    during: [
      massacre.g(c('He killed the clan in a single night, his parents included, and left Sasuke alive.', 'did'), [review(224), review(225)]),
      massacre.g(c('A masked man who called himself Madara helped him.', 'did'), [review(401)]),
      massacre.g(c('He told Sasuke he had done it to test his own capacity, and that Sasuke should hate him and grow strong enough to kill him.', 'did'), [146, 147]),
      massacre.g(c('He believed that if the coup went ahead, Konoha would be plunged into civil war and other nations would take advantage of it — and that this justified the order.', 'believed'), [review(400)]),
    ],
    after: [
      massacre.g(c('He left Konoha a wanted criminal and joined Akatsuki, keeping watch on it from inside.', 'did'), [review(401)]),
      massacre.g(c('Before leaving, he warned Danzō and the village\'s elders against harming Sasuke.', 'did'), [review(401)]),
      massacre.g(c('He did not know that the masked man\'s true identity was Obito Uchiha; to Itachi he was Madara.', 'did-not-know', 'inference'), [review(401), review(599)]),
      massacre.g(c('Revived during the Fourth War, he told Sasuke his own account of that night and the reasons for his choices.', 'did'), [review(590)]),
    ],
    consequences: [
      massacre.g({ text: 'Lived as the clan\'s murderer in the eyes of the world, including his brother\'s, until his death.', basis: 'canon', event: 'brothers-battle' }, [review(393), review(401)]),
    ],
  },
  {
    event: 'uchiha-downfall', character: 'sasuke', status: 'needs-verification',
    role: massacre.p('The younger brother — the only Uchiha left alive in the village, and the witness Itachi chose to leave.', [146]),
    before: [
      massacre.g(c('He was a young child who admired his older brother and wanted his father\'s recognition.', 'knew'), [review(221), review(223)]),
      massacre.g(c('He knew nothing of the planned coup or the orders behind the massacre.', 'did-not-know', 'inference'), [review(400)]),
    ],
    during: [
      massacre.g(c('He came home to find his clan dead and his brother standing over his parents.', 'witnessed'), [review(224)]),
      massacre.g(c('Itachi trapped him in a genjutsu that showed him the killings, then told him to hate him and live.', 'witnessed'), [review(145), 146, 147]),
      massacre.g(c('He believed Itachi\'s explanation that it was a test of his own strength.', 'believed'), [146, 147]),
    ],
    after: [
      massacre.g(c('He made killing his brother the purpose of his life.', 'did'), [146, 181]),
      massacre.g(c('After Itachi\'s death, the masked man told him the massacre had been ordered by the village and that Itachi had protected him.', 'learned-later'), [review(399), review(400), review(401)]),
      massacre.g(c('Later still, Itachi himself gave Sasuke his own account.', 'learned-later'), [review(590)]),
    ],
    consequences: [
      massacre.g({ text: 'Left Konoha to gain the power to kill Itachi.', basis: 'canon', event: 'sasuke-departure' }, [181]),
      massacre.g({ text: 'Fought Itachi — and only afterwards learned what that night had really been.', basis: 'canon', event: 'brothers-battle' }, [review(401)]),
    ],
  },
  {
    event: 'uchiha-downfall', character: 'obito-uchiha', status: 'needs-verification',
    role: massacre.p('The masked man who helped Itachi kill the clan, at the time hiding behind the name Madara.', [review(401), review(599)]),
    before: [
      massacre.g(c('He presented himself as Madara Uchiha and bore a grudge against both the clan and Konoha.', 'did'), [review(401)]),
    ],
    during: [
      massacre.g(c('He took part in the killing alongside Itachi, after agreeing to leave the rest of the village alone.', 'did'), [review(401)]),
    ],
    after: [
      massacre.g(c('Years later, he told Sasuke the hidden story of the massacre while still posing as Madara.', 'did'), [review(399), review(400), review(401)]),
    ],
    consequences: [],
  },
  {
    event: 'uchiha-downfall', character: 'hiruzen-sarutobi', status: 'needs-verification',
    role: massacre.p('The Third Hokage, who wanted a peaceful settlement with the clan.', [590]),
    before: [
      massacre.g(c('He sought to settle the conflict with the clan through talks.', 'knew'), [review(400), 590]),
    ],
    during: [
      massacre.g(c('The order to Itachi did not come from him: Danzō gave it.', 'did-not-know'), [590]),
    ],
    after: [
      massacre.g(c('Itachi asked him to keep Sasuke safe after he left the village.', 'told'), [review(401)]),
    ],
    consequences: [],
  },
];

/** Perspectives by event, then by character. */
const index = new Map<string, Map<string, Perspective>>();
for (const p of perspectives) {
  if (!index.has(p.event)) index.set(p.event, new Map());
  index.get(p.event)!.set(p.character, p);
}
export const perspectiveFor = (event: string, character: string): Perspective | undefined => index.get(event)?.get(character);
export const perspectivesOf = (event: string): Perspective[] => [...(index.get(event)?.values() ?? [])];
