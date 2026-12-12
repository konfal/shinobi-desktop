import { memo } from 'react';

import { ROW_LAYOUT } from '@/boruto/ui/artPresentation';
import { refOf, type AnyEntity } from '@/database/repository';

import { elementStyle } from '../design/theme';
import { KIND_SINGULAR, markOf } from '../lib/entities';
import { Link } from '../router/router';
import { recordRoute } from '../router/routes';

import { Art } from './Art';

/**
 * Portrait card for any record. The whole card is one link; hover lifts the art, focus draws the ring.
 *
 * `composed` (the Archives, where each group lists one kind) frames the picture by what the
 * entry is, as the phone's Archives rows do: a clan or organisation in a 2:1 landscape, a
 * technique in a 4:3 plate, a village, land or era in 16:9. People keep the portrait.
 */
export const EntityCard = memo(function EntityCard({ entity, note, showKind = true, composed = false }: { entity: AnyEntity; note?: string; showKind?: boolean; composed?: boolean }) {
  const ref = refOf(entity);
  const layout = composed && ROW_LAYOUT[ref.kind] !== 'individual' ? ROW_LAYOUT[ref.kind] : undefined;
  return (
    <Link to={recordRoute(ref)} className="entity-card" style={elementStyle(entity.element)} aria-label={`${entity.name}, ${KIND_SINGULAR[ref.kind]}`}>
      {/* `thumbnail` has the widest shared fallback (thumbnail → portrait → hero → environment → banner),
          so clans, villages and organizations that only have a banner or landscape still show it. */}
      <Art entity={ref} placement="thumbnail" element={entity.element} mark={markOf(entity)} className="entity-card__art" layout={layout} />
      <span className="entity-card__body">
        {showKind ? <span className="label entity-card__kind">{KIND_SINGULAR[ref.kind]}</span> : null}
        <span className="entity-card__name">{entity.name}</span>
        <span className="entity-card__tagline">{note ?? entity.tagline}</span>
      </span>
    </Link>
  );
});

/** Compact one-line row (lists in panels, palette-style). */
export function EntityRow({ entity, meta }: { entity: AnyEntity; meta?: string }) {
  const ref = refOf(entity);
  return (
    <Link to={recordRoute(ref)} className="entity-row" style={elementStyle(entity.element)}>
      <Art entity={ref} placement="thumbnail" element={entity.element} mark={markOf(entity)} className="entity-row__art" />
      <span className="entity-row__text">
        <span className="entity-row__name">{entity.name}</span>
        <span className="entity-row__meta">{meta ?? KIND_SINGULAR[ref.kind]}</span>
      </span>
    </Link>
  );
}
