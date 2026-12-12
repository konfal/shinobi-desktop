import type { ReactNode } from 'react';

import { Link } from '../../router/router';
import type { Route } from '../../router/routes';
import { Icon } from '../../ui/Icon';

import { Emblem } from './Celestial';

/**
 * The Boruto universe's controls on the desktop (phone: src/boruto/ui/Controls.tsx),
 * in Celestial Futurism (design/boruto.css). Pointer and keyboard states are
 * the desktop's own; the hierarchy and the wording are the phone's.
 */

type Action = { label: string; to: Route } | { label: string; onClick: () => void };

/** Editorial section header: a mono index, a rule, a kanji, the title and an optional action. */
export function SectionHeader({ index, title, kanji, action, id, level = 2, lead }: {
  index?: string; title: string; kanji?: string; action?: Action; id?: string; level?: 2 | 3; lead?: ReactNode;
}) {
  const H = level === 2 ? 'h2' : 'h3';
  return (
    <div className="b-section">
      <div className="b-section__text">
        {index || kanji ? (
          <div className="b-section__meta" aria-hidden="true">
            {index ? <span className="b-mono b-accent">{index}</span> : null}
            <span className="b-section__rule" />
            {kanji ? <span className="b-jp-sm b-faint">{kanji}</span> : null}
          </div>
        ) : null}
        <H className="b-heading" id={id}>{title}</H>
        {lead ? <p className="b-small b-muted b-section__lead">{lead}</p> : null}
      </div>
      {action ? <ActionLink action={action} context={title} /> : null}
    </div>
  );
}

export function ActionLink({ action, context }: { action: Action; context?: string }) {
  const label = context ? `${action.label}: ${context}` : action.label;
  if ('to' in action) {
    return <Link to={action.to} className="b-action" aria-label={label}><span>{action.label}</span><Icon name="arrow" size={14} /></Link>;
  }
  return <button type="button" className="b-action" onClick={action.onClick} aria-label={label}><span>{action.label}</span><Icon name="arrow" size={14} /></button>;
}

/** Filter chip (phone: Chip): a toggle, with an optional count. */
export function Chip({ label, selected, onClick, count }: { label: string; selected: boolean; onClick: () => void; count?: number }) {
  return (
    <button type="button" className="b-chip" aria-pressed={selected} onClick={onClick}>
      <span>{label}</span>
      {count !== undefined ? <span className="b-chip__count">{count}</span> : null}
    </button>
  );
}

/** Mono metadata tag, e.g. "DŌJUTSU" or "MANGA · ANIME". */
export function MonoTag({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'accent' | 'warning' }) {
  return <span className="b-tag" data-tone={tone}>{children}</span>;
}

/** A structured technical panel: card gradient, hairline border. */
export function Panel({ children, glow, className, as: As = 'div', ...rest }: { children: ReactNode; glow?: boolean; className?: string; as?: 'div' | 'section' | 'aside' } & React.HTMLAttributes<HTMLElement>) {
  return <As className={['b-panel', className].filter(Boolean).join(' ')} data-glow={glow || undefined} {...rest}>{children}</As>;
}

/**
 * A spoiler-locked preview. Never the entry's name, picture or text: only
 * that something lies ahead, and where it unlocks.
 */
export function LockedCard({ hint, compact }: { hint: string; compact?: boolean }) {
  return (
    <div className="b-locked" data-compact={compact || undefined} role="img" aria-label={`Locked by spoiler protection.${hint ? ` Unlocks at ${hint}.` : ''}`}>
      <Emblem shape="diamond" opacity={0.5} className="b-locked__emblem" />
      <span className="b-locked__kanji" aria-hidden="true">秘</span>
      <span className="b-locked__row" aria-hidden="true"><Icon name="lock" size={12} /><span className="b-mono-sm">Spoiler</span></span>
      {hint && !compact ? <span className="b-mono-sm b-faint b-locked__hint" aria-hidden="true">{hint}</span> : null}
    </div>
  );
}

/** Empty state: a quiet kanji, a sentence and an optional action. */
export function BEmpty({ kanji = '空', title, body, action }: { kanji?: string; title: string; body: ReactNode; action?: Action }) {
  return (
    <div className="b-empty">
      <span className="b-empty__mark" aria-hidden="true"><Emblem shape="rings" opacity={0.7} /><span>{kanji}</span></span>
      <h3 className="b-subheading">{title}</h3>
      <p className="b-small b-muted">{body}</p>
      {action ? <BLinkButton action={action} variant="ghost" /> : null}
    </div>
  );
}

/** Primary: lit outline with a soft inner glow. Ghost: hairline, for secondary actions. */
export function BLinkButton({ action, variant = 'primary', icon = 'arrow' }: { action: Action; variant?: 'primary' | 'ghost'; icon?: 'arrow' | 'back' | 'search' | 'eye' | 'lock' }) {
  const body = <><span>{action.label}</span><Icon name={icon} size={16} /></>;
  if ('to' in action) return <Link to={action.to} className="b-btn" data-variant={variant}>{body}</Link>;
  return <button type="button" className="b-btn" data-variant={variant} onClick={action.onClick}>{body}</button>;
}

/** The page heading block every Boruto screen opens with. */
export function PageHead({ eyebrow, title, kanji, lead, children }: { eyebrow?: string; title: string; kanji?: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="b-pagehead">
      {eyebrow || kanji ? (
        <div className="b-section__meta">
          {eyebrow ? <span className="b-mono b-accent">{eyebrow}</span> : null}
          <span className="b-section__rule" aria-hidden="true" />
          {kanji ? <span className="b-jp-sm b-faint" aria-hidden="true">{kanji}</span> : null}
        </div>
      ) : null}
      <h1 className="b-title">{title}</h1>
      {lead ? <p className="b-body b-ice b-pagehead__lead">{lead}</p> : null}
      {children}
    </header>
  );
}
