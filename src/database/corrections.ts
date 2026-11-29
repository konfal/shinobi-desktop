import type { Character, Citation, Gated } from './types.ts';

/**
 * Canon corrections for free-text facts that a source mixed across
 * continuities (canon audit, November 2026).
 *
 * The imported occupations come from a wiki infobox that lists a
 * character's roles across the original manga AND the sequel (Boruto, the
 * Blank Period, Naruto Gaiden) without saying which. Shown bare, "Academy
 * Teacher" reads as Shino's role in the original story. A correction labels
 * the continuity in the value itself — the same convention the importer uses
 * for "(former)" — and, when the original manga's epilogue establishes the
 * role, gates it at chapter 700.
 *
 * Precedence: applied after imports and enrichment, before editorial
 * decisions. Unmatched corrections are reported by the canon audit.
 */
export interface OccupationCorrection {
  /** The imported value, matched case-insensitively. */
  value: string;
  continuity: 'post-series' | 'epilogue';
  cites: Citation[];
}

export type CorrectionMap = Record<string, OccupationCorrection[]>;

const LABEL = { 'post-series': 'after the manga', epilogue: 'from ch. 700' } as const;

export function correctOccupations<C extends Pick<Character, 'id' | 'occupations'>>(characters: C[], corrections: CorrectionMap): { characters: C[]; applied: string[]; unmatched: string[] } {
  const applied: string[] = [];
  const seen = new Set<string>();
  const out = characters.map((c) => {
    const fixes = corrections[c.id];
    if (!fixes) return c;
    const occupations = c.occupations.map((o): Gated<string> => {
      const fix = fixes.find((f) => f.value.toLowerCase() === o.value.toLowerCase());
      if (!fix) return o;
      seen.add(`${c.id}|${fix.value}`);
      applied.push(`${c.id}: "${o.value}" → ${LABEL[fix.continuity]}`);
      const value = `${o.value} (${LABEL[fix.continuity]})`;
      return fix.continuity === 'epilogue'
        ? { ...o, value, gate: { manga: 700 }, gateStatus: 'cited', cites: fix.cites }
        // After the manga: never gated by a manga chapter; visible only with protection off.
        : { value, gateStatus: 'unverified', origin: o.origin, cites: fix.cites };
    });
    return { ...c, occupations };
  });
  const unmatched = Object.entries(corrections).flatMap(([id, fs]) => fs.filter((f) => !seen.has(`${id}|${f.value}`)).map((f) => `${id}: "${f.value}"`));
  return { characters: out, applied, unmatched };
}
