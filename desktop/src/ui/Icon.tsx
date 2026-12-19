import type { CSSProperties } from 'react';

/**
 * SHINOBI outline icon set for the desktop DOM: one stroke weight, square
 * caps, 24-unit grid. The glyphs are a direct port of the mobile set
 * (src/components/ui/Icon.tsx, react-native-svg) to plain SVG — same paths,
 * so iconography matches across platforms. `menu` and `forward` are the only
 * desktop additions, drawn on the same grid.
 */
export type IconName =
  | 'news' | 'calendar' | 'bell'
  | 'home' | 'explore' | 'archives' | 'battle' | 'academy' | 'profile'
  | 'search' | 'back' | 'arrow' | 'close' | 'bookmark' | 'bookmarkFilled'
  | 'info' | 'lock' | 'eye' | 'clock' | 'spark'
  | 'journal' | 'plus' | 'trash' | 'image' | 'link' | 'undo' | 'redo' | 'up' | 'down' | 'more' | 'check' | 'pin'
  | 'share' | 'copy' | 'folder' | 'note' | 'history' | 'split' | 'merge' | 'outline' | 'panel'
  | 'menu' | 'forward' | 'settings';

interface IconProps {
  name: IconName;
  size?: number;
  /** Defaults to the current text colour. */
  tint?: string;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}

export function Icon({ name, size = 20, tint = 'currentColor', strokeWidth = 1.5, className, style }: IconProps) {
  const p = { stroke: tint, strokeWidth, fill: 'none', strokeLinecap: 'square' as const, strokeLinejoin: 'miter' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className} style={{ flex: 'none', ...style }}>
      {glyph(name, p, tint)}
    </svg>
  );
}

type P = { stroke: string; strokeWidth: number; fill: string; strokeLinecap: 'square'; strokeLinejoin: 'miter' };

