import type { ArchiveEntry, Character, Gated, Jutsu, SpoilerGate } from './types.ts';

/**
 * Combines hand-curated content with generated imports.
 * Curated values are never replaced; imported facts are appended only when
 * the curated record lacks them. Pure — unit-tested.
 */

export interface CharacterAugment {
  externalIds: string[];
  debut?: SpoilerGate;
  gate?: SpoilerGate;
  conflicts: string[];
  clan?: Gated<string>;
  village?: Gated<string>;
  affiliations: Character['affiliations'];
  natures: Character['natures'];
  techniques: Character['techniques'];
  relationships: Character['relationships'];
}

export interface ImportedContent {
  characters: Character[];
  jutsu: Jutsu[];
  archive: ArchiveEntry[];
  augments: Record<string, CharacterAugment>;
}

export function mergeContent(
  curated: { characters: Character[]; jutsu: Jutsu[]; archive: ArchiveEntry[] },
  imported: ImportedContent,
): { characters: Character[]; jutsu: Jutsu[]; archive: ArchiveEntry[] } {
  const curatedIds = {
    characters: new Set(curated.characters.map((c) => c.id)),
    jutsu: new Set(curated.jutsu.map((j) => j.id)),
    archive: new Set(curated.archive.map((a) => a.id)),
  };

  const characters = curated.characters.map((c) => {
    const a = imported.augments[c.id];
    if (!a) return c;
    const sources = [
      ...c.provenance.sources,
      ...a.externalIds.map((externalId) => ({ work: 'Dattebayo API (community)', externalId })),
    ];
    return {
      ...c,
      // A sourced debut later than the curated gate means the curated gate revealed too early.
      gate: a.gate ?? c.gate,
      gateStatus: a.gate ? ('sourced' as const) : c.gateStatus,
      debut: a.debut ?? c.debut,
      clan: c.clan ?? a.clan,
      village: c.village ?? a.village,
      affiliations: [...c.affiliations, ...a.affiliations],
      natures: [...c.natures, ...a.natures],
      techniques: [...c.techniques, ...a.techniques],
      relationships: [...c.relationships, ...a.relationships],
      provenance: {
        ...c.provenance,
        sources,
        conflicts: [...(c.provenance.conflicts ?? []), ...a.conflicts],
      },
    };
  });

  return {
    characters: [...characters, ...imported.characters.filter((c) => !curatedIds.characters.has(c.id))],
    jutsu: [...curated.jutsu, ...imported.jutsu.filter((j) => !curatedIds.jutsu.has(j.id))],
    archive: [...curated.archive, ...imported.archive.filter((a) => !curatedIds.archive.has(a.id))],
  };
}
