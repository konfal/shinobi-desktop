export interface MusicKey { key: string; code: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean; typing: boolean }

/** Whether keys go into this control as text. A slider or tick box has the keyboard too, but leaves the shortcuts alone. */
export const takesText = (tag: string, type = 'text') =>
  tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && !['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'color'].includes(type));

/** What a key press asks of the music, if anything. Media keys go to the system and arrive through its own controls. */
export function musicShortcut(e: MusicKey): 'toggle' | 'next' | 'previous' | 'show' | null {
  // The letter M, wherever this keyboard has it; by its place only where the letters are not Latin.
  const m = /^m$/i.test(e.key) || (e.code === 'KeyM' && !/^[\x20-\x7e]$/.test(e.key));
  const mod = e.ctrlKey || e.metaKey;
  // It types nothing, so a search box does not hold it back. Browsers keep Ctrl+Shift+M to themselves; Alt+M reaches the page there.
  if (m && (mod ? e.shiftKey && !e.altKey : e.altKey && !e.shiftKey)) return 'show';
  if (e.typing || e.altKey || !mod) return null;
  if (e.code === 'Space' && !e.shiftKey) return 'toggle';
  if (e.shiftKey && e.key === 'ArrowRight') return 'next';
  if (e.shiftKey && e.key === 'ArrowLeft') return 'previous';
  return null;
}

/** Whether the arrow keys are asked to move through the track, and by how many seconds. `steering`: a control reached by keyboard that has its own use for them. */
export function seekBy(e: Pick<MusicKey, 'key' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey' | 'typing'> & { playing: boolean; steering: boolean }): number {
  if (!e.playing || e.typing || e.steering || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return 0;
  return e.key === 'ArrowRight' ? 5 : e.key === 'ArrowLeft' ? -5 : 0;
}
