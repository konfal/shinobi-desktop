import { memo } from 'react';

import type { Character, ClaimBasis } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { MODES, STATUS_LABEL, type JourneyMode, type Milestone } from '@/features/chronicle/engine';
import type { Claim, ContentStatus } from '@/features/chronicle/content/perspectives';
import { COVERAGE, type Coverage } from '@/features/chronicle/roster';
import { CATEGORY, ROLE } from '@/features/timeline/engine/history';

import { elementStyle } from '../../design/theme';
import { Link } from '../../router/router';
import { Art } from '../../ui/Art';
import { CategoryMark } from '../timeline/kit';

/** Chronicle's visual marks: washi gold for editorial notes, the seal red for turning points (ports of features/chronicle/ui/kit). */

export function StatusTag({ status }: { status: ContentStatus }) {
  return <span className="chron-tag" data-status={status}>{STATUS_LABEL[status]}</span>;
}

export function CoverageTag({ coverage }: { coverage: Coverage }) {
  return <span className="chron-tag chron-tag--gold">{COVERAGE[coverage].label}</span>;
}

const BASIS: Record<ClaimBasis, string> = { canon: 'Canon', inference: 'Inferred', interpretation: 'Interpretation', disputed: 'Disputed' };
const KNOWING: Record<Claim['knowing'], string> = {
  witnessed: 'Saw it', did: 'Did', told: 'Was told', believed: 'Believed', knew: 'Knew', 'did-not-know': 'Did not know', 'learned-later': 'Learned later',
};

/** Perspective claims, each marked with how it was known and how firmly the story shows it. */
export function ClaimList({ claims }: { claims: Claim[] }) {
  return (
    <div className="chron-claims">
      {claims.map((c, i) => (
        <div key={i} className="chron-claim">
          <span className="chron-claim__head">
            <span className="label" data-unknown={c.knowing === 'did-not-know' || undefined}>{KNOWING[c.knowing]}</span>
            {c.basis !== 'canon' ? <span className="caption" data-basis={c.basis}>{BASIS[c.basis]}</span> : null}
          </span>
          <p className="body secondary">{c.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Three-way switch between the journey views. */
export function ModeSwitch({ mode, onChange }: { mode: JourneyMode; onChange: (m: JourneyMode) => void }) {
  return (
    <div className="segmented chron-modes" role="radiogroup" aria-label="Journey view">
      {(Object.keys(MODES) as JourneyMode[]).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={m === mode} title={MODES[m].note} className="segmented__item" onClick={() => onChange(m)}>{MODES[m].label}</button>
      ))}
    </div>
  );
}

/** One milestone on the vertical journey: rail, node, category, title, the character's part. */
export const MilestoneRow = memo(function MilestoneRow({ m, characterId, mode, current }: { m: Milestone; characterId: string; mode: JourneyMode; current?: boolean }) {
  const placement = mode === 'story'
    ? (m.revealChapter ? `Revealed in chapter ${m.revealChapter}` : 'Not placed in the manga')
    : (m.event.chronology?.note ?? undefined);
  return (
    <Link to={{ name: 'chronicle-event', id: m.id, as: characterId }} className="milestone-row" id={`ms-${m.id}`} data-key={m.key || undefined} data-current={current || undefined} style={elementStyle(m.event.element)}>
      <span className="milestone-row__rail" aria-hidden="true"><i /></span>
      <span className="milestone-row__body">
        <span className="milestone-row__meta">
          {m.category ? <CategoryMark category={m.category} compact tint={elements[m.event.element].secondary} /> : null}
          <span className="label muted">{[m.category ? CATEGORY[m.category].label : null, m.role ? ROLE[m.role] : null].filter(Boolean).join(' · ')}</span>
        </span>
        <span className="subheading">{m.event.name}</span>
        {m.note ? <span className="small secondary clamp-3">{m.note}</span> : null}
        <span className="milestone-row__foot">
          {placement ? <span className="caption muted">{placement}</span> : null}
          {m.perspective ? <span className="caption chron-gold">Perspective</span> : null}
          {m.key ? <span className="caption seal-text">Key moment</span> : null}
          {current ? <span className="caption accent-2">Where you left off</span> : null}
        </span>
      </span>
    </Link>
  );
});

/** Portrait card for a Chronicle. */
export function JourneyCard({ character, coverage }: { character: Character; coverage: Coverage }) {
  return (
    <Link to={{ name: 'chronicle-character', id: character.id }} className="journey-card" style={elementStyle(character.element)} aria-label={`${character.name}, ${COVERAGE[coverage].label}`}>
      <Art entity={{ kind: 'character', id: character.id }} placement="portrait" element={character.element} mark={character.nameJp?.slice(0, 2)} className="journey-card__art" />
      <span className="journey-card__accent" aria-hidden="true" />
      <span className="journey-card__text">
        <span className="label chron-gold">{COVERAGE[coverage].label.replace(' Chronicle', '')}</span>
        <span className="subheading">{character.name}</span>
      </span>
    </Link>
  );
}
