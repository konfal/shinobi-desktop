import type { ReactNode } from 'react';

import { coverImage } from '@/database/repository';
import type { ArchiveEntry, ClaimBasis, EntityRef } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { CATEGORY, CERTAINTY, DATING, historyOf, ROLE, type HistoryCategory } from '@/features/timeline/engine/history';
import { LEVELS, type MasteryLevel } from '@/features/timeline/learning/mastery';
import { useUser } from '@/store/user';

import { elementStyle } from '../../design/theme';
import { Link } from '../../router/router';
import { Art } from '../../ui/Art';
import { SectionHeader } from '../../ui/Editorial';
import { Icon } from '../../ui/Icon';

/**
 * Small, consistent marks for the Living Timeline (ports of the mobile
 * timeline components). Each carries its meaning in shape and text as well
 * as colour.
 */

export const NUMERALS = ['壱', '弐', '参', '肆', '伍', '陸', '漆', '捌', '玖', '拾', '拾壱', '拾弐', '拾参'];

export function CategoryMark({ category, compact = false, tint }: { category?: HistoryCategory; compact?: boolean; tint?: string }) {
  if (!category) return null;
  const c = CATEGORY[category];
  return (
    <span className="cat-mark" style={tint ? { color: tint } : undefined} aria-label={`Category: ${c.label}`} title={compact ? c.label : undefined}>
      <span className="cat-mark__seal" aria-hidden="true">{c.mark}</span>
      {compact ? null : <span className="cat-mark__label">{c.label}</span>}
    </span>
  );
}

type Certainty = keyof typeof CERTAINTY;

/** Filled = established order, ring = approximate, dashed ring = uncertain. Major events are larger. */
export function CertaintyNode({ certainty, major }: { certainty: Certainty; major?: boolean }) {
  const size = major ? 16 : 12;
  const r = size / 2 - 1.5;
  return (
    <svg className="cert-node" data-certainty={certainty} width={size} height={size} role="img" aria-label={CERTAINTY[certainty].label}>
      <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={2} strokeDasharray={certainty === 'uncertain' ? '2.5 2' : undefined} />
    </svg>
  );
}

/** How an event is dated, in words — never a made-up year. */
export function DatingChip({ event }: { event: ArchiveEntry }) {
  const c = event.chronology;
  if (!c) return null;
  return (
    <span className="dating-chip" data-certainty={c.certainty} title={CERTAINTY[c.certainty].label}>
      <CertaintyNode certainty={c.certainty} />
      {c.dating ? DATING[c.dating] : CERTAINTY[c.certainty].short}
    </span>
  );
}

const BASIS: Record<ClaimBasis, string> = { canon: 'Shown in the story', inference: 'Inferred', interpretation: 'Interpretation', disputed: 'Disputed' };

/** Whether a claim is shown on the page, read from it, or an interpretation. */
export function BasisTag({ basis }: { basis: ClaimBasis }) {
  return (
    <span className="basis-tag" data-basis={basis}>
      <svg width={9} height={9} aria-hidden="true">
        {basis === 'canon' ? <circle cx={4.5} cy={4.5} r={3.5} fill="currentColor" /> : null}
        {basis === 'inference' ? <><circle cx={4.5} cy={4.5} r={3.5} stroke="currentColor" strokeWidth={1.2} fill="none" /><path d="M4.5 1 A3.5 3.5 0 0 1 4.5 8 Z" fill="currentColor" /></> : null}
        {basis === 'interpretation' ? <circle cx={4.5} cy={4.5} r={3.5} stroke="currentColor" strokeWidth={1.2} fill="none" /> : null}
        {basis === 'disputed' ? <path d="M1.5 1.5 L7.5 7.5 M7.5 1.5 L1.5 7.5" stroke="currentColor" strokeWidth={1.4} /> : null}
      </svg>
      {BASIS[basis]}
    </span>
  );
}

/** Mastery level: a five-step bar plus its name. */
export function LevelBadge({ level, compact = false }: { level: MasteryLevel; compact?: boolean }) {
  const i = LEVELS.findIndex((l) => l.key === level);
  return (
    <span className="level-badge" data-level={level} aria-label={`Mastery: ${LEVELS[i].label}`}>
      <span className="level-badge__steps" aria-hidden="true">
        {LEVELS.slice(1).map((l, j) => <i key={l.key} data-on={j < i || undefined} />)}
      </span>
      {compact ? null : <span className="caption">{LEVELS[i].label}</span>}
    </span>
  );
}

