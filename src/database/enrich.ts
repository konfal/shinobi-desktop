import { bondKey } from './relationships.ts';
import type { ArchiveEntry, Character, Jutsu } from './types.ts';

/**
 * Editorial enrichment of records that exist only as imports (or that
 * curated content left thin). Researched, chapter-cited facts written for
 * SHINOBI, keyed by the record's stable id. Pure — unit-tested.
 *
 * Precedence: curated > enrichment > imported. Enrichment never overwrites
 * hand-written curated text; it fills empty fields, upgrades matching
 * imported facts (same technique / nature / affiliation / bond) to their
 * researched gates, and adds what is missing.
 */
export interface CharacterEnrichment {
  tagline?: string;
  /**
   * Corrects an imported clan: a researched, gated value replaces it; `null`
   * removes it (e.g. a clan the source assigned by marriage or by a child).
   * A curated clan is never touched.
   */
  clan?: Character['clan'] | null;
  importance?: Character['importance'];
  intro?: Character['intro'];
  sections?: Character['sections'];
  aliases?: Character['aliases'];
  occupations?: Character['occupations'];
  affiliations?: Character['affiliations'];
  natures?: Character['natures'];
  techniques?: Character['techniques'];
  relationships?: Character['relationships'];
  events?: Character['events'];
  facts?: NonNullable<Character['facts']>;
  milestones?: NonNullable<Character['milestones']>;
}

/** An editorially researched reveal point; replaces an imported (machine-dated or unverified) one. */
export interface Reveal {
  gate: NonNullable<Jutsu['gate']>;
  gateStatus: 'cited' | 'verified';
  cites: NonNullable<Jutsu['cites']>;
}

export interface JutsuEnrichment {
  reveal?: Reveal;
  tagline?: string;
  description?: Jutsu['description'];
  classification?: Jutsu['classification'];
  rank?: Jutsu['rank'];
  simulationProfile?: Jutsu['simulationProfile'];
  aliases?: NonNullable<Jutsu['aliases']>;
  facts?: NonNullable<Jutsu['facts']>;
  sections?: NonNullable<Jutsu['sections']>;
  related?: NonNullable<Jutsu['related']>;
}

export interface ArchiveEnrichment {
  reveal?: Reveal;
  tagline?: string;
  overview?: ArchiveEntry['overview'];
  facts?: ArchiveEntry['facts'];
  related?: ArchiveEntry['related'];
  era?: string;
  chronology?: ArchiveEntry['chronology'];
  aliases?: NonNullable<ArchiveEntry['aliases']>;
  sections?: NonNullable<ArchiveEntry['sections']>;
}

export interface Enrichment {
  characters: Record<string, CharacterEnrichment>;
  jutsu: Record<string, JutsuEnrichment>;
  archive: Record<string, ArchiveEnrichment>;
}

export const ENRICHMENT_SOURCE = {
  work: 'SHINOBI editorial research',
  locator: 'Naruto manga (Masashi Kishimoto) — chapter cited per fact; cross-checked against the databook arc index and wiki chapter footnotes',
};

/** Imported records whose reveal point came from a machine signal (or none) — editorial dates may replace it. */
const isMachineDated = (x: { gate?: unknown; gateStatus?: string; provenance: { status: string } }) =>
  (x.provenance.status === 'normalized' || x.provenance.status === 'imported') && x.gateStatus !== 'verified';

const isPlaceholderTagline =(t: string) => /^First appears in chapter/i.test(t);
const curatedText = <T extends { origin?: string }>(xs: T[]) => xs.some((x) => x.origin !== 'imported');

/** Upgrades matching imported items (by key) and appends the rest; curated items are kept untouched. */
function upgrade<T extends { origin?: string }>(base: T[], extra: T[] | undefined, key: (t: T) => string): T[] {
  if (!extra?.length) return base;
  const byKey = new Map(extra.map((e) => [key(e), e]));
  const used = new Set<string>();
  const out = base.map((b) => {
    const k = key(b);
    const e = byKey.get(k);
    if (!e) return b;
    used.add(k);
    // Curated facts win; enrichment may only add a missing technique role.
    if (b.origin !== 'imported') return 'role' in e && !('role' in b && b.role) ? { ...b, role: (e as { role?: unknown }).role } : b;
    return e;
  });
  for (const e of extra) if (!used.has(key(e))) out.push(e);
  return out;
}

function withSource<T extends { provenance: Character['provenance'] }>(x: T): T {
  if (x.provenance.sources.some((s) => s.work === ENRICHMENT_SOURCE.work)) return x;
  return { ...x, provenance: { ...x.provenance, sources: [...x.provenance.sources, ENRICHMENT_SOURCE], status: x.provenance.status === 'normalized' || x.provenance.status === 'imported' ? 'needs-review' : x.provenance.status } };
}

type Lists = Pick<Jutsu, 'aliases' | 'facts' | 'sections' | 'related'>;
/**
 * The optional knowledge-base lists (aliases, key facts, in-depth sections, related records). Curated sections win
 * whole; aliases, facts and related records merge by key like the character lists. Absent stays absent.
 */
