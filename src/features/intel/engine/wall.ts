/** Board housekeeping: placing, moving and grouping cards. Pure. */
import type { CaseSpec, ItemRef } from './schema.ts';
import { refAvailable, type CaseProgress, type WallCard, type WallZone } from './state.ts';

export const BOARD = { w: 1500, h: 1300 } as const;
export const CARD = { w: 150, h: 96 } as const;

const clampX = (x: number) => Math.max(10, Math.min(BOARD.w - CARD.w - 10, x));
const clampY = (y: number) => Math.max(10, Math.min(BOARD.h - CARD.h - 10, y));

/** A free spot near (x, y), spiralling outwards. */
export function freeSpot(cards: WallCard[], x: number, y: number): { x: number; y: number } {
  const taken = (px: number, py: number) => cards.some((c) => Math.abs(c.x - px) < CARD.w * 0.8 && Math.abs(c.y - py) < CARD.h * 0.8);
  for (let r = 0; r < 12; r++) {
    for (let k = 0; k < Math.max(1, r * 6); k++) {
      const a = (k / Math.max(1, r * 6)) * Math.PI * 2;
      const px = clampX(x + Math.cos(a) * r * 110);
      const py = clampY(y + Math.sin(a) * r * 80);
      if (!taken(px, py)) return { x: px, y: py };
    }
  }
  return { x: clampX(x), y: clampY(y) };
}

export function pin(spec: CaseSpec, st: CaseProgress, ref: ItemRef, at?: { x: number; y: number }): CaseProgress {
  if (st.wall.cards.some((c) => c.ref === ref) || !refAvailable(spec, st, ref)) return st;
  const spot = freeSpot(st.wall.cards, at?.x ?? BOARD.w / 2 - CARD.w / 2, at?.y ?? BOARD.h / 2 - CARD.h / 2);
  return { ...st, wall: { ...st.wall, cards: [...st.wall.cards, { ref, ...spot }] } };
}

export function move(st: CaseProgress, ref: ItemRef, x: number, y: number): CaseProgress {
  return { ...st, wall: { ...st.wall, cards: st.wall.cards.map((c) => (c.ref === ref ? { ...c, x: clampX(x), y: clampY(y) } : c)) } };
}

/** Removing a card takes its strings with it; what was established stays established. */
export function unpin(st: CaseProgress, ref: ItemRef): CaseProgress {
  return { ...st, wall: { ...st.wall, cards: st.wall.cards.filter((c) => c.ref !== ref), links: st.wall.links.filter((l) => l.a !== ref && l.b !== ref) } };
}

export function addZone(st: CaseProgress, label: string, at: { x: number; y: number }): CaseProgress {
  const z: WallZone = { id: `z${st.wall.zones.length}${Math.round(at.x)}`, label, x: at.x, y: at.y, w: 420, h: 300, tone: st.wall.zones.length % 4 };
  return { ...st, wall: { ...st.wall, zones: [...st.wall.zones, z] } };
}

export function updateZone(st: CaseProgress, id: string, patch: Partial<WallZone>): CaseProgress {
  return { ...st, wall: { ...st.wall, zones: st.wall.zones.map((z) => (z.id === id ? { ...z, ...patch } : z)) } };
}

export function removeZone(st: CaseProgress, id: string): CaseProgress {
  return { ...st, wall: { ...st.wall, zones: st.wall.zones.filter((z) => z.id !== id) } };
}

/** Tidies the board into columns: people, places, records by kind, canon. */
export function arrange(spec: CaseSpec, st: CaseProgress): CaseProgress {
  const col = (ref: ItemRef) => {
    const [k, id] = ref.split(':');
    if (k === 'p') return 0;
    if (k === 'l' || k === 'c') return 4;
    const cat = spec.evidence.find((e) => e.id === id)?.category;
    return cat === 'testimonial' ? 1 : cat === 'documentary' ? 2 : 3;
  };
  const rows = [0, 0, 0, 0, 0];
  const cards = [...st.wall.cards].sort((a, b) => col(a.ref) - col(b.ref)).map((c) => {
    const k = col(c.ref);
    const r = rows[k]!++;
    return { ...c, x: 30 + k * 290, y: clampY(40 + r * 118) };
  });
  return { ...st, wall: { ...st.wall, cards } };
}