function glyph(name: IconName, p: P, tint: string) {
  switch (name) {
    case 'news':
      return <path {...p} d="M5 5h16v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9h3m0-4v12M9 9h4v4H9zM16 9h2m-2 4h2m-9 3h9" />;
    case 'calendar':
      return <path {...p} d="M3 5h18v16H3zM3 10h18M8 3v4m8-4v4" />;
    case 'bell':
      return <path {...p} d="M4 17q2-3 2-8a6 6 0 0 1 12 0q0 5 2 8zM10 20q2 3 4 0" />;
    case 'home': // torii-like gate
      return (<>
        <path d="M3 6.5h18" {...p} />
        <path d="M5 10h14" {...p} />
        <line x1="7" y1="6.5" x2="7" y2="21" {...p} />
        <line x1="17" y1="6.5" x2="17" y2="21" {...p} />
        <path d="M4 3.5h16" {...p} />
      </>);
    case 'explore': // compass diamond
      return (<>
        <circle cx="12" cy="12" r="9" {...p} />
        <path d="M12 5.5l2.2 6.5L12 18.5 9.8 12z" {...p} />
      </>);
    case 'archives': // record drawers
      return (<>
        <rect x="4" y="3.5" width="16" height="17" {...p} />
        <line x1="4" y1="9.2" x2="20" y2="9.2" {...p} />
        <line x1="4" y1="14.8" x2="20" y2="14.8" {...p} />
        <line x1="10" y1="6.4" x2="14" y2="6.4" {...p} />
        <line x1="10" y1="12" x2="14" y2="12" {...p} />
        <line x1="10" y1="17.6" x2="14" y2="17.6" {...p} />
      </>);
    case 'battle': // crossed kunai
      return (<>
        <path d="M4 4l10 10" {...p} />
        <path d="M20 4L10 14" {...p} />
        <path d="M6.5 15.5l2 2-3 3-2-2z" {...p} />
        <path d="M17.5 15.5l-2 2 3 3 2-2z" {...p} />
      </>);
    case 'academy': // scroll
      return (<>
        <rect x="5" y="4" width="14" height="16" {...p} />
        <line x1="3" y1="4" x2="21" y2="4" {...p} />
        <line x1="3" y1="20" x2="21" y2="20" {...p} />
        <line x1="9" y1="9" x2="15" y2="9" {...p} />
        <line x1="9" y1="13" x2="15" y2="13" {...p} />
      </>);
    case 'profile':
      return (<>
        <circle cx="12" cy="8.5" r="4" {...p} />
        <path d="M4.5 20.5c1.4-3.6 4.2-5.5 7.5-5.5s6.1 1.9 7.5 5.5" {...p} />
      </>);
    case 'search':
      return (<>
        <circle cx="10.5" cy="10.5" r="6.5" {...p} />
        <line x1="15.5" y1="15.5" x2="20.5" y2="20.5" {...p} />
      </>);
    case 'back':
      return <polyline points="15,4 7,12 15,20" {...p} />;
    case 'arrow':
      return (<>
        <line x1="4" y1="12" x2="19" y2="12" {...p} />
        <polyline points="13,6 19,12 13,18" {...p} />
      </>);
    case 'close':
      return (<>
        <line x1="5.5" y1="5.5" x2="18.5" y2="18.5" {...p} />
        <line x1="18.5" y1="5.5" x2="5.5" y2="18.5" {...p} />
      </>);
    case 'bookmark':
      return <path d="M6 3.5h12v17l-6-4.5-6 4.5z" {...p} />;
    case 'bookmarkFilled':
      return <path d="M6 3.5h12v17l-6-4.5-6 4.5z" {...p} fill={tint} />;
    case 'info':
      return (<>
        <circle cx="12" cy="12" r="9" {...p} />
        <line x1="12" y1="11" x2="12" y2="17" {...p} />
        <line x1="12" y1="7.5" x2="12" y2="8" {...p} />
      </>);
    case 'lock':
      return (<>
        <rect x="5" y="10.5" width="14" height="10" {...p} />
        <path d="M8 10.5V7.5a4 4 0 018 0v3" {...p} />
      </>);
    case 'eye':
      return (<>
        <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" {...p} />
        <circle cx="12" cy="12" r="3" {...p} />
      </>);
    case 'clock':
      return (<>
        <circle cx="12" cy="12" r="9" {...p} />
        <polyline points="12,7 12,12 15.5,14" {...p} />
      </>);
    case 'spark':
      return <path d="M12 2.5l2 7.5 7.5 2-7.5 2-2 7.5-2-7.5-7.5-2 7.5-2z" {...p} />;
    case 'journal': // bound notebook with a brush stroke
      return (<>
        <rect x="5" y="3.5" width="14" height="17" {...p} />
        <line x1="8" y1="3.5" x2="8" y2="20.5" {...p} />
        <path d="M11 9h5M11 12.5h5" {...p} />
      </>);
    case 'plus':
      return (<><line x1="12" y1="5" x2="12" y2="19" {...p} /><line x1="5" y1="12" x2="19" y2="12" {...p} /></>);
    case 'trash':
      return (<>
        <path d="M4.5 6.5h15" {...p} />
        <path d="M9 6.5V4h6v2.5" {...p} />
        <path d="M6.5 6.5l1 14h9l1-14" {...p} />
      </>);
    case 'image':
      return (<>
        <rect x="3.5" y="5" width="17" height="14" {...p} />
        <circle cx="9" cy="10" r="1.5" {...p} />
        <polyline points="3.5,17 9.5,12.5 13.5,15.5 16,13.5 20.5,17" {...p} />
      </>);
    case 'link':
      return (<>
        <path d="M10 14l4-4" {...p} />
        <path d="M8.5 11.5l-2 2a3 3 0 004.2 4.2l2-2" {...p} />
        <path d="M15.5 12.5l2-2a3 3 0 00-4.2-4.2l-2 2" {...p} />
      </>);
    case 'undo':
      return (<><polyline points="8,5 4,9 8,13" {...p} /><path d="M4 9h10a5.5 5.5 0 010 11H9" {...p} /></>);
    case 'redo':
      return (<><polyline points="16,5 20,9 16,13" {...p} /><path d="M20 9H10a5.5 5.5 0 000 11h5" {...p} /></>);
    case 'up':
      return <polyline points="5,15 12,8 19,15" {...p} />;
    case 'down':
      return <polyline points="5,9 12,16 19,9" {...p} />;
    case 'more':
      return (<><circle cx="5.5" cy="12" r="1" {...p} /><circle cx="12" cy="12" r="1" {...p} /><circle cx="18.5" cy="12" r="1" {...p} /></>);
    case 'check':
      return <polyline points="4.5,12.5 9.5,17.5 19.5,6.5" {...p} />;
    case 'pin': // a seal mark
      return (<><path d="M9 3.5h6l-1 6 3 3.5H7l3-3.5z" {...p} /><line x1="12" y1="13" x2="12" y2="20.5" {...p} /></>);
    case 'share':
      return (<>
        <polyline points="8,8 12,4 16,8" {...p} />
        <line x1="12" y1="4" x2="12" y2="15" {...p} />
        <path d="M5 12v8.5h14V12" {...p} />
      </>);
    case 'copy':
      return (<><rect x="8.5" y="8.5" width="11.5" height="12" {...p} /><path d="M15.5 8.5V4H4v12.5h4.5" {...p} /></>);
    case 'folder':
      return <path d="M3.5 6.5h6l2 2.5h9v10.5h-17z" {...p} />;
    case 'note':
      return (<><path d="M5 3.5h10l4 4v13H5z" {...p} /><path d="M15 3.5v4h4" {...p} /><line x1="8" y1="12" x2="16" y2="12" {...p} /><line x1="8" y1="15.5" x2="14" y2="15.5" {...p} /></>);
    case 'history':
      return (<><path d="M4 12a8 8 0 102.4-5.7" {...p} /><polyline points="4,4 4,8 8,8" {...p} /><polyline points="12,8 12,12 15,14" {...p} /></>);
    case 'split':
      return (<><rect x="4" y="3.5" width="16" height="6.5" {...p} /><rect x="4" y="14" width="16" height="6.5" {...p} /></>);
    case 'merge':
      return (<><rect x="4" y="4" width="16" height="16" {...p} /><line x1="4" y1="12" x2="20" y2="12" strokeDasharray="2 2" {...p} /></>);
    case 'outline':
      return (<><line x1="4" y1="6" x2="20" y2="6" {...p} /><line x1="8" y1="12" x2="20" y2="12" {...p} /><line x1="8" y1="18" x2="20" y2="18" {...p} /></>);
    case 'settings':
      return (<>
        <circle cx="12" cy="12" r="3" {...p} />
        <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" {...p} />
        <circle cx="12" cy="12" r="6.5" {...p} />
      </>);
    case 'panel':
      return (<><rect x="3.5" y="4" width="17" height="16" {...p} /><line x1="14" y1="4" x2="14" y2="20" {...p} /></>);
    case 'menu':
      return (<><Line3 p={p} y={6} /><Line3 p={p} y={12} /><Line3 p={p} y={18} /></>);
    case 'forward':
      return <polyline points="9,4 17,12 9,20" {...p} />;
  }
}

function Line3({ p, y }: { p: P; y: number }) {
  return <line x1="4" y1={y} x2="20" y2={y} {...p} />;
}
