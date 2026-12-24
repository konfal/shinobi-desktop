import { useEffect } from 'react';

import { soundtracksAvailable } from '@/features/soundtracks/library';
import { soundtracks, useVisible } from '@/features/soundtracks/player';
import { useUniverse } from '@/universe/store';

import { useUi } from '../app/uiStore';
import type { NavMode } from '../lib/layout';
import { musicShortcut, seekBy, takesText } from '../lib/music';
import { BORUTO_ALL_NAV } from '../boruto/meta';
import { shellUniverse, switchUniverse } from '../boruto/universe';
import { goBack, goForward, navigate } from '../router/router';
import { parseRoute } from '../router/routes';
import { toggleShown } from '../soundtracks/desk';

import { ALL_NAV } from './nav';

/** The Boruto universe is on screen (a Boruto page, or a shared screen opened from Boruto): its own search and its own Ctrl+<n> destinations. */
const inBoruto = () => shellUniverse(parseRoute(window.location.hash), useUniverse.getState().session) === 'boruto';
/** Search in the universe on screen: Naruto's palette, or Boruto's search page. */
function openSearch(toggle: boolean) {
  const ui = useUi.getState();
  if (inBoruto()) { navigate({ name: 'boruto', page: { screen: 'search' } }); return; }
  ui.setPalette(toggle ? !ui.paletteOpen : true);
}

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || takesText(t.tagName, (t as HTMLInputElement).type));

/** A slider, tab or choice reached with the keyboard keeps its arrows. One that was only clicked does not hold them. */
const steering = (t: EventTarget | null) =>
  t instanceof HTMLElement && !!t.closest('input, [role="slider"], [role="separator"], [role="tab"], [role="radio"], [role="listbox"], [role="menu"]');

/**
 * While music plays, the left and right arrows move through the track on every
 * page. Heard before the page itself, because chapters, maps and pictures use
 * the arrows too; they have them back as soon as the music is paused.
 */
function useMusicArrows() {
  useEffect(() => {
    let tabbed = false;
    const onPointer = () => { tabbed = false; };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') tabbed = true;
      const by = seekBy({ key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey, playing: soundtracks.store.getState().intent === 'play', typing: typing(e.target), steering: tabbed && steering(e.target) });
      if (!by) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      soundtracks.seek(soundtracks.progress.getState().position + by);
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('pointerdown', onPointer, true); };
  }, []);
}

/** Application-wide keyboard shortcuts. Listed, and only listed, in ShortcutsDialog. */
export function useShortcuts(navMode: NavMode) {
  useMusicArrows();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A screen that handled the key itself (editor formatting, its own shortcuts) wins.
      if (e.defaultPrevented) return;
      const ui = useUi.getState();
      const mod = e.ctrlKey || e.metaKey;
      if (mod && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(true); return; }
      if (e.key === 'Escape') {
        if (ui.drawerOpen) ui.setDrawer(false);
        return;
      }
      if (ui.paletteOpen || ui.shortcutsOpen) return;
      const music = musicShortcut({ key: e.key, code: e.code, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey, typing: typing(e.target) });
      if (music && soundtracksAvailable(useVisible.getState().tracks, soundtracks.store.getState().universe)) { e.preventDefault(); if (music === 'show') toggleShown(); else soundtracks[music](); return; }
      if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        if (navMode === 'drawer') ui.setDrawer(!ui.drawerOpen); else ui.toggleSidebar();
        return;
      }
      if (mod && e.shiftKey && !e.altKey && e.key.toLowerCase() === 'u') {
        e.preventDefault();
        const route = parseRoute(window.location.hash);
        if (route.name !== 'universe') switchUniverse(inBoruto() ? 'naruto' : 'boruto');
        return;
      }
      if (mod && e.key === ',') { e.preventDefault(); navigate({ name: 'settings' }); return; }
      if (mod && !e.altKey && !e.shiftKey && /^[1-9]$/.test(e.key)) {
        const item = (inBoruto() ? BORUTO_ALL_NAV : ALL_NAV).find((n) => n.digit === Number(e.key));
        if (item) { e.preventDefault(); navigate(item.to); }
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); goBack(); return; }
      if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); goForward(); return; }
      if (typing(e.target) || mod || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); openSearch(false); return; }
      if (e.key === '?') { e.preventDefault(); ui.setShortcuts(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navMode]);
}
