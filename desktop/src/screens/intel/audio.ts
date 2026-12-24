import { useEffect } from 'react';

import { useIntel, useToasts } from '@/features/intel/store';
import { claimAudio, musicWanted, onMusic } from '@/features/soundtracks/audioMode';

import ambienceUrl from '../../../../assets/audio/intel/ambience.wav?url';
import chimeUrl from '../../../../assets/audio/intel/chime.wav?url';
import contradictionUrl from '../../../../assets/audio/intel/contradiction.wav?url';
import discoverUrl from '../../../../assets/audio/intel/discover.wav?url';
import drawerUrl from '../../../../assets/audio/intel/drawer.wav?url';
import paperUrl from '../../../../assets/audio/intel/paper.wav?url';
import pinUrl from '../../../../assets/audio/intel/pin.wav?url';
import scrollUrl from '../../../../assets/audio/intel/scroll.wav?url';
import stampUrl from '../../../../assets/audio/intel/stamp.wav?url';

/**
 * The Intelligence Division's sound layer on desktop (mobile features/intel/audio.ts):
 * the same original generated sounds, played with HTML audio. Every cue
 * respects the shared sound settings; optional captions describe cues for
 * people who play muted.
 */
const SOURCES = {
  paper: paperUrl, scroll: scrollUrl, drawer: drawerUrl, pin: pinUrl, chime: chimeUrl,
  discover: discoverUrl, contradiction: contradictionUrl, stamp: stampUrl,
} as const;
export type Cue = keyof typeof SOURCES;

const CAPTIONS: Record<Cue, string> = {
  paper: '[paper rustles]', scroll: '[a scroll unrolls]', drawer: '[a drawer slides open]', pin: '[a pin goes in]',
  chime: '[a soft chime]', discover: '[a bright note]', contradiction: '[a low, uneasy tone]', stamp: '[a seal is stamped]',
};

const players = new Map<Cue, HTMLAudioElement>();
let ambience: HTMLAudioElement | null = null;
let ambienceUsers = 0;
let lastCaption = 0;

export function play(cue: Cue) {
  const { sound } = useIntel.getState();
  if (sound.captions && Date.now() - lastCaption > 600) {
    lastCaption = Date.now();
    useToasts.setState((s) => ({ toasts: [...s.toasts, { key: -Date.now(), kind: 'info' as const, text: CAPTIONS[cue] }].slice(-4) }));
  }
  if (!sound.enabled) return;
  try {
    let p = players.get(cue);
    if (!p) { p = new Audio(SOURCES[cue]); p.preload = 'auto'; players.set(cue, p); }
    p.volume = sound.volume;
    p.currentTime = 0;
    void p.play().catch(() => { /* blocked until the first interaction, or no audio device */ });
  } catch { /* audio unavailable: stay silent */ }
}

/** Keeps the room tone running while a division screen is mounted, except under a soundtrack. */
export function useAmbience() {
  const enabled = useIntel((s) => s.sound.enabled && s.sound.ambience);
  const volume = useIntel((s) => s.sound.volume);
  useEffect(() => {
    if (!enabled) return;
    ambienceUsers++;
    const release = claimAudio('ambience');
    const stop = onMusic((on) => { if (on) ambience?.pause(); else void ambience?.play().catch(() => {}); });
    try {
      ambience ??= Object.assign(new Audio(ambienceUrl), { loop: true });
      ambience.volume = volume * 0.5;
      if (!musicWanted()) void ambience.play().catch(() => {
        // Browsers start audio only after a user gesture; begin on the next click.
        const start = () => { if (!musicWanted()) void ambience?.play().catch(() => {}); window.removeEventListener('pointerdown', start); };
        window.addEventListener('pointerdown', start, { once: true });
      });
    } catch { /* silent */ }
    return () => {
      stop(); release();
      ambienceUsers--;
      // Screens hand over to each other; pause only when none is left.
      window.setTimeout(() => { if (ambienceUsers <= 0) ambience?.pause(); }, 200);
    };
  }, [enabled, volume]);
}

/** Releases every player (leaving the division). */
export function releaseAudio() {
  for (const p of players.values()) p.pause();
  players.clear();
  ambience?.pause();
  ambience = null;
}
