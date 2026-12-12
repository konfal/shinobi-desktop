import type { ReactNode } from 'react';

/** Waiting for something real (fonts, cached content). Never a fake progress bar. */
export function LoadingState({ label = 'Loading', kanji = '忍' }: { label?: string; kanji?: string }) {
  return (
    <div className="state state--loading" role="status" aria-live="polite">
      <span className="state__kanji state__kanji--pulse" aria-hidden="true">{kanji}</span>
      <span className="label muted">{label}</span>
    </div>
  );
}

/** `page`: the state is the whole screen (nothing to show at all), so its title is the page's h1. */
export function EmptyState({ kanji = '空', title, children, action, page }: { kanji?: string; title: string; children?: ReactNode; action?: ReactNode; page?: boolean }) {
  const Heading = page ? 'h1' : 'h3';
  return (
    <div className="state state--empty">
      <span className="state__kanji" aria-hidden="true">{kanji}</span>
      <Heading className="subheading">{title}</Heading>
      {children ? <div className="small secondary state__body">{children}</div> : null}
      {action ? <div className="state__action">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', detail, action }: { title?: string; detail?: string; action?: ReactNode }) {
  return (
    <div className="state state--error" role="alert">
      <span className="state__kanji state__kanji--seal" aria-hidden="true">誤</span>
      <h3 className="subheading">{title}</h3>
      <p className="small secondary state__body">This part of SHINOBI hit an unexpected error. Your saved entries and progress are safe.</p>
      {detail && import.meta.env.DEV ? <pre className="state__detail">{detail}</pre> : null}
      {action ? <div className="state__action">{action}</div> : null}
    </div>
  );
}

/** Placeholder blocks while a layout's content is computed. */
export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="skeleton" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => <span key={i} className="skeleton__line" style={{ width: `${92 - i * 14}%` }} />)}
    </div>
  );
}
