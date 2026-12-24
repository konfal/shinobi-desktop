import { memo } from 'react';

import type { Album } from '@/features/soundtracks/catalogue/schema';
import { usePlayer } from '@/features/soundtracks/player';
import { tracksCount } from '@/features/soundtracks/ui/words';

import { Link } from '../router/router';

import { libraryRoute } from './desk';
import { Art, Equaliser, pictureOf } from './kit';

export const AlbumCard = memo(function AlbumCard({ album }: { album: Album }) {
  const here = usePlayer((s) => s.track?.albumId === album.id && s.status !== 'idle');
  const sounding = usePlayer((s) => s.track?.albumId === album.id && s.status === 'playing');
  return (
    <Link to={libraryRoute(album.universe, album.id)} className="alb" data-tip={album.title}>
      <span className="alb__cover"><Art track={pictureOf(album)} lazy />{here ? <span className="alb__here"><Equaliser on={sounding} /><span className="st-sr">Playing from this album</span></span> : null}</span>
      <b>{album.title}</b><i>{[album.year, tracksCount(album.trackIds.length)].filter(Boolean).join(' · ')}</i>
    </Link>
  );
});
