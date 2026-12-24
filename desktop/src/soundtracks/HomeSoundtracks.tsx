import type { CSSProperties } from 'react';

import type { Album } from '@/features/soundtracks/catalogue/schema';
import type { Universe } from '@/features/soundtracks/core/types';
import { usePlayer } from '@/features/soundtracks/player';
import { homeWords, pressHome, useCount, useHomeMusic } from '@/features/soundtracks/ui/homeState';
import { tintOf } from '@/features/soundtracks/ui/sleeve';

import { SectionHeader as BorutoHeading } from '../boruto/ui/Kit';
import { Link } from '../router/router';
import { SectionHeader } from '../ui/Editorial';

import { libraryRoute, showPlayer, useDockAway } from './desk';
import { Glyph } from './glyphs';
import { Art, Equaliser, pictureOf } from './kit';

/**
 * Soundtracks on Home: a start, a way to go on, or what is playing, and always
 * the way to the library. Naruto keeps its records on a shelf, each one a way
 * into its album; Boruto stages its few large, in depth. The stylesheet does
 * the staging, so both share one order for the keyboard and screen readers.
 */
export function HomeSoundtracks({ world }: { world: Universe }) {
  const music = useHomeMusic(world);
  const words = homeWords(music, world, useCount(world));
  const away = useDockAway();
  const [front, ...rest] = music.albums;
  const id = `home-music-${world}`;
  return (
    <section className="hm" data-world={world} data-ready={music.ready || undefined} aria-labelledby={id} style={front ? { '--tint': tintOf(pictureOf(front)) } as CSSProperties : undefined}>
      {world === 'boruto' ? <BorutoHeading kanji="音" title="Soundtracks" id={id} /> : <SectionHeader kanji="音" title="Soundtracks" id={id} />}
      <div className="hm__panel">
        {front ? <Cover album={front} big /> : null}
        <div className="hm__text">
          {words.kicker ? <span className="hm__kicker">{music.state === 'playing' ? <Sounding /> : null}{words.kicker}</span> : null}
          <h3 data-tip={music.track?.title}>{words.title}</h3>
          <p>{words.detail}</p>
          <div className="hm__go">
            {words.action ? <button type="button" className="st-main" aria-label={words.said} onClick={() => pressHome(music)}><Glyph name={music.state === 'playing' ? 'pause' : 'play'} size={16} />{words.action}</button> : null}
            <Link to={libraryRoute(world)} className="st-second" aria-label="Open the soundtrack library">Library</Link>
            {away ? <button type="button" className="st-link" onClick={showPlayer}><Glyph name="note" size={16} />Show player</button> : null}
          </div>
        </div>
        {rest.length ? <div className="hm__shelf">{rest.slice(0, world === 'boruto' ? 2 : 5).map((a) => <Cover key={a.id} album={a} />)}</div> : null}
      </div>
    </section>
  );
}
const Sounding = () => <Equaliser on={usePlayer((s) => s.status === 'playing')} size={12} />;
const Cover = ({ album, big }: { album: Album; big?: boolean }) => (
  <Link to={libraryRoute(album.universe, album.id)} className={big ? 'hm__cover hm__front' : 'hm__cover'} aria-label={`Open ${album.title}`} data-tip={album.title}><Art track={pictureOf(album)} lazy={!big} /></Link>
);
