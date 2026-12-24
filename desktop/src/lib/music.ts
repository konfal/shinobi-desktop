export interface MusicKey { key: string; code: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean; typing: boolean }

/** Whether keys go into this control as text. A slider or tick box has the keyboard too, but leaves the shortcuts alone. */
export const takesText = (tag: string, type = 'text') =>
  tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && !['range', 'checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'color'].includes(type));

/** What a key press asks of the music, if anything. Media keys go to the system and arrive through its own controls. */
export function musicShortcut(e: MusicKey): 'toggle' | 'next' | 'previous' | 'show' | null {
  if (e.typing || e.altKey || !(e.ctrlKey || e.metaKey)) return null;
  if (e.code === 'Space' && !e.shiftKey) return 'toggle';
  if (e.shiftKey && e.key === 'ArrowRight') return 'next';
  if (e.shiftKey && e.key === 'ArrowLeft') return 'previous';
  if (e.shiftKey && e.code === 'KeyM') return 'show';
  return null;
}
