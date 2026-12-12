import { useId, useState, type ReactNode } from 'react';

import type { ClaimConfidence } from '@/database/battles/schema';
import type { EntityRef } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { SERIES_LABEL, type BattleCard, type PersonView, type RefView } from '@/features/battles/model';

import { Link } from '../../router/router';
import { recordRoute } from '../../router/routes';
import { Art } from '../../ui/Art';
import { Icon } from '../../ui/Icon';

/**
 * Battle Intelligence's visual language on the desktop (phone:
 * src/features/battles/components.tsx and components/content/References.tsx):
 * a vermilion seal rule (戦), two sides divided by an axis, and the shared
 * reader-facing evidence classes. Pictures are fixed-shape covers; text never
 * sits on a face. Everything passed in is already spoiler-filtered by the
 * shared view model (src/features/battles/model.ts).
 */

/* ------------------------------------------------------------------ */
/* Evidence and sources                                                */
/* ------------------------------------------------------------------ */

export type EvidenceLevel = 'confirmed' | 'inferred' | 'interpretation';

/** Same classes, words and colours as the phone's EVIDENCE. */
export const EVIDENCE: Record<EvidenceLevel, { label: string; tone: string; explain: string }> = {
  confirmed: { label: 'Manga confirmed', tone: 'canon', explain: 'shown or stated in the cited chapters.' },
  inferred: { label: 'Inferred from the manga', tone: 'estimate', explain: 'follows directly from what the chapters show, though not said in words.' },
  interpretation: { label: 'Analytical interpretation', tone: 'speculation', explain: 'an editorial reading; others are possible.' },
};

export const EVIDENCE_OF: Record<ClaimConfidence, EvidenceLevel> = {
  explicit: 'confirmed',
  supported: 'inferred',
  interpretation: 'interpretation',
};

export function EvidenceMark({ level }: { level: EvidenceLevel }) {
  const e = EVIDENCE[level];
  return (
    <span className="bi-evidence" data-tone={e.tone}>
      <i className="bi-dot" aria-hidden="true" />
      <span className="caption secondary">{e.label}</span>
    </span>
  );
}

/**
 * The source line under a battle line: its evidence class, the chapters it
 * cites (each opens in the Manga Archive, which applies its own gate) and the
 * episodes that adapt them (metadata only).
 */
