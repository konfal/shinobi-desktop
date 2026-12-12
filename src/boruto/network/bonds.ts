import { BORUTO_CATALOGUE, borutoEntry } from '../content/catalogue.ts';
import { connections, type Connection } from '../content/repository.ts';
import type { BorutoEntry, BorutoKind } from '../content/schema.ts';
import type { BorutoProgress } from '../content/spoilers.ts';

/**
 * Relationships of the Boruto catalogue as directed bonds, for the Character
 * Network. Nothing here is a separate list of graph edges: every bond is read
 * from an entry's own `links` (through `connections`, so spoiler gates and
 * locked entries apply exactly as on profiles), and its direction comes from
 * which side declared it and what the link type means.
 *
 * Catalogue convention — a link on A `{ to: B, type, note }` describes B
 * from A's side:
 *   family  · note says who B is to A ("Father", "Son", "Wife", "Older brother")
 *   mentor  · B is A's mentor          student · B is A's student
 *   member / leader / founder · between a person and a group, the person is
 *             the member / leader / founder; between two people, B leads A
 *   rival, ally, opponent, teammate, related · symmetric
 * Link types that do not join people and groups (user, bearer, origin,
 * located-in, participant) are not part of the network.
 */

export const NETWORK_KINDS: readonly BorutoKind[] = ['character', 'clan', 'organization', 'team'];
const isGroup = (e: BorutoEntry) => e.kind !== 'character';

export type BondKind =
  | 'parent' | 'spouse' | 'sibling' | 'family'
  | 'mentor' | 'teammate' | 'ally' | 'rival' | 'opponent'
  | 'member' | 'leader' | 'founder' | 'related';

export type BondCategory = 'family' | 'alliance' | 'mentorship' | 'rivalry' | 'hostility' | 'affiliation' | 'leadership' | 'other';

export interface Bond {
  /** Source and target. For symmetric bonds the order carries no meaning. */
  from: string;
  to: string;
  kind: BondKind;
  directed: boolean;
  /** The link's own note, from the side that declared it. */
  note: string;
  /** Entry that declared the link (the evidence for the bond). */
  declaredBy: string;
}

export const BOND_CATEGORY: Record<BondKind, BondCategory> = {
  parent: 'family', spouse: 'family', sibling: 'family', family: 'family',
  ally: 'alliance', teammate: 'alliance',
  mentor: 'mentorship',
  rival: 'rivalry',
  opponent: 'hostility',
  member: 'affiliation',
  leader: 'leadership', founder: 'leadership',
  related: 'other',
};

/** Closest bonds first: the order nodes are placed in, so related people sit together. */
export const CATEGORY_ORDER: readonly BondCategory[] = ['family', 'mentorship', 'alliance', 'rivalry', 'hostility', 'leadership', 'affiliation', 'other'];

/** How a bond reads from its source ("Naruto · Parent of → Boruto"); symmetric bonds read as a pair. */
export const BOND_LABEL: Record<BondKind, { directed: string; pair: string }> = {
  parent: { directed: 'Parent of', pair: 'Parent and child' },
  spouse: { directed: 'Spouse of', pair: 'Spouses' },
  sibling: { directed: 'Sibling of', pair: 'Siblings' },
  family: { directed: 'Family of', pair: 'Family' },
  mentor: { directed: 'Mentor of', pair: 'Mentor and student' },
  teammate: { directed: 'Teammate of', pair: 'Teammates' },
  ally: { directed: 'Ally of', pair: 'Allies' },
  rival: { directed: 'Rival of', pair: 'Rivals' },
  opponent: { directed: 'Opposes', pair: 'Opponents' },
  member: { directed: 'Member of', pair: 'Member' },
  leader: { directed: 'Leads', pair: 'Leader' },
  founder: { directed: 'Founded', pair: 'Founder' },
  related: { directed: 'Related to', pair: 'Related' },
};

/** What a family note says B is to A. Anything not clearly a parent, child, spouse or sibling stays plain "family". */
export function familyRole(note: string): 'parent' | 'child' | 'spouse' | 'sibling' | 'family' {
  const n = note.toLowerCase();
  if (/\bgrand|\bgodfather|\bgodmother|\bin-law|\bstep|\badopt/.test(n)) return 'family';
  if (/\b(father|mother|parent)\b/.test(n)) return 'parent';
  if (/\b(son|daughter|child)\b/.test(n)) return 'child';
  if (/\b(husband|wife|spouse)\b/.test(n)) return 'spouse';
  if (/\b(brother|sister|sibling|twin)\b/.test(n)) return 'sibling';
  return 'family';
}

