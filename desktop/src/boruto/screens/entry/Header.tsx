import type { ReactNode } from 'react';

import { ABILITY_LABEL, KIND_LABEL } from '@/boruto/content/repository';
import type { BorutoEntry } from '@/boruto/content/schema';

import { Icon } from '../../../ui/Icon';
import { Emblem, StarField } from '../../ui/Celestial';
import { borutoArt, BorutoImage, type Placement } from '../../ui/Picture';

/** The placement whose picture stands for an entry at the top of its page (same as the phone). */
export function heroPlacement(kind: BorutoEntry['kind']): Placement {
  if (kind === 'character') return 'portrait';
  if (kind === 'village' || kind === 'location') return 'environment';
  if (kind === 'clan' || kind === 'organization' || kind === 'team') return 'banner';
  return 'hero';
}

/**
 * The top of every Boruto entry page (phone: EntryHeader), composed for a
 * wide window. Text never sits on the picture:
 *
 * - people: the portrait stands beside the name, at its own proportions;
 * - places and moments: a panorama band above the title, at its own shape;
 * - techniques, objects and emblems: a framed plate on the technical grid
 *   beside the title, like an archive record.
 *
 * Each frame is sized from the image's recorded dimensions, so nothing moves
 * when the picture arrives.
 */
export function EntryHeader({ entry, saved, onSave, label: labelOverride, children }: {
  entry: BorutoEntry; saved: boolean; onSave: () => void; label?: string; children?: ReactNode;
}) {
  const placement = heroPlacement(entry.kind);
  const art = borutoArt(entry, placement);
  const person = entry.kind === 'character';
  const plate = art.kind === 'technique' || art.kind === 'object' || art.kind === 'emblem';
  const label = labelOverride ?? (entry.ability ? ABILITY_LABEL[entry.ability.type] : KIND_LABEL[entry.kind]);
  const layout = person ? 'portrait' : plate ? 'plate' : 'panorama';

  const title = (
    <div className="b-ehead__title">
      <p className="b-mono b-accent">{label}{entry.nameJp ? ` · ${entry.nameJp}` : ''}</p>
      <h1 className={person ? 'b-hero-title' : 'b-title'}>{entry.name}</h1>
      <p className="b-body b-ice b-ehead__tagline">{entry.tagline}</p>
      <div className="b-ehead__actions">
        <button type="button" className="b-btn" data-variant="ghost" aria-pressed={saved} onClick={onSave}
          aria-label={saved ? `Remove ${entry.name} from saved` : `Save ${entry.name}`}>
          <Icon name={saved ? 'bookmarkFilled' : 'bookmark'} size={16} />{saved ? 'Saved' : 'Save'}
        </button>
        {children}
      </div>
    </div>
  );

  return (
    <header className="b-ehead" data-layout={layout}>
      <StarField className="b-ehead__stars" seed={entry.id.length * 7} density={0.00008} />
      {plate ? <div className="b-ehead__grid" aria-hidden="true"><Emblem shape="diamond" opacity={0.3} className="b-ehead__emblem" /></div> : null}
      {layout === 'panorama' ? (
        <>
          <div className="b-ehead__pano" style={{ aspectRatio: String(art.frame) }}>
            <BorutoImage entry={entry} placement={placement} framed={false} eager frame={art.frame} />
            <span className="b-ehead__fade" aria-hidden="true" />
          </div>
          {title}
        </>
      ) : (
        <div className="b-ehead__split">
          <div className={layout === 'plate' ? 'b-ehead__plate' : 'b-ehead__portrait'} style={{ aspectRatio: String(art.frame) }}>
            <BorutoImage entry={entry} placement={placement} framed={layout === 'plate'} eager frame={art.frame} />
            {layout === 'plate' ? <PlateMarks /> : null}
          </div>
          {title}
        </div>
      )}
    </header>
  );
}

function PlateMarks() {
  return <>{(['tl', 'tr', 'bl', 'br'] as const).map((p) => <i key={p} className="b-ehead__mark" data-pos={p} aria-hidden="true" />)}</>;
}
