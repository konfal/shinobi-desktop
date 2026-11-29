import { useEffect } from 'react';

import { useUi } from '../app/uiStore';
import type { NavMode } from '../lib/layout';
import { goBack, goForward, navigate } from '../router/router';

import { ALL_NAV } from './nav';

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

/** Application-wide keyboard shortcuts. Listed, and only listed, in ShortcutsDialog. */
export function useShortcuts(navMode: NavMode) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A screen that handled the key itself (editor formatting, its own shortcuts) wins.
      if (e.defaultPrevented) return;
      const ui = useUi.getState();
      const mod = e.ctrlKey || e.metaKey;
      if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); ui.setPalette(!ui.paletteOpen); return; }
      if (e.key === 'Escape') {
        if (ui.drawerOpen) ui.setDrawer(false);
        return;
      }
      if (ui.paletteOpen || ui.shortcutsOpen) return;
      if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        if (navMode === 'drawer') ui.setDrawer(!ui.drawerOpen); else ui.toggleSidebar();
        return;
      }
      if (mod && e.key === ',') { e.preventDefault(); navigate({ name: 'settings' }); return; }
      if (mod && !e.altKey && !e.shiftKey && /^[1-9]$/.test(e.key)) {
        const item = ALL_NAV.find((n) => n.digit === Number(e.key));
        if (item) { e.preventDefault(); navigate(item.to); }
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); goBack(); return; }
      if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); goForward(); return; }
      if (typing(e.target) || mod || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); ui.setPalette(true); return; }
      if (e.key === '?') { e.preventDefault(); ui.setShortcuts(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navMode]);
}
