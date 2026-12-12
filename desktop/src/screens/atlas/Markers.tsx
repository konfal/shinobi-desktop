import { memo, type ReactNode } from 'react';

import type { AreaLabel, ClusterItem, MarkerItem } from '@/features/atlas/layout';
import { MARKER_SIZE } from '@/features/atlas/layout';
import type { AtlasCategory, AtlasPlace, MapPoint } from '@/features/atlas/types';

/** Marker colours (same as mobile features/atlas/Markers). */
export const MARK = {
  major: '#E8B04B', village: '#A9C2DE', minor: '#C3CEDC', selected: '#5FD4FF', ruins: '#8C97A6',
  halo: 'rgba(95,212,255,0.28)', disc: 'rgba(7,13,23,0.88)',
} as const;

/** Marker colours a universe draws with (Boruto passes its celestial blues; Naruto keeps MARK). */
export type MarkerColors = { readonly [K in keyof typeof MARK]: string };

/** Marker shapes: shape carries the category, colour reinforces it, a halo marks the selection. */
export function Glyph({ category, selected, ruins, size, palette = MARK }: { category: AtlasCategory; selected?: boolean; ruins?: boolean; size?: number; palette?: MarkerColors }) {
  const M = palette;
  const d = size ?? MARKER_SIZE[category];
  const box = d + 12;
  const c = box / 2;
  const tint = selected ? M.selected : ruins ? M.ruins : category === 'major-village' ? M.major : category === 'village' ? M.village : M.minor;
  const r = d / 2;
  let shape: ReactNode;
  switch (category) {
    case 'major-village':
      shape = <><circle cx={c} cy={c} r={r} fill={M.disc} stroke={tint} strokeWidth={2} /><circle cx={c} cy={c} r={r * 0.36} fill={tint} /></>;
      break;
    case 'village':
      shape = <><circle cx={c} cy={c} r={r} fill={M.disc} stroke={tint} strokeWidth={1.6} strokeDasharray={ruins ? '2 2' : undefined} /><circle cx={c} cy={c} r={1.6} fill={tint} /></>;
      break;
    case 'settlement':
      shape = <rect x={c - r * 0.7} y={c - r * 0.7} width={r * 1.4} height={r * 1.4} fill={M.disc} stroke={tint} strokeWidth={1.4} transform={`rotate(45 ${c} ${c})`} />;
      break;
    case 'landmark':
      shape = <path d={`M${c} ${c - r} L${c + r} ${c + r * 0.8} L${c - r} ${c + r * 0.8} Z`} fill={M.disc} stroke={tint} strokeWidth={1.5} strokeLinejoin="round" />;
      break;
    case 'special':
      shape = <path d={`M${c} ${c - r} L${c + r * 0.32} ${c - r * 0.32} L${c + r} ${c} L${c + r * 0.32} ${c + r * 0.32} L${c} ${c + r} L${c - r * 0.32} ${c + r * 0.32} L${c - r} ${c} L${c - r * 0.32} ${c - r * 0.32} Z`} fill={M.disc} stroke={tint} strokeWidth={1.4} strokeLinejoin="round" />;
      break;
    case 'historical':
      shape = <><rect x={c - r * 0.8} y={c - r * 0.8} width={r * 1.6} height={r * 1.6} fill={M.disc} stroke={tint} strokeWidth={1.4} strokeDasharray="2.5 1.8" /><circle cx={c} cy={c} r={1.4} fill={tint} /></>;
      break;
    default:
      shape = <circle cx={c} cy={c} r={r} fill={M.disc} stroke={tint} strokeWidth={1.5} />;
  }
  return (
    <svg width={box} height={box} aria-hidden="true" className="glyph">
      {selected ? <circle cx={c} cy={c} r={r + 5} fill={M.halo} stroke={M.selected} strokeWidth={1} /> : null}
      {shape}
    </svg>
  );
}

/** A point pinned to the map: its screen position follows the layer's --s/--tx/--ty variables (no React work while the map moves). */
function Pin({ at, z, children }: { at: MapPoint; z?: number; children: ReactNode }) {
  return (
    <div className="pin" style={{ zIndex: z, transform: `translate(calc(var(--s) * ${at.x}px + var(--tx)), calc(var(--s) * ${at.y}px + var(--ty)))` }}>
      {children}
    </div>
  );
}

const PlaceMarker = memo(function PlaceMarker({ item, place, selected, lit, palette }: { item: MarkerItem; place: AtlasPlace; selected: boolean; lit: boolean; palette?: MarkerColors }) {
  const d = MARKER_SIZE[item.category] + (selected ? 4 : 0);
  const box = d + 12;
  const major = item.category === 'major-village';
  const ruins = place.state === 'ruins';
  return (
    <Pin at={item.at} z={selected ? 30 : major ? 20 : 10}>
      <span className="pin__glyph" style={{ left: -box / 2, top: -box / 2 }}>
        <Glyph category={item.category} selected={selected} ruins={ruins} size={d} palette={palette} />
        {lit && !selected ? <i className="pin__event" /> : null}
      </span>
      {item.label ? <span className="pin__label" data-major={major || undefined} data-selected={selected || undefined} data-ruins={ruins || undefined} style={{ left: d / 2 + 4 }}>{place.name}</span> : null}
    </Pin>
  );
});

/** The interactive layer: markers, clusters and labels. Taps are resolved by hit testing, never by the elements themselves. */
export function MarkerLayer({ markers, clusters, areas, byId, selectedId, highlightArea, lit, palette }: {
  markers: MarkerItem[]; clusters: ClusterItem[]; areas: AreaLabel[]; byId: Map<string, AtlasPlace>;
  selectedId: string | null; highlightArea?: string | null; lit: Set<string>; palette?: MarkerColors;
}) {
  return (
    <>
      {areas.filter((a) => a.visible).map((a) => {
        const italic = a.tier === 'territory' || a.tier === 'terrain';
        return (
          <Pin key={a.id} at={a.at} z={5}>
            <span className="pin__area" data-tier={a.tier} data-active={(a.id === highlightArea || a.id === selectedId) || undefined}>{italic ? a.text : a.text.toUpperCase()}</span>
          </Pin>
        );
      })}
      {clusters.map((c) => <Pin key={c.id} at={c.at} z={15}><span className="pin__cluster">{c.members.length}</span></Pin>)}
      {markers.map((m) => {
        const place = byId.get(m.id);
        return place ? <PlaceMarker key={m.id} item={m} place={place} selected={m.id === selectedId} lit={lit.has(m.id)} palette={palette} /> : null;
      })}
    </>
  );
}
