import { useMemo, useState } from 'react';

import { useContentVersion } from '@/database/contentStore';
import { getVisibleEntity, listCharacters, listJutsu } from '@/database/repository';
import type { Character } from '@/database/types';
import { elements } from '@/design-system/tokens';
import { useArena, type Side } from '@/features/battle/arenaStore';
import { recordOf, type FighterRecord } from '@/features/battle/records';
import { normalize } from '@/features/search/search';
import { natures as allNatures, type Nature } from '@/simulations/elements/matchups';
import { useUser } from '@/store/user';
import { markFor } from '@/utils/mark';

import { elementStyle } from '../../design/theme';
import { Link } from '../../router/router';
import { Art } from '../../ui/Art';
import { EditorialLabel, SectionHeader } from '../../ui/Editorial';
import { SidePanel } from '../../ui/Dialog';
import { Icon } from '../../ui/Icon';
import { ClashStage } from './Stages';

const NATURE: Record<Nature, { label: string; kanji: string; el: keyof typeof elements }> = {
  fire: { label: 'Fire', kanji: '火', el: 'fire' },
  wind: { label: 'Wind', kanji: '風', el: 'wind' },
  lightning: { label: 'Lightning', kanji: '雷', el: 'lightning' },
  earth: { label: 'Earth', kanji: '土', el: 'earth' },
  water: { label: 'Water', kanji: '水', el: 'water' },
};

/**
 * The Shinobi Arena: two shinobi side by side, what the records show, and a
 * clash of their natures. No winner is declared. The fighter picker (mobile
 * /battle/select) is a side panel here.
 */
export function ArenaScreen({ pick: initialPick }: { pick?: Side }) {
  useContentVersion();
  const progress = useUser((s) => s.progress);
  const arena = useArena();
  const [picking, setPicking] = useState<Side | null>(initialPick ?? null);
  const visible = (id?: string) => (id ? (getVisibleEntity({ kind: 'character', id }, progress) as Character | undefined) : undefined);
  const left = visible(arena.left);
  const right = visible(arena.right);
  const recL = left ? recordOf(left, progress) : undefined;
  const recR = right ? recordOf(right, progress) : undefined;
  const natureL = arena.natureLeft ?? recL?.natures[0] ?? 'fire';
  const natureR = arena.natureRight ?? recR?.natures[0] ?? 'water';
  const labs = listJutsu(progress).filter((j) => j.simulation);

  return (
    <div className="page arena">
      <header className="page-head">
        <EditorialLabel accent={elements.fire.secondary}>Arena · 戦</EditorialLabel>
        <h1 className="title">Shinobi Arena</h1>
        <p className="body secondary page-head__lead">Set two shinobi against each other, compare what the records show, and watch their natures collide. No winner is declared — matchups are rarely that simple.</p>
      </header>

      <div className="versus">
        <FighterSlot side="left" character={left} onPick={() => setPicking('left')} />
        <div className="versus__mid">
          <span className="versus__seal">対</span>
          {left && right ? <button type="button" className="icon-btn" aria-label="Swap sides" title="Swap sides" onClick={arena.swap}><Icon name="split" size={16} /></button> : null}
        </div>
        <FighterSlot side="right" character={right} onPick={() => setPicking('right')} />
      </div>

      {left && right && recL && recR ? (
        <>
          <section>
            <SectionHeader index="01" kanji="性質" title="Clash of natures" caption="Choose a nature for each side. Recorded natures are marked." />
            <div className="arena-clash">
              <div className="nature-pickers">
                <NaturePicker name={left.name} recorded={recL.natures} value={natureL} onChange={(n) => arena.setNature('left', n)} />
                <NaturePicker name={right.name} recorded={recR.natures} value={natureR} onChange={(n) => arena.setNature('right', n)} />
              </div>
              <ClashStage key={`${left.id}-${natureL}-${right.id}-${natureR}`}
                left={{ name: left.name, nature: natureL, onRecord: recL.natures.includes(natureL) }}
                right={{ name: right.name, nature: natureR, onRecord: recR.natures.includes(natureR) }} />
            </div>
          </section>
          <section>
            <SectionHeader index="02" kanji="記録" title="What the records show" caption="Facts from SHINOBI's archive at your spoiler setting." />
            <Comparison names={[left.name, right.name]} left={recL} right={recR} />
          </section>
          <section>
            <SectionHeader index="03" kanji="評価" title="Combat attributes" />
            <div className="panel">
              <span className="bodyStrong secondary">Not yet assessed</span>
              <p className="small muted">Strength, speed, chakra reserves and similar attributes will appear only with a cited source (such as an official databook) or as a clearly labelled editorial assessment. SHINOBI does not invent statistics.</p>
            </div>
          </section>
        </>
      ) : <p className="small muted">Choose two shinobi to begin.</p>}

      <section>
        <SectionHeader kanji="実験" title="Jutsu Laboratory" />
        {labs.length ? (
          <div className="lab-list">
            {labs.map((j) => (
              <Link key={j.id} to={{ name: 'record', ref: { kind: 'jutsu', id: j.id } }} className="lab-card" style={elementStyle(j.element)}>
                <span className="lab-card__kanji">{j.nameJp}</span>
                <span><span className="subheading">{j.name}</span><span className="caption secondary">Hold to charge · release to strike</span></span>
                <Icon name="arrow" size={18} />
              </Link>
            ))}
          </div>
        ) : <p className="small muted">No laboratory techniques revealed at your spoiler setting yet.</p>}
      </section>

      <FighterPicker side={picking} onClose={() => setPicking(null)} />
    </div>
  );
}

