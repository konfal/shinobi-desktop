import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import type { Reader } from '@/boruto/chapters/reader';
import { FRAME_LABEL, type MomentView } from '@/boruto/content/chapters/story';

import { Icon } from '../../ui/Icon';
import { pad, sectionNames, sectionsFor } from './reading';
import type { Reading } from './useChapterReading';

type Props = { nav: Reading; reader: Reader };

export function ChapterBar({ nav, reader, children }: Props & { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const moments = reader.story?.moments ?? [];
  useLayoutEffect(() => {
    if (!open) return;
    const main = document.getElementById('main');
    const position = () => {
      if (!trigger.current?.offsetWidth) { setOpen(false); return; }
      const box = trigger.current.getBoundingClientRect();
      const bounds = main?.getBoundingClientRect();
      const above = box.top - (bounds?.top ?? 0) - 14;
      const below = (bounds?.bottom ?? window.innerHeight) - box.bottom - 14;
      menu.current?.toggleAttribute('data-above', above > below);
      menu.current?.style.setProperty('--room', `${Math.max(above, below)}px`);
    };
    const dismiss = (e: Event) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    const observer = new ResizeObserver(position);
    if (trigger.current) observer.observe(trigger.current);
    if (main) observer.observe(main);
    position();
    main?.addEventListener('scroll', position, { passive: true });
    const list = menu.current?.querySelector('ol');
    (list?.querySelector<HTMLElement>('[aria-current="step"]') ?? list?.querySelector('button'))?.focus({ preventScroll: true });
    document.addEventListener('keydown', close, true);
    document.addEventListener('pointerdown', dismiss, true);
    document.addEventListener('focusin', dismiss);
    return () => {
      observer.disconnect();
      main?.removeEventListener('scroll', position);
      document.removeEventListener('keydown', close, true);
      document.removeEventListener('pointerdown', dismiss, true);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);
  return (
    <nav ref={nav.bar} className="bch-bar" aria-label="Chapter navigation">
      {reader.overview || reader.story || reader.connections.length ? (
        <div className="bch-tabs">
          {sectionsFor(reader).map((id) => (
            <button type="button" key={id} data-tab={id} data-return={`tab-${id}`}
              aria-current={nav.active.section === id ? 'location' : undefined}
              onClick={() => nav.jump(id)}>{sectionNames[id]}</button>
          ))}
        </div>
      ) : <span className="bch-locked-label"><Icon name="lock" size={15} />Chapter locked</span>}
      <div className="bch-bar__end">
        {moments.length ? (
          <div className="bch-menu" ref={menu}>
            <button type="button" aria-expanded={open} aria-label="Jump to a moment" title="Jump to a moment"
              className="b-iconbtn" ref={trigger} onClick={() => setOpen(!open)}><Icon name="outline" size={19} /></button>
            {open && <div className="bch-pop"><Contents moments={moments} nav={nav} close={() => setOpen(false)} /></div>}
          </div>
        ) : null}
        {children}
      </div>
    </nav>
  );
}

export function ChapterRail({ reader, nav }: Props) {
  const moments = reader.story?.moments;
  if (!moments?.length) return null;
  return (
    <aside ref={nav.rail} className="bch-rail" aria-label="Chapter guide">
      <Contents moments={moments} nav={nav} />
      {reader.connections.length >= 2 && (
        <nav className="bch-shortcuts" aria-label="Connections in this chapter">
          <h2>Explore</h2>
          {reader.connections.map((g) => (
            <button type="button" key={g.key} data-return={`jump-${g.key}`} onClick={() => nav.jump(g.key)}>
              {category[g.key]}<span>{g.items.length}</span>
            </button>
          ))}
        </nav>
      )}
    </aside>
  );
}

export const category = { people: 'Characters', abilities: 'Abilities & tools', events: 'Timeline', groups: 'Groups & clans', places: 'Places' };

function Contents({ moments, nav, close }: { moments: MomentView[]; nav: Reading; close?: () => void }) {
  const here = nav.active.moment;
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>('[aria-current="step"]');
    const rail = list.current?.closest<HTMLElement>('.bch-rail, .bch-pop');
    if (!rail || !row) return;
    const box = rail.getBoundingClientRect();
    const item = row.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) rail.scrollTop += item.top - box.top - 52;
  }, [here]);
  return (
    <div className="bch-list">
      <div className="bch-list__head"><h2>Chapter moments</h2><span>{here ? `${pad(here)} / ` : ''}{pad(moments.length)}</span></div>
      <ol ref={list}>
        {moments.map((m) => (
          <li key={m.id}>
            <button type="button" data-scene={m.index} data-return={`${close ? 'pop' : 'rail'}-${m.index}`}
              aria-label={`Moment ${m.index}, ${m.title}`} aria-current={here === m.index ? 'step' : undefined}
              onClick={() => { close?.(); nav.jump(m.key); }}>
              <span className="bch-list__num">{pad(m.index)}</span>
              <span>{m.title}<small>{m.frame !== 'present' ? `${FRAME_LABEL[m.frame]} · ` : ''}{m.typeLabel}</small></span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
