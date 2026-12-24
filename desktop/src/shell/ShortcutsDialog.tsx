import { useEffect, useRef } from 'react';

import { useSoundtracksAvailable } from '@/features/soundtracks/player';
import { useUniverse } from '@/universe/store';

import { useUi } from '../app/uiStore';
import { BORUTO_ALL_NAV } from '../boruto/meta';
import { shellUniverse } from '../boruto/universe';
import { modKey, playerKeys } from '../platform/window';
import { useRoute } from '../router/router';

import { ALL_NAV } from './nav';

/** Every keyboard shortcut the desktop actually handles (see useShortcuts). */
export function ShortcutsDialog() {
  const open = useUi((s) => s.shortcutsOpen);
  const setShortcuts = useUi((s) => s.setShortcuts);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const boruto = shellUniverse(useRoute(), useUniverse((s) => s.session)) === 'boruto';
  const music = useSoundtracksAvailable(boruto ? 'boruto' : 'naruto');
  useEffect(() => { if (open) closeBtn.current?.focus(); }, [open]);
  if (!open) return null;
  const m = modKey();
  const rows: [string, string][] = [
    [`${m} K  or  /`, boruto ? 'Search the Boruto universe' : 'Search SHINOBI'],
    [`${m} Shift U`, boruto ? 'Switch to the Naruto universe' : 'Switch to the Boruto universe'],
    [`${m} B`, 'Collapse or expand the sidebar'],
    [`${m} ,`, 'Spoiler protection & settings'],
    ['Alt ←  /  Alt →', 'Back / forward'],
    ...(boruto ? BORUTO_ALL_NAV : ALL_NAV).filter((n) => n.digit).map((n) => [`${m} ${n.digit}`, n.label] as [string, string]),
    ...(music ? [[`${m} Space`, 'Play or pause music'], ['←  /  →', 'Back / forward 5 seconds while music plays'], [`${m} Shift ←  /  ${m} Shift →`, 'Previous / next track'], [playerKeys().join(' '), 'Hide or show the player']] as [string, string][] : []),
    ['?', 'This list'],
    ['Esc', 'Close a dialog or the navigation drawer'],
  ];
  return (
    <div className="overlay" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setShortcuts(false); }}
      onKeyDown={(e) => { if (e.key === 'Escape') setShortcuts(false); }}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title">
        <div className="dialog__head">
          <h2 className="heading" id="shortcuts-title">Keyboard shortcuts</h2>
          <button ref={closeBtn} type="button" className="btn btn--quiet" onClick={() => setShortcuts(false)}>Close</button>
        </div>
        <dl className="shortcut-list">
          {rows.map(([k, v]) => (<div key={k} className="shortcut-list__row"><dt><kbd>{k}</kbd></dt><dd>{v}</dd></div>))}
        </dl>
      </div>
    </div>
  );
}
