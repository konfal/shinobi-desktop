import { createAudioClaims } from './audioClaims';

/** A window has no audio mode to choose; who is making sound still matters to the others. */
export const { claim: claimAudio, musicWanted, onMusic } = createAudioClaims(() => {});
