import { content } from '../../../database/contentStore.ts';
import { setSnapshotProvider } from '../../../database/manga/archive.ts';
import { isFactRevealed } from '../../spoilers/spoilers.ts';
import { setNameLookup } from '../ask.ts';

/** Small chapter entry point. Opening a chapter should not load the Finder search engines. */
export function wireReader() {
  setSnapshotProvider(() => content().snapshot);
  setNameLookup((id, progress) => {
    const person = content().characters.get(id);
    return person && isFactRevealed(person, progress) ? person.name : undefined;
  });
}
