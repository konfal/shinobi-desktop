import { usePlayer } from '@/features/soundtracks/player';

import { playerKeys } from '../platform/window';

import { toggleShown, useDockAway, useDockShown } from './desk';
import { Glyph } from './glyphs';
import { Equaliser } from './kit';

/** In the page bar for as long as there is a player: puts it away, and, spelled out, brings it back. */
export function MusicButton() {
  const shown = useDockShown(), away = useDockAway();
  const sounding = usePlayer((s) => s.status === 'playing');
  const title = usePlayer((s) => s.track?.title);
  if (!shown && !away) return null;
  const label = `${away ? 'Show' : 'Hide'} player. ${sounding ? 'Playing' : 'Paused'}: ${title}`;
  return (
    <button type="button" className="icon-btn st-top" data-away={away || undefined} aria-pressed={shown} aria-label={label} data-tip={`${label} (${playerKeys().join('+')})`} onClick={toggleShown}>
      {sounding ? <Equaliser on size={15} /> : <Glyph name="note" size={18} />}{away ? <span>Show player</span> : null}
    </button>
  );
}
