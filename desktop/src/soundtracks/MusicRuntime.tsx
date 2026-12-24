import { useEffect } from 'react';

import { artUrl } from '@/features/soundtracks/config';
import { bindMediaSession } from '@/features/soundtracks/engine/mediaSession';
import { runtime, soundtracks, startSoundtracks, watchVisible } from '@/features/soundtracks/player';
import { useUser } from '@/store/user';
import { borutoAccess } from '@/universe/access';
import { useUniverse } from '@/universe/store';

/** The desktop counterpart of the phone's SoundtrackRuntime, mounted once in App. Draws nothing. */
export function MusicRuntime() {
  useEffect(() => {
    void startSoundtracks();
    const stops = [watchVisible(), bindMediaSession(soundtracks, { art: artUrl })];
    window.addEventListener('pagehide', runtime.left);
    return () => { stops.forEach((stop) => stop()); window.removeEventListener('pagehide', runtime.left); };
  }, []);
  // The music follows a world only once the reader is really in it, and Boruto's gate is open (runtime.arrived checks it).
  const session = useUniverse((s) => s.session);
  const open = useUser((s) => borutoAccess(s.progress).open);
  useEffect(() => { if (session) runtime.arrived(session); }, [session, open]);
  return null;
}
