import type { RelationshipType } from '@/database/types';
import { color, elements } from '@/design-system/tokens';

/**
 * One visual language for relationship types, shared by profiles and the
 * network graph: colour + line style (solid / dashed) + label.
 * Kin share the paper tone; teaching bonds share blue.
 */
export const relStyle: Record<RelationshipType, { label: string; tint: string; dashed?: boolean }> = {
  family: { label: 'Family', tint: color.paper },
  parent: { label: 'Parent', tint: color.paper },
  child: { label: 'Child', tint: color.paper, dashed: true },
  sibling: { label: 'Sibling', tint: color.paper },
  spouse: { label: 'Spouse', tint: color.paper },
  mentor: { label: 'Mentor', tint: color.accentBright },
  student: { label: 'Student', tint: color.accentBright, dashed: true },
  rival: { label: 'Rival', tint: elements.fire.primary },
  ally: { label: 'Ally', tint: elements.sage.primary },
  enemy: { label: 'Enemy', tint: elements.sharingan.primary },
  teammate: { label: 'Teammate', tint: elements.wind.primary, dashed: true },
  member: { label: 'Member of', tint: color.textSecondary, dashed: true },
  leader: { label: 'Leader', tint: color.accentBright },
  founder: { label: 'Founder', tint: color.accentBright },
  commander: { label: 'Commander', tint: color.accentBright },
  subordinate: { label: 'Subordinate', tint: color.accentBright, dashed: true },
};

