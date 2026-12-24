import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';

import { moveTo, placeList, typedTo } from '../lib/select';

import { Icon } from './Icon';

export interface Choice<T extends string> { value: T; label: string }

/**
 * SHINOBI's own dropdown, in the colours of whichever world is on screen. The
 * list opens in the browser's top layer, so no scrolling panel can clip it.
 * Focus stays on the button throughout: arrows, Home, End and typing move the
 * mark, Enter or Space chooses, Escape, Tab, a click elsewhere or a scroll of
 * the page leaves things as they were.
 */
export function Select<T extends string>({ label, value, options, onChange, className = '' }: { label: string; value: T; options: readonly Choice<T>[]; onChange: (value: T) => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const chosen = Math.max(0, options.findIndex((o) => o.value === value));
  const [mark, setMark] = useState(chosen);
  const button = useRef<HTMLButtonElement>(null), list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const id = useId();
  const at = Math.min(mark, options.length - 1);

  const show = () => { setMark(chosen); setOpen(true); };
  const choose = (n: number) => { setOpen(false); const o = options[n]; if (o && o.value !== value) onChange(o.value); };

  useLayoutEffect(() => {
    const el = list.current!;
    if (!open) return;
    el.style.maxHeight = '';
    el.style.minWidth = `${button.current!.offsetWidth}px`;
    el.showPopover();
    const height = el.offsetHeight;
    const place = placeList(button.current!.getBoundingClientRect(), { width: el.offsetWidth, height }, { width: window.innerWidth, height: window.innerHeight });
    Object.assign(el.style, { left: `${place.left}px`, top: `${place.top}px`, maxHeight: `${Math.min(height, place.maxHeight)}px` });
    el.dataset.up = String(place.up);
    return () => { if (el.isConnected) el.hidePopover(); };
  }, [open]);
  useLayoutEffect(() => { if (open) list.current?.children[at]?.scrollIntoView({ block: 'nearest' }); }, [open, at]);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!(e.target instanceof Node && (list.current!.contains(e.target) || button.current!.contains(e.target)))) setOpen(false); };
    const close = () => setOpen(false);
    window.addEventListener('pointerdown', away, true); window.addEventListener('scroll', away, true);
    window.addEventListener('resize', close); window.addEventListener('blur', close);
    return () => {
      window.removeEventListener('pointerdown', away, true); window.removeEventListener('scroll', away, true);
      window.removeEventListener('resize', close); window.removeEventListener('blur', close);
    };
  }, [open]);

  function onKeyDown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey) return;
    const taken = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.key === 'Tab') { setOpen(false); return; }
    if (e.key === 'Escape') { if (open) { taken(); setOpen(false); } return; }
    const now = Date.now(), t = typed.current, spelling = now - t.at < 700 && t.text !== '';
    if (e.key === 'Enter' || (e.key === ' ' && !spelling)) { taken(); if (open) choose(at); else show(); return; }
    const to = moveTo(e.key, at, options.length);
    if (to !== null) { taken(); if (open) setMark(to); else show(); return; }
    if (e.key.length !== 1 || e.altKey) return;
    taken();
    typed.current = { text: (spelling ? t.text : '') + e.key, at: now };
    setOpen(true);
    setMark(typedTo(options.map((o) => o.label), typed.current.text, open ? at : chosen));
  }

  return (
    <span className={`pick ${className}`}>
      <button ref={button} type="button" className="pick__button" role="combobox" aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${at}` : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKeyDown}>
        <span>{options[chosen]?.label}</span><Icon name="down" size={15} />
      </button>
      {/* Pressing an option must not take focus from the button. */}
      <ul ref={list} id={`${id}-list`} className="pick__list" role="listbox" aria-label={label} popover="manual" onMouseDown={(e) => e.preventDefault()}>
        {options.map((o, i) => (
          <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={i === chosen} data-at={i === at || undefined} onPointerMove={() => { if (i !== at) setMark(i); }} onClick={() => choose(i)}>
            {i === chosen ? <Icon name="check" size={15} strokeWidth={2} /> : <i aria-hidden="true" />}<span>{o.label}</span>
          </li>
        ))}
      </ul>
    </span>
  );
}
