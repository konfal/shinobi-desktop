/**
 * SHINOBI Chronicle — the approved initial roster.
 *
 * Exactly 25 characters from Naruto and Naruto Shippūden, each pointing at
 * the one canonical character record that already exists in SHINOBI (no
 * duplicates, no alternate spellings). Nagato and Pain are one Chronicle:
 * Pain is an alias on Nagato's record, not a second character.
 *
 * Coverage levels are editorial scope (how much of a life is reconstructed),
 * not quality ranks: every Chronicle is held to the same accuracy rules.
 * Adding a character here needs explicit approval (see docs/CHRONICLE.md).
 */

export type Coverage = 'full' | 'standard' | 'focused';

export const COVERAGE: Record<Coverage, { label: string; note: string }> = {
  full: { label: 'Full Chronicle', note: 'A complete narrative journey, from early life to legacy.' },
  standard: { label: 'Standard Chronicle', note: 'A detailed reconstruction, in proportion to the story.' },
  focused: { label: 'Focused Chronicle', note: 'The milestones that define this character.' },
};

export interface RosterEntry {
  /** Canonical character id (src/database content). */
  id: string;
  coverage: Coverage;
  /**
   * Key moments, chosen editorially (canonical event ids). When empty, the
   * Key moments view falls back to the character's major events and says so.
   */
  key?: string[];
}

export const ROSTER: readonly RosterEntry[] = [
  // Full Chronicles
  { id: 'naruto', coverage: 'full' },
  { id: 'sasuke', coverage: 'full', key: ['uchiha-downfall', 'sasuke-departure', 'brothers-battle', 'final-valley'] },
  { id: 'itachi', coverage: 'full', key: ['uchiha-downfall', 'brothers-battle'] },
  { id: 'kakashi', coverage: 'full' },
  { id: 'obito-uchiha', coverage: 'full' },
  { id: 'madara-uchiha', coverage: 'full' },
  { id: 'jiraiya', coverage: 'full' },
  { id: 'nagato', coverage: 'full' },
  // Standard Chronicles
  { id: 'sakura', coverage: 'standard' },
  { id: 'orochimaru', coverage: 'standard' },
  { id: 'tsunade', coverage: 'standard' },
  { id: 'minato', coverage: 'standard' },
  { id: 'hashirama-senju', coverage: 'standard' },
  { id: 'tobirama-senju', coverage: 'standard' },
  { id: 'hiruzen-sarutobi', coverage: 'standard' },
  { id: 'gaara', coverage: 'standard' },
  { id: 'shikamaru-nara', coverage: 'standard' },
  { id: 'kabuto-yakushi', coverage: 'standard' },
  // Focused Chronicles
  { id: 'hinata', coverage: 'focused' },
  { id: 'neji', coverage: 'focused' },
  { id: 'rock-lee', coverage: 'focused' },
  { id: 'might-guy', coverage: 'focused' },
  { id: 'sai', coverage: 'focused' },
  { id: 'konan', coverage: 'focused' },
  { id: 'kisame', coverage: 'focused' },
];

const byId = new Map(ROSTER.map((r) => [r.id, r]));
export const rosterEntry = (id: string): RosterEntry | undefined => byId.get(id);
export const inRoster = (id: string): boolean => byId.has(id);
