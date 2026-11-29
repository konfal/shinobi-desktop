import type { ReactNode } from 'react';

/** "LOCATION — LAND OF FIRE": hairline rule + spaced uppercase label (mobile EditorialLabel). */
export function EditorialLabel({ children, accent }: { children: ReactNode; accent?: string }) {
  return (
    <span className="ed-label" style={accent ? { color: accent } : undefined}>
      <span className="ed-label__rule" aria-hidden="true" />
      {children}
    </span>
  );
}

/** Section introduction with an index and kanji counter-mark (mobile SectionHeader). */
export function SectionHeader({ index, kanji, title, caption, action, id }: {
  index?: string; kanji?: string; title: string; caption?: ReactNode; action?: ReactNode; id?: string;
}) {
  return (
    <header className="section-head">
      <div className="section-head__meta">
        {index ? <span className="label muted">{index}</span> : null}
        {kanji ? <span className="jp-small muted">{kanji}</span> : null}
      </div>
      <div className="section-head__row">
        <div className="section-head__text">
          <h2 className="heading" id={id}>{title}</h2>
          {caption ? <p className="small secondary">{caption}</p> : null}
        </div>
        {action ? <div className="section-head__action">{action}</div> : null}
      </div>
    </header>
  );
}

export function Chip({ children, tone }: { children: ReactNode; tone?: 'accent' | 'canon' | 'estimate' | 'seal' }) {
  return <span className="chip" data-tone={tone}>{children}</span>;
}

/** The vermilion hanko mark, used sparingly (ranks, the brand). */
export function Seal({ children, size = 'md' }: { children: ReactNode; size?: 'sm' | 'md' | 'lg' }) {
  return <span className="seal" data-size={size}>{children}</span>;
}
