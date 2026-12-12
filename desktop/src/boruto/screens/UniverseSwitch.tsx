import { switchUniverse } from '../universe';

const WORLDS = [
  { key: 'naruto', label: 'Naruto', kanji: '忍' },
  { key: 'boruto', label: 'Boruto', kanji: '渦' },
] as const;

/**
 * The in-app universe switcher (phone: Profile → switch card and the
 * selector). Switching goes to the place the reader last was in the other
 * world, as a push: Back returns here. Entering Boruto still passes its
 * Naruto-protection gate.
 */
export function UniverseSwitch({ universe, rail, onSwitch }: { universe: 'naruto' | 'boruto'; rail: boolean; onSwitch?: () => void }) {
  const go = (u: 'naruto' | 'boruto') => { if (u !== universe) { onSwitch?.(); switchUniverse(u); } };
  if (rail) {
    const other = WORLDS.find((w) => w.key !== universe)!;
    return (
      <button type="button" className="nav-item universe-switch--rail" onClick={() => go(other.key)}
        title={`Switch to the ${other.label} universe (Ctrl+Shift+U)`} aria-label={`Switch to the ${other.label} universe`}>
        <span className="nav-item__glyph" aria-hidden="true"><span className="nav-item__kanji">{other.kanji}</span></span>
      </button>
    );
  }
  return (
    <div className="universe-switch" role="group" aria-label="Universe">
      {WORLDS.map((w) => (
        <button key={w.key} type="button" aria-pressed={w.key === universe} className="universe-switch__item" data-world={w.key}
          onClick={() => go(w.key)} title={w.key === universe ? `You are in the ${w.label} universe` : `Switch to the ${w.label} universe (Ctrl+Shift+U)`}>
          <span className="universe-switch__kanji" aria-hidden="true">{w.kanji}</span>
          <span>{w.label}</span>
        </button>
      ))}
    </div>
  );
}
