import type { RelationshipType } from './types.ts';

/**
 * Relationship semantics shared by the integrity checker, the importer, the
 * repository and the UI. Pure — unit-tested.
 */

/** How a relationship reads from the other side. */
export const inverseType: Record<RelationshipType, RelationshipType> = {
  family: 'family',
  parent: 'child',
  child: 'parent',
  sibling: 'sibling',
  spouse: 'spouse',
  mentor: 'student',
  student: 'mentor',
  rival: 'rival',
  ally: 'ally',
  enemy: 'enemy',
  teammate: 'teammate',
  member: 'member',
  leader: 'member',
  founder: 'member',
  commander: 'subordinate',
  subordinate: 'commander',
};

/**
 * Relationship "class" used for de-duplication: two edges between the same
 * pair in the same class describe the same bond (e.g. a curated `family`
 * edge and an imported `parent` edge), so only one may exist.
 */
export function relationshipClass(t: RelationshipType): string {
  switch (t) {
    case 'family': case 'parent': case 'child': case 'sibling': case 'spouse': return 'kin';
    case 'mentor': case 'student': return 'teaching';
    default: return t;
  }
}

/** Display order for relationship lists (closest bonds first). */
export const relationshipOrder: RelationshipType[] = [
  'parent', 'spouse', 'sibling', 'child', 'family', 'mentor', 'student', 'teammate',
  'leader', 'founder', 'commander', 'subordinate', 'rival', 'ally', 'enemy', 'member',
];

/** Canonical key for an undirected bond between two characters. */
export function bondKey(a: string, b: string, t: RelationshipType): string {
  return `${[a, b].sort().join('|')}|${relationshipClass(t)}`;
}