/**
 * An era's cover: approved artwork when revealed, otherwise the era's
 * designed scenery with a vermilion kanji seal (never stamped over real art).
 */
export function EraCover({ era, className, eager, children }: { era: ArchiveEntry; className?: string; eager?: boolean; children?: ReactNode }) {
  const progress = useUser((s) => s.progress);
  const ref: EntityRef = { kind: 'era', id: era.id };
  const hasArt = !!coverImage(ref, 'hero', progress);
  return (
    <div className={['era-cover', className].filter(Boolean).join(' ')} style={elementStyle(era.element)}>
      <Art entity={ref} placement="hero" element={era.element} className="era-cover__art" eager={eager} credit={hasArt} />
      {!hasArt && era.period ? <span className="era-cover__seal" aria-hidden="true">{era.period.kanji}</span> : null}
      <span className="era-cover__veil" aria-hidden="true" />
      <span className="era-cover__edge" aria-hidden="true" />
      {children}
    </div>
  );
}

/** Says that something is withheld — never what. */
export function Withheld({ count, what = 'passage' }: { count: number; what?: string }) {
  if (!count) return null;
  return (
    <p className="withheld">
      <Icon name="lock" size={14} />
      {`${count} more ${what}${count === 1 ? '' : 's'} beyond your spoiler setting`}
    </p>
  );
}

/** A reading section with its editorial index and kanji, and a note when passages are withheld. */
export function ReadingSection({ id, index, title, kanji, hidden = 0, caption, children }: {
  id?: string; index?: string; title: string; kanji?: string; hidden?: number; caption?: string; children: ReactNode;
}) {
  return (
    <section className="reading-section" id={id}>
      <div className="reading-section__meta">
        {index ? <span className="label muted">{index}</span> : null}
        {kanji ? <span className="jp-small muted">{kanji}</span> : null}
      </div>
      <h2 className="heading">{title}</h2>
      {caption ? <p className="small secondary">{caption}</p> : null}
      <div className="reading-section__body">{children}</div>
      <Withheld count={hidden} />
    </section>
  );
}

export function Paras({ items, lead = false }: { items: string[]; lead?: boolean }) {
  return <>{items.map((p, i) => <p key={i} className={lead && i === 0 ? 'reading-lead' : 'reading-para'}>{p}</p>)}</>;
}

/** Editorial layer marker: I · Overview, II · The full account, III · Further context. */
export function LayerMark({ numeral, label, note }: { numeral: string; label: string; note: string }) {
  return (
    <div className="layer-mark">
      <span className="layer-mark__rule" aria-hidden="true" />
      <span className="label">{`${numeral} · ${label}`}</span>
      <span className="caption muted">{note}</span>
    </div>
  );
}

export const eraTint = (era: { element: ArchiveEntry['element'] }) => elements[era.element].secondary;

/**
 * "In history": the events a record takes part in, in order — the way into
 * the Living Timeline from any profile. Renders nothing when there is none.
 */
export function HistoryLinks({ entity, limit = 6 }: { entity: EntityRef; limit?: number }) {
  const progress = useUser((s) => s.progress);
  const items = historyOf(entity, progress);
  if (!items.length) return null;
  return (
    <section className="history-links">
      <SectionHeader kanji="歴史" title="In history" caption="Events this record takes part in, in the order they happened." />
      <div className="history-links__list">
        {items.slice(0, limit).map(({ event, role, note }) => (
          <Link key={event.id} to={{ name: 'timeline-event', id: event.id }} className="history-link">
            <CertaintyNode certainty={event.chronology?.certainty ?? 'uncertain'} major={event.history?.scale === 'major'} />
            <span className="history-link__text">
              <span className="bodyStrong">{event.name}</span>
              <span className="caption secondary">{role ? `${ROLE[role]}${note ? ` — ${note}` : ''}` : event.tagline}</span>
            </span>
            <Icon name="arrow" size={14} />
          </Link>
        ))}
      </div>
      <div className="row-actions">
        <Link to={{ name: 'timeline-explore', entity }} className="label accent-link">{items.length > limit ? `All ${items.length} on the timeline` : 'On the timeline'}</Link>
        <Link to={{ name: 'timeline-connections', focus: entity }} className="label accent-link">Connections</Link>
      </div>
    </section>
  );
}
