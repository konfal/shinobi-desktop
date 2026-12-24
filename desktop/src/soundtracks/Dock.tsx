
import { soundtracks, usePlayer } from '@/features/soundtracks/player';
import { useNotice } from '@/features/soundtracks/ui/state';
import { MARKS } from '@/features/soundtracks/ui/words';

import { playerKeys } from '../platform/window';
import { Link } from '../router/router';

import { hidePlayer, libraryRoute, setDesk, showCurrent, togglePanel, useDesk } from './desk';
import { Glyph } from './glyphs';
import { Art, FavouriteButton, PlayButton, RepeatButton, Seek, ShuffleButton, SkipButton, useMark } from './kit';

/** The player's row under every page: what is playing, its controls, and everything around it. */
export function Dock() {
  const track = usePlayer((s) => s.track);
  const universe = usePlayer((s) => s.universe);
  const volume = usePlayer((s) => s.volume);
  const panel = useDesk((s) => s.panel !== 'closed'), tab = useDesk((s) => s.tab);
  const mark = useMark(track?.id ?? '');
  const notice = useNotice();
  if (!track) return null;
  const turnTo = (v: number) => { soundtracks.setVolume(v); if (v) setDesk({ loud: v }); };
  const mute = () => { if (volume) { setDesk({ loud: volume }); soundtracks.setVolume(0); } else turnTo(useDesk.getState().loud); };
  const queue = panel && tab === 'queue';
  return (
    <section className="dock" aria-label="Music player">
      <div className="dock__track">
        <button type="button" className="dock__art" aria-expanded={panel} aria-label={`${panel ? 'Close' : 'Open'} the listening panel`} data-tip={`${panel ? 'Close' : 'Open'} the listening panel`} onClick={togglePanel}><Art track={track} /></button>
        <span className="dock__said">
          <button type="button" data-tip="Show this track in its list" aria-label={`${track.title}. Show it in its list`} onClick={showCurrent}>{track.title}</button>
          {notice || mark === 'ended' ? <i data-alert={notice ? true : undefined}>{notice?.text ?? MARKS.ended}</i> : <i>{track.artist} · <Link to={libraryRoute(track.universe, track.albumId)}>{track.album}</Link></i>}
        </span>
        <FavouriteButton track={track} size={19} />
      </div>
      <div className="dock__centre">
        <div className="dock__buttons"><ShuffleButton size={19} /><SkipButton to="previous" size={22} /><PlayButton size={20} className="dock__play" /><SkipButton to="next" size={22} /><RepeatButton size={19} /></div>
        <Seek />
      </div>
      <div className="dock__side">
        <Link to={libraryRoute(universe)} className="st-btn dock__library" aria-label="Soundtrack library" data-tip="Soundtrack library"><Glyph name="library" size={19} /></Link>
        <button type="button" className="st-btn" aria-label="Up next" data-tip="Up next" aria-pressed={queue} onClick={() => setDesk(queue ? { panel: 'closed' } : { panel: panel ? useDesk.getState().panel : 'expanded', tab: 'queue' })}><Glyph name="queue" size={19} /></button>
        <span className="dock__sound">
          <button type="button" className="st-btn" aria-label={volume ? 'Mute' : 'Unmute'} data-tip={volume ? 'Mute' : 'Unmute'} onClick={mute}><Glyph name={volume ? 'volume' : 'mute'} size={19} /></button>
          <input className="dock__volume" type="range" min={0} max={1} step={0.02} value={volume} aria-label="Volume" aria-valuetext={`${Math.round(volume * 100)} percent`} data-tip={`Volume ${Math.round(volume * 100)}%`} style={{ backgroundSize: `${volume * 100}% 4px, 100% 4px` }} onChange={(e) => turnTo(Number(e.target.value))} />
        </span>
        <button type="button" className="st-btn" aria-label="Hide player. The music goes on" data-tip={`Hide player (${playerKeys().join('+')})`} onClick={hidePlayer}><Glyph name="tuck" size={19} /></button>
      </div>
    </section>
  );
}
