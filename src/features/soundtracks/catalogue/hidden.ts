/** What a reader sees in place of an album they have not reached. Nothing may tell two of them apart. */
export const HIDDEN_ALBUM = 'From later in the story';
/** The same, for a track that was already playing when it was hidden. */
export const HIDDEN_NOW = 'Hidden for now';
export const isHiddenAlbum = (albumId: string, album: string) => !albumId || album === HIDDEN_ALBUM || album === HIDDEN_NOW;
