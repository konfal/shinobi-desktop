/**
 * The phone has one audio mode, and several parts of SHINOBI make sound.
 * Whoever is claiming decides it: music first, then ambience. Short cues play
 * over either and never change it.
 */
export type AudioOwner = 'music' | 'ambience' | 'cue';

/** Room tone gives way to music, and never sounds from an app that is out of sight. */
export const ambienceMaySound = (music: boolean, appState: string | null | undefined) => !music && appState !== 'background';

export function createAudioClaims(apply: (owner: 'music' | 'ambience') => void) {
  const held = { music: 0, ambience: 0, cue: 0 };
  const listeners = new Set<(on: boolean) => void>();
  let applied: AudioOwner | null = null;
  function settle(musicBefore: boolean) {
    const owner = held.music ? 'music' : held.ambience ? 'ambience' : null;
    if (owner && owner !== applied) { applied = owner; apply(owner); }
    const music = held.music > 0;
    if (music !== musicBefore) listeners.forEach((l) => l(music));
  }
  return {
    /** Returns the release. Releasing twice is harmless. */
    claim(owner: AudioOwner): () => void {
      const before = held.music > 0;
      held[owner]++;
      settle(before);
      let released = false;
      return () => {
        if (released) return;
        released = true;
        const was = held.music > 0;
        held[owner]--;
        settle(was);
      };
    },
    musicWanted: () => held.music > 0,
    onMusic(listener: (on: boolean) => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}
