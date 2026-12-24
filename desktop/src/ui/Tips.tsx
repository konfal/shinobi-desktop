import { useEffect, useRef } from 'react';

import { placeTip } from '../lib/select';

const WAIT = 450, WARM = 400;

/**
 * SHINOBI's own tooltip: one for the whole app, for anything carrying
 * `data-tip`. It appears after a moment under the pointer, at once when moving
 * along a row of buttons, and at once for the keyboard. It only repeats what a
 * control's own label says, so screen readers are not told twice.
 */
export function Tips() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    let on: Element | null = null, timer = 0, leftAt = -WARM;
    const up = () => el.matches(':popover-open');
    const hide = () => { clearTimeout(timer); if (up()) { el.hidePopover(); leftAt = performance.now(); } on = null; };
    const show = () => {
      const text = on?.isConnected ? on.getAttribute('data-tip') : null;
      if (!on || !text) { hide(); return; }
      el.textContent = text;
      if (!up()) el.showPopover();
      const p = placeTip(on.getBoundingClientRect(), { width: el.offsetWidth, height: el.offsetHeight }, { width: window.innerWidth, height: window.innerHeight });
      Object.assign(el.style, { left: `${p.left}px`, top: `${p.top}px` });
    };
    const reach = (target: EventTarget | null, now: boolean) => {
      const next = target instanceof Element ? target.closest('[data-tip]') : null;
      if (next === on) return;
      const warm = up() || performance.now() - leftAt < WARM;
      hide();
      on = next;
      if (next) timer = window.setTimeout(show, now || warm ? 0 : WAIT);
    };
    const over = (e: PointerEvent) => { if (e.pointerType !== 'touch' && !e.buttons) reach(e.target, false); };
    const focus = (e: FocusEvent) => { if (e.target instanceof Element && e.target.matches(':focus-visible')) reach(e.target, true); };
    const gone = (e: PointerEvent) => { if (!e.relatedTarget) hide(); };
    const pairs = [['pointerover', over], ['pointerout', gone], ['focusin', focus], ['focusout', hide], ['pointerdown', hide], ['keydown', hide], ['scroll', hide], ['blur', hide]] as const;
    for (const [name, run] of pairs) window.addEventListener(name, run as EventListener, true);
    return () => { clearTimeout(timer); for (const [name, run] of pairs) window.removeEventListener(name, run as EventListener, true); };
  }, []);
  return <div ref={box} className="tip" popover="manual" aria-hidden="true" />;
}
