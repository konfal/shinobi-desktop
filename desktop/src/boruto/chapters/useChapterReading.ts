import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import { locate, restoredTop, targetTop, type Position, type Section, type Stop } from './reading';

/** Scroll belongs to a visit. Opening the same chapter in a fresh route starts at the top. */
const positions = new Map<string, Position>();
function remember(key: string, value: Position) {
  positions.set(key, value);
  if (positions.size > 96) positions.delete(positions.keys().next().value!);
}

export function useChapterReading(id: string, revision: object) {
  const page = useRef<HTMLElement>(null);
  const bar = useRef<HTMLElement>(null);
  const rail = useRef<HTMLElement>(null);
  const [active, setActive] = useState<{ section: Section; moment: number }>({ section: 'overview', moment: 0 });
  const action = useRef<(target: string) => void>(() => {});
  const jump = useCallback((target: string) => action.current(target), []);

  useLayoutEffect(() => {
    const main = document.getElementById('main');
    const root = page.current;
    const strip = bar.current;
    if (!main || !root || !strip) return;
    const side = rail.current;
    const path = location.hash;
    const visit = history.state?.chapterVisit;
    let key: string = visit?.id === id ? visit.key : crypto.randomUUID();
    history.replaceState({ ...history.state, chapterVisit: { id, key } }, '');
    let frame = 0;
    let start = 0;
    let ready = false;
    let dirty = true;
    let pinnedAt = 0;
    let stops: Stop[] = [];
    let marker: number | undefined;
    let focus: string | undefined;
    let selected: HTMLElement | null = null;
    const stopNodes = () => [...root.querySelectorAll<HTMLElement>('[data-stop]')];

    // Layout reads happen on resize or disclosure, never on every scroll tick.
    const measure = () => {
      const origin = main.getBoundingClientRect().top - main.scrollTop;
      pinnedAt = (strip.previousElementSibling?.getBoundingClientRect().bottom ?? origin) - origin;
      stops = stopNodes().filter((el) => !el.closest('.bch-fold__expand[inert]')).map((el) => ({
        id: el.dataset.stop!, top: el.getBoundingClientRect().top - origin,
        section: el.dataset.section as Section | undefined, moment: Number(el.dataset.moment) || undefined,
      }));
      dirty = false;
    };
    const track = () => {
      if (!ready || location.hash !== path) return;
      const saved = positions.get(key);
      if (saved && (saved.width !== main.clientWidth || saved.height !== main.clientHeight)) {
        // A window can cross the outline breakpoint, or change the height of a tall panel.
        measure();
        main.scrollTop = restoredTop(saved, stops, main.clientWidth, main.clientHeight, strip.offsetHeight);
      } else if (dirty) measure();
      const top = main.scrollTop;
      const max = main.scrollHeight - main.clientHeight;
      const { section, moment, anchor, within } = locate(stops, top, main.clientHeight, strip.offsetHeight, max);
      const ratio = max > 0 ? Math.max(0, Math.min(1, top / max)) : 0;
      strip.style.setProperty('--fraction', String(ratio));
      strip.toggleAttribute('data-pinned', top >= pinnedAt - 1 && top > 0);
      setActive((a) => a.section === section && a.moment === moment ? a : { section, moment });
      remember(key, { top, anchor, within, width: main.clientWidth, height: main.clientHeight, rail: side?.scrollTop ?? 0, focus });
    };
    const schedule = () => {
      if (ready && !frame) frame = requestAnimationFrame(() => { frame = 0; track(); });
    };
    const resize = () => { dirty = true; schedule(); };
    const saveFocus = (e: FocusEvent) => {
      if (!ready || !(e.target instanceof HTMLElement)) return;
      focus = e.target.closest<HTMLElement>('[data-return]')?.dataset.return;
      track();
    };
    const restore = () => {
      const saved = positions.get(key);
      measure();
      if (saved) {
        main.scrollTop = restoredTop(saved, stops, main.clientWidth, main.clientHeight, strip.offsetHeight);
        if (side) side.scrollTop = saved.rail;
        focus = saved.focus;
        const el = focus && [...root.querySelectorAll<HTMLElement>('[data-return]')].find((t) => t.dataset.return === focus);
        if (el && !el.closest('[inert]')) el.focus({ preventScroll: true });
      }
      ready = true;
      track();
    };
    const clearMark = () => {
      window.clearTimeout(marker);
      selected?.removeAttribute('data-located');
      selected = null;
    };
    const pop = () => {
      if (location.hash !== path || history.state?.chapterVisit?.id !== id) return;
      ready = false;
      clearMark();
      key = history.state.chapterVisit.key;
      cancelAnimationFrame(start);
      start = requestAnimationFrame(restore);
    };
    action.current = (target: string) => {
      const node = stopNodes().find((el) => el.dataset.stop === target);
      if (!node || node.closest('[inert]')) return;
      measure();
      const stop = stops.find((s) => s.id === target);
      if (!stop) return;
      const top = targetTop(stop, strip.offsetHeight, main.scrollHeight - main.clientHeight);
      if (Math.abs(main.scrollTop - top) > 3) {
        // A scene reference is a reversible detour. The router keeps the chapter hash.
        track();
        key = crypto.randomUUID();
        history.pushState({ ...history.state, chapterVisit: { id, key } }, '');
      }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      main.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
      (node.matches('h1,h2,h3') ? node : node.querySelector<HTMLElement>('h1,h2,h3,h4'))?.focus({ preventScroll: true });
      clearMark();
      if (stop.moment) {
        selected = node;
        node.setAttribute('data-located', '');
        marker = window.setTimeout(clearMark, 2050);
      }
      schedule();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    observer.observe(strip);
    observer.observe(main);
    main.addEventListener('scroll', schedule, { passive: true });
    side?.addEventListener('scroll', schedule, { passive: true });
    root.addEventListener('focusin', saveFocus);
    window.addEventListener('popstate', pop);
    // AppShell and the Boruto gate finish resetting #main before we restore a returning reader.
    start = requestAnimationFrame(restore);
    return () => {
      ready = false;
      clearMark();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(start);
      observer.disconnect();
      main.removeEventListener('scroll', schedule);
      side?.removeEventListener('scroll', schedule);
      root.removeEventListener('focusin', saveFocus);
      window.removeEventListener('popstate', pop);
      action.current = () => {};
    };
  }, [id, revision]);
  return { page, bar, rail, active, jump };
}
export type Reading = ReturnType<typeof useChapterReading>;