/** The bond a single link declares, or undefined when the link is not a person/group relationship. */
export function bondOf(declarer: BorutoEntry, other: BorutoEntry, type: string, note: string): Bond | undefined {
  if (!NETWORK_KINDS.includes(declarer.kind) || !NETWORK_KINDS.includes(other.kind)) return undefined;
  const A = declarer.id;
  const B = other.id;
  const sym = (kind: BondKind): Bond => ({ from: A < B ? A : B, to: A < B ? B : A, kind, directed: false, note, declaredBy: A });
  const dir = (from: string, to: string, kind: BondKind): Bond => ({ from, to, kind, directed: true, note, declaredBy: A });
  switch (type) {
    case 'family': {
      const role = familyRole(note);
      if (role === 'parent') return dir(B, A, 'parent');
      if (role === 'child') return dir(A, B, 'parent');
      return sym(role === 'spouse' ? 'spouse' : role === 'sibling' ? 'sibling' : 'family');
    }
    case 'mentor': return dir(B, A, 'mentor');
    case 'student': return dir(A, B, 'mentor');
    case 'member':
    case 'leader':
    case 'founder': {
      const kind = type as 'member' | 'leader' | 'founder';
      if (isGroup(other) && !isGroup(declarer)) return dir(A, B, kind);
      if (isGroup(declarer) && !isGroup(other)) return dir(B, A, kind);
      // Two people: "B is A's leader". Two groups: A belongs to / is led by B as written.
      if (!isGroup(declarer) && !isGroup(other)) return kind === 'member' ? sym('teammate') : dir(B, A, kind);
      return dir(A, B, kind);
    }
    case 'teammate': return sym('teammate');
    case 'ally': return sym('ally');
    case 'rival': return sym('rival');
    case 'opponent': return sym('opponent');
    case 'related': return sym('related');
    default: return undefined;
  }
}

/** The bond between an entry and one of its connections (from `connections`), oriented by who declared it. */
export function bondFor(center: BorutoEntry, c: Connection): Bond | undefined {
  return c.inverse ? bondOf(c.entry, center, c.type, c.note) : bondOf(center, c.entry, c.type, c.note);
}

/** Every visible bond of an entry, one per connected person or group, closest first. */
export function bondsOf(center: BorutoEntry, p: BorutoProgress): { entry: BorutoEntry; bond: Bond }[] {
  if (!NETWORK_KINDS.includes(center.kind)) return [];
  const out: { entry: BorutoEntry; bond: Bond }[] = [];
  for (const c of connections(center, p)) {
    const bond = bondFor(center, c);
    if (bond) out.push({ entry: c.entry, bond });
  }
  const rank = (b: Bond) => CATEGORY_ORDER.indexOf(BOND_CATEGORY[b.kind]);
  return out.map((x, i) => ({ x, i })).sort((a, b) => rank(a.x.bond) - rank(b.x.bond) || a.i - b.i).map(({ x }) => x);
}

/**
 * Links of an entry to people and groups that the reader cannot see yet
 * (the link's own gate, or the other entry, is beyond their progress).
 * A count only, never which.
 */
export function hiddenBonds(center: BorutoEntry, p: BorutoProgress): number {
  const shown = new Set(connections(center, p).map((c) => c.entry.id));
  const all = new Set<string>();
  for (const l of center.links ?? []) {
    const o = borutoEntry(l.to);
    if (o && NETWORK_KINDS.includes(o.kind) && bondOf(center, o, l.type, l.note)) all.add(o.id);
  }
  for (const o of BORUTO_CATALOGUE) {
    if (o.id === center.id || !NETWORK_KINDS.includes(o.kind)) continue;
    const l = (o.links ?? []).find((x) => x.to === center.id);
    if (l && bondOf(o, center, l.type, l.note)) all.add(o.id);
  }
  return [...all].filter((id) => !shown.has(id)).length;
}

/** A short sentence for a bond as seen by the reader: "Sasuke Uchiha → Boruto Uzumaki · Mentor of". */
export function describe(b: Bond, name: (id: string) => string): { text: string; label: string } {
  const l = BOND_LABEL[b.kind];
  return b.directed
    ? { text: `${name(b.from)} → ${name(b.to)}`, label: l.directed }
    : { text: `${name(b.from)} ↔ ${name(b.to)}`, label: l.pair };
}
