/** The rules of a dropdown list, apart from anything drawn. */

/** Where a key takes the marked option; null for keys that do not move it. */
export function moveTo(key: string, at: number, count: number): number | null {
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + 8, PageUp: at - 8, Home: 0, End: count - 1 }[key];
  return to === undefined ? null : Math.max(0, Math.min(count - 1, to));
}

/** The option that typing reaches. One letter repeated goes round those that start with it. */
export function typedTo(labels: readonly string[], typed: string, at: number): number {
  const text = typed.toLowerCase();
  const again = text.length > 1 && [...text].every((c) => c === text[0]);
  const want = again ? text[0]! : text;
  // A longer word may still be the option already marked; a single letter moves on from it.
  const from = want.length === 1 ? at + 1 : at;
  for (let i = 0; i < labels.length; i++) {
    const n = (from + i) % labels.length;
    if (labels[n]!.toLowerCase().startsWith(want)) return n;
  }
  return at;
}

const GAP = 6, EDGE = 8;
interface Box { left: number; right: number; top: number; bottom: number }
interface Size { width: number; height: number }
export interface Place { left: number; top: number; up: boolean; maxHeight: number }
/** Beside its button and inside the window: below if it fits, else on whichever side has more room. */
export function placeList(button: Box, list: Size, view: Size): Place {
  const below = view.height - EDGE - button.bottom - GAP, above = button.top - GAP - EDGE;
  const up = list.height > below && above > below;
  const maxHeight = Math.max(0, up ? above : below);
  const left = button.left + list.width > view.width - EDGE ? button.right - list.width : button.left;
  return {
    left: Math.max(EDGE, Math.min(left, view.width - EDGE - list.width)),
    top: up ? button.top - GAP - Math.min(list.height, maxHeight) : button.bottom + GAP,
    up, maxHeight,
  };
}

export function placeTip(on: Box, tip: Size, view: Size): { left: number; top: number } {
  const below = on.bottom + EDGE;
  return {
    left: Math.max(EDGE, Math.min((on.left + on.right - tip.width) / 2, view.width - EDGE - tip.width)),
    top: below + tip.height > view.height - EDGE ? on.top - EDGE - tip.height : below,
  };
}
