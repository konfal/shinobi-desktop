import type { ReactNode } from 'react';

/** Playback glyphs, on the SHINOBI icon grid: 24 units, square caps, one weight. The phone draws the same ones. */
const line = { stroke: 'currentColor', strokeWidth: 1.5, fill: 'none', strokeLinecap: 'square', strokeLinejoin: 'miter' } as const;
const GLYPH = {
  play: <path d="M7 4.2v15.6L19.5 12z" fill="currentColor" />,
  pause: <path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor" />,
  next: <><path d="M5 5v14l10.5-7z" fill="currentColor" /><path d="M17.5 5h2v14h-2z" fill="currentColor" /></>,
  previous: <><path d="M19 5v14L8.5 12z" fill="currentColor" /><path d="M4.5 5h2v14h-2z" fill="currentColor" /></>,
  shuffle: <><path d="M3 7h3.5l9 10H20M3 17h3.5l2.6-2.9M12.9 9.9L15.5 7H20" {...line} /><path d="M17.8 4.5L20.5 7l-2.7 2.5M17.8 14.5l2.7 2.5-2.7 2.5" {...line} /></>,
  repeat: <><path d="M4 12V7h15M20 12v5H5" {...line} /><path d="M16.5 4.3L19.3 7l-2.8 2.7M7.5 14.3L4.7 17l2.8 2.7" {...line} /></>,
  repeatOne: <><path d="M4 12V7h15M20 12v5H5" {...line} /><path d="M16.5 4.3L19.3 7l-2.8 2.7M7.5 14.3L4.7 17l2.8 2.7" {...line} /><path d="M10.8 10.6l1.6-1v5.2" {...line} strokeWidth={1.7} /></>,
  heart: <path d="M12 20L4.6 12.4a4.6 4.6 0 010-6.4 4.4 4.4 0 016.3 0L12 7.2l1.1-1.2a4.4 4.4 0 016.3 0 4.6 4.6 0 010 6.4z" {...line} />,
  heartOn: <path d="M12 20L4.6 12.4a4.6 4.6 0 010-6.4 4.4 4.4 0 016.3 0L12 7.2l1.1-1.2a4.4 4.4 0 016.3 0 4.6 4.6 0 010 6.4z" {...line} fill="currentColor" />,
  queue: <><path d="M4 6h16M4 11h16M4 16h8M4 21h8" {...line} /><path d="M15.5 15v6.4l5-3.2z" fill="currentColor" /></>,
  library: <><path d="M4.5 4v16M9 4v16" {...line} /><path d="M13 4.8l3.4-.9 4 15.2-3.4.9z" {...line} /></>,
  volume: <><path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" {...line} /><path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11" {...line} /></>,
  mute: <><path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" {...line} /><path d="M16 9.5l5 5M21 9.5l-5 5" {...line} /></>,
  grip: <path d="M5 9h14M5 15h14" {...line} />,
  down: <path d="M5 9l7 7 7-7" {...line} />,
  up: <path d="M5 15l7-7 7 7" {...line} />,
  close: <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" {...line} />,
  after: <><path d="M4 6h16M4 11h9M4 16h9" {...line} /><path d="M18 12v8M14.5 16.5L18 20l3.5-3.5" {...line} /></>,
  check: <path d="M4.5 12.5l5 5 10-11" {...line} />,
  stop: <path d="M6 6h12v12H6z" {...line} />,
  tuck: <path d="M5 6l7 7 7-7M5 19h14" {...line} />,
  note: <><path d="M9 18V5l11-2v13" {...line} /><circle cx="6" cy="18" r="3" {...line} /><circle cx="17" cy="16" r="3" {...line} /></>,
  locate: <><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" {...line} /><circle cx="12" cy="12" r="5.5" {...line} /><circle cx="12" cy="12" r="1.6" fill="currentColor" /></>,
  replay: <path d="M5 12a7 7 0 107-7H7.5M10.5 2L7.5 5l3 3" {...line} />,
  settings: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" {...line} /><circle cx="15" cy="7" r="2" {...line} /><circle cx="9" cy="17" r="2" {...line} /></>,
  panel: <path d="M3.5 5h17v14h-17zM14.5 5v14" {...line} />,
  fold: <path d="M6 5l7 7-7 7M18 5v14" {...line} />,
  unfold: <path d="M18 5l-7 7 7 7M6 5v14" {...line} />,
  back: <path d="M15 4l-8 8 8 8" {...line} />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" {...line} />,
} satisfies Record<string, ReactNode>;
export type GlyphName = keyof typeof GLYPH;

export function Glyph({ name, size = 22 }: { name: GlyphName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="st-glyph">{GLYPH[name]}</svg>;
}
