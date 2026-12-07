import type { ArchiveEntry, Character, Jutsu } from './types.ts';

/**
 * Honest completeness. Empty arrays do not count as "done": a profile is
 * complete only when the facts that make it useful are actually present.
 * Pure — unit-tested.
 */
export type Tier = 'complete' | 'partial' | 'stub';

export interface Completeness {
  tier: Tier;
  /** 0–1 share of expected facts present. */
  score: number;
  missing: string[];
}

/** essential: facts without which an entry can never count as complete (e.g. a biography). */
function grade(checks: [string, boolean][], essential: string[] = []): Completeness {
  const missing = checks.filter(([, ok]) => !ok).map(([k]) => k);
  const score = (checks.length - missing.length) / checks.length;
  let tier: Tier = score >= 0.85 ? 'complete' : score >= 0.4 ? 'partial' : 'stub';
  if (tier === 'complete' && essential.some((e) => missing.includes(e))) tier = 'partial';
  return { tier, score: Math.round(score * 100) / 100, missing };
}

/** `incomingRelationships`: bonds defined on other characters that point here. */
export function characterCompleteness(c: Character, incomingRelationships = 0): Completeness {
  return grade([
    ['biography', c.intro.length > 0],
    ['clan or village', !!(c.clan || c.village)],
    ['affiliations', c.affiliations.length > 0],
    ['chakra natures', c.natures.length > 0],
    ['techniques', c.techniques.length > 0],
    ['relationships', c.relationships.length + incomingRelationships > 0],
    ['debut', !!c.debut],
    ['verified spoiler gate', c.gateStatus === 'verified' || c.gateStatus === 'sourced'],
  ], ['biography']);
}

/** A reveal point backed by an editor check, a structured source, or a cited chapter (not a rule-inferred guess). */
const evidenced = (s?: string) => s === 'verified' || s === 'sourced' || s === 'cited';

export function jutsuCompleteness(j: Jutsu, users: number): Completeness {
  return grade([
    ['description', j.description.length > 0],
    ['classification', j.classification.length > 0],
    ['known users', users > 0],
    ['key facts', (j.facts?.length ?? 0) > 0],
    ['in-depth write-up', (j.sections?.length ?? 0) > 0],
    ['evidenced spoiler gate', evidenced(j.gateStatus)],
  ], ['description', 'in-depth write-up']);
}

export function archiveCompleteness(a: ArchiveEntry, members: number): Completeness {
  const checks: [string, boolean][] = [
    ['overview', a.overview.length > 0],
    ['facts', a.facts.length > 0],
    ['evidenced spoiler gate', evidenced(a.gateStatus)],
  ];
  if (a.kind === 'clan' || a.kind === 'village' || a.kind === 'organization') checks.push(['members', members > 0]);
  if (a.kind === 'event') checks.push(['chronology', !!a.chronology]);
  // Events and eras carry their depth in the Living Timeline dossier (history); the rest in sections.
  const deep = a.kind === 'event' || a.kind === 'era' ? 'historical dossier' : 'in-depth write-up';
  checks.push([deep, a.kind === 'event' || a.kind === 'era' ? !!a.history : (a.sections?.length ?? 0) > 0]);
  return grade(checks, ['overview', deep]);
}
