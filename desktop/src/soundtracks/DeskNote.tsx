import { modKey } from '../platform/window';

import { hush, useNote } from './desk';
import { Glyph } from './glyphs';

/** What just happened to the player or the queue, with a way to take it back. */
export function DeskNote() {
  const note = useNote((s) => s.note);
  return (
    <div className="st-said" role="status">
      {note ? <div key={note.id}><span>{note.text}{note.back ? <small>Bring it back with <b><Glyph name="note" size={13} />Show player</b> at the top right, or press <kbd>{modKey()}</kbd> <kbd>Shift</kbd> <kbd>M</kbd></small> : null}</span>{note.action ? <button type="button" onClick={() => { hush(); note.action!.run(); }}>{note.action.label}</button> : null}</div> : null}
    </div>
  );
}
