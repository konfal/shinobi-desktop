import { useEffect, useRef, useState, type ReactNode } from 'react';

import { c as b } from '@/boruto/design/tokens';
import { useContentVersion } from '@/database/contentStore';
import { imagesFor, type ImageRecord } from '@/database/media';
import { imageRecords } from '@/database/repository';
import { UNIVERSE_ART_SLOTS } from '@/universe/artSlots';
import { useUniverse, type Universe } from '@/universe/store';

import { imageSrc } from '../../platform/images';
import { setWindowTitle } from '../../platform/window';
import { DoorAffordance, LeafMotif, OrbitMotif, StarField } from '../ui/Celestial';
import { enterFromSelector } from '../universe';

/**
 * The entrance to SHINOBI on the desktop, shown on every fresh launch:
 * choose a world. The phone's selector (src/universe/UniverseSelectScreen),
 * laid out for a window: the two doors stand side by side, each its hero
 * artwork over its own text band (text never sits on the art), same size,
 * same hierarchy, the whole door one target.
 *
 * The artwork comes from the same two dashboard slots (universe/artSlots)
 * and always covers its frame around the dashboard's focal point; without
 * artwork each door shows its drawn placeholder in the same frame.
 */
const WORLD = {
  naruto: {
    radius: 20, border: 'rgba(201,161,90,0.30)', accent: '#D2AE6B', kana: 'ナルト',
    eyebrow: 'THE ORIGINAL SAGA', title: 'Naruto',
    body: 'Naruto and Shippūden: the Hidden Leaf, its clans and its legends.',
    hint: 'Opens the original Naruto and Shippūden archive',
  },
  boruto: {
    radius: 10, border: 'rgba(114,184,242,0.30)', accent: b.lightBlue, kana: 'ボルト',
    eyebrow: 'THE NEXT GENERATION', title: 'Boruto',
    body: 'Next Generations and Two Blue Vortex: Karma and the Ōtsutsuki.',
    hint: 'Opens the Boruto encyclopedia',
  },
} as const;

/** The selector's artwork for a universe, from its own dashboard slot. Never spoiler-gated: it is the front door. */
function universeArt(u: Universe): ImageRecord | undefined {
  const s = UNIVERSE_ART_SLOTS[u];
  return imagesFor(imageRecords(), { kind: s.kind, id: s.id }, [s.role], { mode: 'full' }, true)[0];
}

export function UniverseSelectScreen() {
  useContentVersion(); // uploaded artwork can arrive in a content snapshot
  const last = useUniverse((s) => s.preferred);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    void setWindowTitle('SHINOBI');
    first.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="universe">
      <StarField className="universe__sky" density={0.00008} seed={21} />
      <header className="universe__head">
        <h1 className="universe__brand">SHINOBI</h1>
        <span className="universe__rule" aria-hidden="true"><i style={{ background: WORLD.naruto.accent }} /><i style={{ background: WORLD.boruto.accent }} /></span>
        <p className="universe__prompt">Choose your world</p>
      </header>

      <div className="universe__doors">
        <Door ref={first} universe="naruto" last={last === 'naruto'} placeholder={
          <div className="door__ph door__ph--naruto">
            <LeafMotif tint={WORLD.naruto.accent} opacity={0.22} className="door__ph-motif" />
            <span className="door__ph-mark" style={{ color: WORLD.naruto.accent }}>忍</span>
          </div>
        } />
        <Door universe="boruto" last={last === 'boruto'} placeholder={
          <div className="door__ph door__ph--boruto">
            <StarField seed={21} density={0.0005} width={800} height={450} />
            <OrbitMotif tint={b.lightBlue} opacity={0.5} className="door__ph-motif" />
            <span className="door__ph-mark" style={{ color: b.textIce }}>渦</span>
          </div>
        } />
      </div>

      <p className="universe__foot">One account. Each world keeps its own progress.</p>
    </div>
  );
}

function Door({ universe, last, placeholder, ref }: { universe: Universe; last: boolean; placeholder: ReactNode; ref?: React.Ref<HTMLButtonElement> }) {
  const w = WORLD[universe];
  const image = universeArt(universe);
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const src = image ? imageSrc(image) : undefined;
  const show = image && src && state !== 'failed';
  const focus = image?.focus ?? { x: 0.5, y: 0.35 };
  return (
    <button ref={ref} type="button" className="door" data-world={universe} data-last={last || undefined}
      style={{ borderRadius: w.radius, borderColor: w.border }} onClick={() => enterFromSelector(universe)}
      aria-label={`${w.title} universe${last ? ', last visited' : ''}`} aria-description={w.hint}>
      <span className="door__art">
        {!show || state !== 'loaded' ? placeholder : null}
        {show ? (
          <img className="door__img" src={src} alt="" draggable={false} decoding="async"
            style={{ objectPosition: `${focus.x * 100}% ${focus.y * 100}%` }}
            onLoad={() => setState('loaded')} onError={() => setState('failed')} />
        ) : null}
        <span className="door__seam" aria-hidden="true" />
      </span>
      <span className="door__band">
        <span className="door__motif" aria-hidden="true">
          {universe === 'naruto' ? <LeafMotif tint={w.accent} opacity={0.11} /> : <OrbitMotif tint={b.lightBlue} opacity={0.22} core={false} />}
        </span>
        <span className="door__text">
          <span className="door__eyebrow" style={{ color: w.accent }}>{w.eyebrow}</span>
          <span className="door__title">{w.title}<span className="door__kana" style={{ color: w.accent }}>{w.kana}</span></span>
          <span className="door__body">{w.body}</span>
        </span>
        {last ? <span className="door__last">Last visited</span> : null}
        <span className="door__enter"><DoorAffordance universe={universe} tint={w.accent} size={44} /></span>
      </span>
    </button>
  );
}
