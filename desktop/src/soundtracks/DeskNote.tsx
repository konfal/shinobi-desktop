import { Fragment } from 'react';

import { playerKeys } from '../platform/window';

import { hush, useNote } from './desk';
import { Glyph } from './glyphs';

/** What just happened to the player or the queue, with a way to take it back. */
export function DeskNote() {
  const note = useNote((s) => s.note);
  return (
    <div className="st-said" role="status">
      {note ? <div key={note.id}><span>{note.text}{note.back ? <small>Bring it back with <b><Glyph name="note" size={13} />Show player</b> at the top right, or press {playerKeys().map((k, i) => <Fragment key={k}>{i ? ' ' : null}<kbd>{k}</kbd></Fragment>)}</small> : null}</span>{note.action ? <button type="button" onClick={() => { hush(); note.action!.run(); }}>{note.action.label}</button> : null}</div> : null}
    </div>
  );
}