export function Sources({ refs, confidence }: { refs: RefView; confidence?: ClaimConfidence }) {
  const eps = refs.episodes;
  if (!confidence && !refs.chapters.length && !eps.length) return null;
  return (
    <div className="bi-sources">
      {confidence ? <EvidenceMark level={EVIDENCE_OF[confidence]} /> : null}
      {refs.chapters.length ? (
        <span className="bi-chapters">
          <span className="caption secondary" aria-hidden="true">Ch.</span>
          {refs.chapters.map((n) => (
            <Link key={n} to={{ name: 'manga-chapter', n }} className="bi-chapter" aria-label={`Chapter ${n}, opens in the Manga Archive`}>{n}</Link>
          ))}
        </span>
      ) : null}
      {eps.length ? (
        <span className="caption muted" aria-label={eps.map((e) => `${SERIES_LABEL[e.series]} episode ${e.episode}`).join(', ')}>
          {`Ep. ${eps.map((e) => e.episode).join(', ')}`}
        </span>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* References                                                          */
/* ------------------------------------------------------------------ */

/**
 * A canonical record. With `to` it opens the record's own page (Back returns
 * here); without it — not reached yet — it is a quiet locked chip, never a
 * link that goes nowhere.
 */
export function EntityChip({ to, label }: { to?: EntityRef; label: string }) {
  if (!to) {
    return (
      <span className="bi-chip" data-locked aria-label={`${label}, not available yet`}>
        <Icon name="lock" size={12} />
        <span className="caption muted">{label}</span>
      </span>
    );
  }
  return (
    <Link to={recordRoute(to)} className="bi-chip" title="Open its archive record">
      <span className="caption">{label}</span>
      <Icon name="arrow" size={12} />
    </Link>
  );
}

/** A wrapping row of entity chips, optionally led by one kanji naming the group (術 techniques). */
export function EntityChips({ items, mark, markLabel }: { items: { key: string; to?: EntityRef; label: string }[]; mark?: string; markLabel?: string }) {
  if (!items.length) return null;
  return (
    <div className="bi-chipgroup" role="group" aria-label={markLabel}>
      {mark ? <span className="jp-small muted bi-chipgroup__mark" aria-hidden="true">{mark}</span> : null}
      <div className="chips">{items.map((x) => <EntityChip key={x.key} to={x.to} label={x.label} />)}</div>
    </div>
  );
}

/** An explanation that unfolds in place: no navigation, so the place on the page is kept. */
export function InsightToggle({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="bi-insight" data-open={open || undefined}>
      <button type="button" className="bi-insight__head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="caption">{label}</span>
        <Icon name="down" size={14} />
      </button>
      {open ? <div id={id} className="bi-insight__body small secondary">{children}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Faces and rows                                                      */
/* ------------------------------------------------------------------ */

export function Kicker({ children, kanji }: { children: string; kanji?: string }) {
  return (
    <span className="bi-kicker">
      <i className="bi-kicker__rule" aria-hidden="true" />
      <span className="label">{children}</span>
      {kanji ? <span className="jp-small muted bi-kicker__kanji">{kanji}</span> : null}
    </span>
  );
}

/** One side's face: the portrait, or a plain plate while their identity is not known to the reader. */
export function Figure({ person, element, size }: { person: PersonView; element: BattleCard['element']; size: number }) {
  const style = { width: size, height: Math.round(size * 1.25) };
  if (person.masked || !person.ref) {
    return (
      <span className="bi-plate" style={{ ...style, borderColor: elements[element].secondary, color: elements[element].secondary }} aria-hidden="true">
        <span className="jp-small" style={{ fontSize: size > 80 ? 30 : 13 }}>面</span>
      </span>
    );
  }
  return (
    <span className="bi-figure" style={style} aria-hidden="true">
      <Art entity={person.ref} placement="portrait" element={element} eager={size > 80} className="bi-figure__art" />
    </span>
  );
}

/** Two sides divided by an axis. Names sit below the pictures, never on them. */
export function Versus({ card, size = 96 }: { card: BattleCard; size?: number }) {
  const side = (people: PersonView[], end: boolean) => (
    <div className="bi-versus__side" data-end={end || undefined}>
      <div className="bi-versus__faces">
        {people.slice(0, 2).map((p) => <Figure key={p.id} person={p} element={card.element} size={people.length > 1 ? Math.round(size * 0.72) : size} />)}
      </div>
      <span className="subheading">{people.map((p) => p.name).join(' & ') || '—'}</span>
    </div>
  );
  return (
    <div className="bi-versus">
      {side(card.sides.a, false)}
      <div className="bi-versus__axis" aria-hidden="true"><i /><span className="jp-small">戦</span><i /></div>
      {side(card.sides.b, true)}
    </div>
  );
}

/** An editor's review, when there is one. Unreviewed work shows nothing: readers judge each line by its evidence class. */
export function ReviewState({ reviewed, label }: { reviewed: boolean; label: string }) {
  if (!reviewed) return null;
  return (
    <span className="bi-review"><i className="bi-dot" data-tone="canon" aria-hidden="true" /><span className="caption muted">{label}</span></span>
  );
}

/** Catalogue row: small faces, title, arc, review state. */
export function BattleRow({ card, note, section }: { card: BattleCard; note?: string; section?: string }) {
  const people = [...card.sides.a.slice(0, 1), ...card.sides.b.slice(0, 1)];
  return (
    <Link to={{ name: 'battle', id: card.id, ...(section ? { section } : {}) }} className="bi-row">
      <span className="bi-row__faces">{people.map((p) => <Figure key={p.id} person={p} element={card.element} size={40} />)}</span>
      <span className="bi-row__text">
        <span className="subheading">{card.title}</span>
        <span className="caption muted">{`${card.series} · ${card.arc}`}</span>
        {note ? <span className="caption bi-row__note">{note}</span> : null}
        <ReviewState reviewed={card.reviewed} label={card.reviewLabel} />
      </span>
      <Icon name="arrow" size={16} />
    </Link>
  );
}

/** "3 more lines sealed until you read further." */
export function Sealed({ count, what = 'line' }: { count: number; what?: string }) {
  if (!count) return null;
  return (
    <p className="bi-sealed caption muted">
      <Icon name="lock" size={14} />
      {`${count} more ${what}${count > 1 ? 's' : ''} sealed until you read further.`}
    </p>
  );
}

export function Block({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="bi-block">
      {title ? <h3 className="label muted">{title}</h3> : null}
      {children}
    </section>
  );
}

export function ranges(ns: number[]): string {
  const s = [...new Set(ns)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const start = s[i]!;
    while (i + 1 < s.length && s[i + 1] === s[i]! + 1) i++;
    out.push(start === s[i] ? `${start}` : `${start}–${s[i]}`);
  }
  return out.join(', ');
}
