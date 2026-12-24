import { useEffect, useRef, useState } from 'react';

import { soundtracks, usePlayer } from '@/features/soundtracks/player';

import { hidePlayer, showPlayer } from './desk';
import { Glyph } from './glyphs';

function Switch({ on, label, note, set }: { on: boolean; label: string; note: string; set: (on: boolean) => void }) {
  return <button type="button" role="switch" aria-checked={on} className="st-switch" onClick={() => set(!on)}><span><b>{label}</b><i>{note}</i></span><em aria-hidden="true" /></button>;
}

/** The few choices this feature has, where they are used. */
export function MusicSettings() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const autoNext = usePlayer((s) => s.autoNext), hidden = usePlayer((s) => s.hidden);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); setOpen(false); box.current?.querySelector('button')?.focus(); } };
    window.addEventListener('pointerdown', away); window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('pointerdown', away); window.removeEventListener('keydown', key, true); };
  }, [open]);
  return (
    <div className="st-settings" ref={box}>
      <button type="button" className="st-btn" aria-expanded={open} aria-label="Soundtrack settings" data-tip="Soundtrack settings" onClick={() => setOpen(!open)}><Glyph name="settings" size={19} /></button>
      {open ? (
        <div className="st-settings__sheet" role="group" aria-label="Soundtrack settings">
          <h3>Playback</h3>
          <Switch on={autoNext} label="Automatic next track" note="Continue listening when the current soundtrack ends. Off, nothing starts by itself, not even a repeat." set={soundtracks.setAutoNext} />
          <h3>Appearance</h3>
          <Switch on={!hidden} label="Show the player" note="Hiding it never stops the music. Show player, at the top right of the window, brings it back." set={(on) => (on ? showPlayer() : hidePlayer())} />
          <h3>Two worlds</h3>
          <p>Naruto and Boruto each keep their own track, place and queue. Moving between them fades one out and picks the other up where you left it.</p>
        </div>
      ) : null}
    </div>
  );
}
