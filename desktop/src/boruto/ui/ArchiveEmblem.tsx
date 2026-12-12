import { memo, type ReactNode } from 'react';

import type { ContentCategory } from '@/boruto/content/repository';
import { c } from '@/boruto/design/tokens';

/**
 * The archive insignia, one per category (phone: src/boruto/ui/ArchiveEmblem.tsx),
 * the same 32-unit drawings in DOM SVG: told apart by silhouette, not colour.
 */
export type EmblemKey = ContentCategory;

type Stroke = { stroke: string; strokeWidth: number; fill: 'none'; strokeLinecap: 'round'; strokeLinejoin: 'round' };

const NUDGE: Partial<Record<EmblemKey, { x?: number; y?: number }>> = {
  characters: { y: 0.4 },
  places: { y: -0.6 },
  organizations: { y: -0.2 },
};

function glyph(key: EmblemKey, s: Stroke, tint: string): ReactNode {
  const dot = { fill: tint, stroke: 'none' } as const;
  switch (key) {
    case 'characters':
      return <>
        <circle cx="16" cy="11.6" r="5" {...s} />
        <rect x="13.4" y="9.5" width="5.2" height="2.4" rx="0.6" {...s} />
        <path d="M11.2 10.7h2.2M18.6 10.7h2.2" {...s} />
        <path d="M20.8 10.9c2 .3 3.4 1.3 4.4 3M20.5 11.9c1.5.8 2.3 2 2.6 3.6" {...s} />
        <path d="M6.8 27c1.4-4.7 4.8-7.2 9.2-7.2s7.8 2.5 9.2 7.2" {...s} />
        <circle cx="16" cy="10.7" r="0.75" {...dot} />
      </>;
    case 'clans':
      return <>
        <circle cx="16" cy="16" r="11" {...s} />
        <path d="M16 24.2V9.6" {...s} />
        <path d="M16 19c-3.6-.4-5.6-2.5-6-5.9M16 19c3.6-.4 5.6-2.5 6-5.9" {...s} />
        <circle cx="9.9" cy="11.6" r="1.5" {...s} />
        <circle cx="22.1" cy="11.6" r="1.5" {...s} />
        <circle cx="16" cy="8.1" r="1.5" {...s} />
        <circle cx="16" cy="24.4" r="1.15" {...dot} />
      </>;
    case 'organizations':
      return <>
        <path d="M6.5 6h19" {...s} />
        <path d="M9.5 6v19.5l6.5-3.8 6.5 3.8V6" {...s} />
        <polygon points="16,9.4 18,11.4 16,13.4 14,11.4" {...dot} />
        <path d="M16 13.4v2.4M12.7 15.8h6.6M12.7 15.8v1.6M19.3 15.8v1.6" {...s} />
        <circle cx="12.7" cy="18.6" r="1.2" {...s} />
        <circle cx="19.3" cy="18.6" r="1.2" {...s} />
      </>;
    case 'abilities':
      return <>
        <path d="M16 3.5Q17.7 14.3 28.5 16Q17.7 17.7 16 28.5Q14.3 17.7 3.5 16Q14.3 14.3 16 3.5Z" {...s} />
        <circle cx="16" cy="16" r="2.7" {...s} />
        <path d="M8.6 8.6l1.7 1.7M23.4 8.6l-1.7 1.7M8.6 23.4l1.7-1.7M23.4 23.4l-1.7-1.7" {...s} />
        <circle cx="16" cy="16" r="0.9" {...dot} />
      </>;
    case 'places':
      return <>
        <path d="M4.5 25.5h23" {...s} />
        <path d="M6 25.5l7.7-13.2 4.4 7 3.4-5.1 5.5 11.3" {...s} />
        <path d="M11.1 16.8l1.3 1 1.3-1.2 1.3 1.2 1-.8" {...s} />
        <circle cx="23.6" cy="8.2" r="2" {...s} />
        <circle cx="13.7" cy="12.3" r="1.05" {...dot} />
      </>;
    case 'teams':
      return <>
        <circle cx="16" cy="10.8" r="5.3" {...s} />
        <circle cx="11.2" cy="19.2" r="5.3" {...s} />
        <circle cx="20.8" cy="19.2" r="5.3" {...s} />
        <circle cx="16" cy="16.4" r="1.05" {...dot} />
      </>;
    case 'artifacts': {
      const k = { ...s, strokeWidth: s.strokeWidth / 1.16 };
      return (
        <g transform="translate(16 16) rotate(45) scale(1.16) translate(-16 -16)">
          <path d="M16 3.2C18.6 7.2 19.4 10.2 19 12.8L16 15 13 12.8C12.6 10.2 13.4 7.2 16 3.2Z" {...k} />
          <line x1="16" y1="6.6" x2="16" y2="12.2" {...k} />
          <line x1="13.4" y1="15.6" x2="18.6" y2="15.6" {...k} />
          <path d="M16 15.6v7.2M14.8 18.2h2.4M14.8 20.6h2.4" {...k} />
          <circle cx="16" cy="25.4" r="2.5" {...k} />
        </g>
      );
    }
    case 'events':
      return <>
        <path d="M9 5h14M9 27h14" {...s} />
        <path d="M11 5c0 5.6 3.6 8 5 11-1.4 3-5 5.4-5 11M21 5c0 5.6-3.6 8-5 11 1.4 3 5 5.4 5 11" {...s} />
        <path d="M13.3 9.6h5.4" {...s} />
        <path d="M12.9 25.3c1-1.7 2-2.3 3.1-2.3s2.1.6 3.1 2.3" {...s} />
        <circle cx="16" cy="19.4" r="0.85" {...dot} />
      </>;
  }
}

export const EmblemGlyph = memo(function EmblemGlyph({ category, size = 24, tint = c.glow, weight = 1.35 }: { category: EmblemKey; size?: number; tint?: string; weight?: number }) {
  const strokeWidth = Math.max(weight, weight * (32 / size) * 0.75);
  const n = NUDGE[category] ?? {};
  const s: Stroke = { stroke: tint, strokeWidth, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <svg width={size} height={size} viewBox={`${-(n.x ?? 0)} ${-(n.y ?? 0)} 32 32`} aria-hidden="true" style={{ flex: 'none' }}>{glyph(category, s, tint)}</svg>
  );
});

/** The emblem on its plaque: a faint inner keyline, light falling from the top-left. */
export const ArchiveEmblem = memo(function ArchiveEmblem({ category, size = 48, active = false }: { category: EmblemKey; size?: number; active?: boolean }) {
  return (
    <span className="b-emblem" data-active={active || undefined} style={{ width: size, height: size, borderRadius: size >= 44 ? 10 : 6 }} aria-hidden="true">
      <EmblemGlyph category={category} size={Math.round(size * 0.62)} />
    </span>
  );
});