function FighterSlot({ side, character, onPick }: { side: Side; character?: Character; onPick: () => void }) {
  if (!character) {
    return (
      <button type="button" className="fighter fighter--empty" onClick={onPick} aria-label={`Choose ${side} fighter`}>
        <Icon name="profile" size={28} />
        <span className="small muted">Choose a shinobi</span>
      </button>
    );
  }
  return (
    <button type="button" className="fighter" onClick={onPick} aria-label={`${character.name}. Change ${side} fighter`} style={elementStyle(character.element)}>
      <Art entity={{ kind: 'character', id: character.id }} placement="portrait" element={character.element} mark={markFor(character.nameJp, elements[character.element].kanji, 2)} className="fighter__art" />
      <span className="fighter__edge" aria-hidden="true" />
      <span className="fighter__meta"><span className="subheading">{character.name}</span><span className="caption accent-2">Change</span></span>
    </button>
  );
}

function NaturePicker({ name, recorded, value, onChange }: { name: string; recorded: Nature[]; value: Nature; onChange: (n: Nature) => void }) {
  return (
    <div className="nature-picker">
      <span className="caption secondary">{name}</span>
      <div className="nature-picker__chips" role="radiogroup" aria-label={`${name}'s nature`}>
        {allNatures.map((n) => {
          const rec = recorded.includes(n);
          return (
            <button key={n} type="button" role="radio" aria-checked={n === value} className="nature-chip" data-recorded={rec || undefined}
              aria-label={`${NATURE[n].label}${rec ? ', on record' : ', hypothetical'}`} title={`${NATURE[n].label}${rec ? ' · on record' : ' · hypothetical'}`}
              style={elementStyle(NATURE[n].el)} onClick={() => onChange(n)}>
              <span className="jp-small">{NATURE[n].kanji}</span>
              {rec ? <i aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Comparison({ names, left, right }: { names: [string, string]; left: FighterRecord; right: FighterRecord }) {
  const list = (xs: string[]) => (xs.length ? xs.join(', ') : '—');
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  const rows = [
    { label: 'Chakra natures', l: list([...left.natures, ...left.otherNatures].map(cap)), r: list([...right.natures, ...right.otherNatures].map(cap)) },
    { label: 'Kekkei genkai / dōjutsu', l: list(left.bloodline.map((j) => j.name)), r: list(right.bloodline.map((j) => j.name)) },
    { label: 'Ninjutsu on record', l: String(left.counts.ninjutsu), r: String(right.counts.ninjutsu) },
    { label: 'Genjutsu on record', l: String(left.counts.genjutsu), r: String(right.counts.genjutsu) },
    { label: 'Taijutsu on record', l: String(left.counts.taijutsu), r: String(right.counts.taijutsu) },
    { label: 'Rank / role', l: left.role ?? '—', r: right.role ?? '—' },
    { label: 'First appearance', l: `Ch. ${left.debut}`, r: `Ch. ${right.debut}` },
  ];
  return (
    <div className="versus-table">
      <div className="versus-table__row versus-table__row--head"><span className="label">{names[0]}</span><span /><span className="label">{names[1]}</span></div>
      {rows.map((row) => (
        <div key={row.label} className="versus-table__row">
          <span className="small">{row.l}</span>
          <span className="label muted">{row.label}</span>
          <span className="small">{row.r}</span>
        </div>
      ))}
      <p className="caption muted">Counts reflect techniques catalogued in SHINOBI so far, not everything a shinobi knows.</p>
    </div>
  );
}

/** Fighter picker. Only characters revealed at the reader's progress appear. */
function FighterPicker({ side, onClose }: { side: Side | null; onClose: () => void }) {
  const progress = useUser((s) => s.progress);
  const arena = useArena();
  const [q, setQ] = useState('');
  const other = side === 'left' ? arena.right : arena.left;
  const current = side === 'left' ? arena.left : arena.right;
  const items = useMemo(() => {
    const n = normalize(q);
    return listCharacters(progress).filter((c) => c.id !== other).filter((c) => !n || normalize(`${c.name} ${c.romaji ?? ''}`).includes(n));
  }, [q, progress, other]);
  const choose = (id: string) => { if (side) arena.choose(side, id); setQ(''); onClose(); };
  return (
    <SidePanel open={!!side} onClose={onClose} title={side === 'right' ? 'Right fighter' : 'Left fighter'} width={480}>
      <label className="field field--search">
        <Icon name="search" size={16} />
        <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter shinobi" aria-label="Filter shinobi"
          onKeyDown={(e) => { if (e.key === 'Enter' && items[0]) choose(items[0].id); }} />
      </label>
      <div className="row-list fighter-list">
        {items.length ? items.map((c) => (
          <button key={c.id} type="button" className="entity-line" onClick={() => choose(c.id)} aria-label={`Choose ${c.name}`} aria-current={c.id === current || undefined}>
            <Art entity={{ kind: 'character', id: c.id }} placement="thumbnail" element={c.element} mark={markFor(c.nameJp, elements[c.element].kanji, 1)} className="entity-line__art" />
            <span className="entity-line__text"><span className="bodyStrong">{c.name}</span><span className="caption secondary">{c.tagline}</span></span>
            {c.id === current ? <Icon name="check" size={16} /> : null}
          </button>
        )) : <p className="small muted">No shinobi match — or they lie beyond your spoiler setting.</p>}
      </div>
    </SidePanel>
  );
}