function optionalLists(base: Lists, e: Lists): Lists {
  const out: Lists = {};
  const aliases = upgrade(base.aliases ?? [], e.aliases, (a) => a.value.toLowerCase());
  const facts = upgrade(base.facts ?? [], e.facts, (f) => f.value.label.toLowerCase());
  const related = upgrade(base.related ?? [], e.related, (r) => `${r.value.kind}:${r.value.id}`);
  const sections = base.sections?.length ? base.sections : e.sections;
  if (aliases.length) out.aliases = aliases;
  if (facts.length) out.facts = facts;
  if (related.length) out.related = related;
  if (sections?.length) out.sections = sections;
  return out;
}

export function applyEnrichment(
  content: { characters: Character[]; jutsu: Jutsu[]; archive: ArchiveEntry[] },
  e: Enrichment,
): { characters: Character[]; jutsu: Jutsu[]; archive: ArchiveEntry[] } {
  // Researched bonds replace imported guesses for the same pair, on BOTH sides
  // (a bond may only be defined once), but never a curated bond.
  const researched = new Set<string>();
  for (const [id, ce] of Object.entries(e.characters)) for (const r of ce.relationships ?? []) researched.add(bondKey(id, r.value.target.id, r.value.type));
  const curatedPairs = new Set<string>();
  for (const c of content.characters) for (const r of c.relationships) if (r.origin !== 'imported') curatedPairs.add(bondKey(c.id, r.value.target.id, r.value.type));

  const characters = content.characters.map((c) => {
    const ce = e.characters[c.id];
    const relationships = c.relationships.filter((r) => r.origin !== 'imported' || !researched.has(bondKey(c.id, r.value.target.id, r.value.type)));
    if (!ce) return relationships.length === c.relationships.length ? c : { ...c, relationships };
    const clanImported = !c.clan || c.clan.origin === 'imported';
    const clan = ce.clan === undefined || !clanImported ? c.clan : ce.clan ?? undefined;
    return withSource({
      ...c,
      clan,
      tagline: ce.tagline && (isPlaceholderTagline(c.tagline) || c.provenance.status === 'normalized') ? ce.tagline : c.tagline,
      importance: c.importance ?? ce.importance,
      intro: curatedText(c.intro) ? c.intro : ce.intro ?? c.intro,
      sections: c.sections.length ? c.sections : ce.sections ?? c.sections,
      aliases: upgrade(c.aliases, ce.aliases, (a) => a.value.toLowerCase()),
      occupations: upgrade(c.occupations, ce.occupations, (o) => o.value.toLowerCase()),
      affiliations: upgrade(c.affiliations, ce.affiliations, (a) => `${a.value.ref.kind}:${a.value.ref.id}`),
      natures: upgrade(c.natures, ce.natures, (n) => n.value),
      techniques: upgrade(c.techniques, ce.techniques, (t) => t.value),
      relationships: [...relationships, ...(ce.relationships ?? []).filter((r) => !curatedPairs.has(bondKey(c.id, r.value.target.id, r.value.type)))],
      events: upgrade(c.events, ce.events, (v) => v.value),
      facts: upgrade(c.facts ?? [], ce.facts, (f) => f.value.label.toLowerCase()),
      milestones: upgrade(c.milestones ?? [], ce.milestones, (m) => `${m.value.kind}:${m.value.label}`),
    });
  });

  const jutsu = content.jutsu.map((j) => {
    const je = e.jutsu[j.id];
    if (!je) return j;
    return withSource({
      ...j,
      ...(je.reveal && isMachineDated(j) ? je.reveal : {}),
      tagline: je.tagline && j.provenance.status === 'normalized' ? je.tagline : j.tagline,
      description: curatedText(j.description) && j.description.length ? j.description : je.description ?? j.description,
      classification: j.classification.length ? j.classification : je.classification ?? j.classification,
      rank: j.rank ?? je.rank,
      simulationProfile: j.simulationProfile ?? je.simulationProfile,
      ...optionalLists(j, je),
    });
  });

  const archive = content.archive.map((a) => {
    const ae = e.archive[a.id];
    if (!ae) return a;
    return withSource({
      ...a,
      ...(ae.reveal && isMachineDated(a) ? ae.reveal : {}),
      tagline: ae.tagline && a.provenance.status === 'normalized' ? ae.tagline : a.tagline,
      overview: curatedText(a.overview) && a.overview.length ? a.overview : ae.overview ?? a.overview,
      facts: upgrade(a.facts, ae.facts, (f) => f.value.label.toLowerCase()),
      related: upgrade(a.related, ae.related, (r) => `${r.value.kind}:${r.value.id}`),
      era: a.era ?? ae.era,
      chronology: a.chronology ?? ae.chronology,
      ...optionalLists(a, ae),
    });
  });

  return { characters, jutsu, archive };
}
