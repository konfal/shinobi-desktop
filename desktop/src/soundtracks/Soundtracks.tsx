import type { Universe } from '@/features/soundtracks/core/types';

import { Link } from '../router/router';
import { Icon } from '../ui/Icon';

import { CollectionPage } from './CollectionPage';
import { LibraryPage } from './LibraryPage';

/** Everything under a world's Soundtracks address. */
export const Soundtracks = ({ universe, collection }: { universe: Universe; collection: string | undefined }) =>
  (collection ? <CollectionPage key={`${universe}/${collection}`} universe={universe} id={collection} /> : <LibraryPage key={universe} universe={universe} />);

/** Boruto's search answers "music" with the way to its soundtracks. */
export function SoundtracksLink() {
  return (
    <Link to={{ name: 'boruto', page: { screen: 'soundtracks' } }} className="b-indexrow">
      <span className="b-indexrow__kanji" aria-hidden="true">音</span>
      <span className="b-indexrow__text"><span className="b-subheading">Soundtracks</span><span className="b-small b-muted">Music of a new era, while you explore.</span></span>
      <Icon name="arrow" size={16} />
    </Link>
  );
}
