import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { readingMemory, type Section } from '@/features/manga/reader/story';
import type { Reader } from '@/features/manga/reader/resolve';
import { useMangaTrail } from '@/features/manga/store';

/** Keep scroll work local to #main. Sticky controls never cover a target
 * and expanded content is measured again, including after a font change. */
export function useReading(reader: Reader, identity: string, moment?: string) {
  const n = reader.ch.number;
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const initial = useRef(readingMemory.read(identity));
  const [active, setActive] = useState<Section>('Overview');
  const [expanded, setExpanded] = useState(() => new Set(initial.current?.expanded));
  const open = useRef(expanded);
  const firstOffset = useRef(useMangaTrail.getState().positions[n] ?? 0);
  const highlight = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const toggle = (id: string) => {
    const next = new Set(open.current);
    if (!next.delete(id)) next.add(id);
    open.current = next;
    setExpanded(next);
  };
  const jump = useCallback((target: string, instant = false) => {
    const el = document.getElementById('main');
    const page = root.current;
    const nav = bar.current;
    if (!el || !page || !nav) return;
    const node = [...page.querySelectorAll<HTMLElement>('[data-anchor]')].find((x) => x.dataset.anchor === target);
    if (!node) return;
    const top =
      node.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop - nav.offsetHeight - 14;
    const quiet = instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ top: target === 'Overview' ? 0 : top, behavior: quiet ? 'instant' : 'smooth' });
    node.focus({ preventScroll: true });
    page.querySelector('[data-located]')?.removeAttribute('data-located');
    if (!node.dataset.section) {
      clearTimeout(highlight.current);
      node.setAttribute('data-located', '');
      highlight.current = setTimeout(() => node.removeAttribute('data-located'), 1750);
    }
  }, []);
  useLayoutEffect(() => {
    const el = document.getElementById('main');
    const page = root.current;
    const nav = bar.current;
    if (!el || !page || !nav) return;
    const anchors = [...page.querySelectorAll<HTMLElement>('[data-anchor]')];
    const sectionNodes = anchors.filter((x) => !!x.dataset.section);
    let offset = 0;
    let ready = false;
    let pending: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    let start = 0;
    const remember = () => {
      if (!ready) return;
      const state = useMangaTrail.getState();
      if (state.positions[n] !== Math.round(offset)) state.rememberPosition(n, offset);
    };
    const update = () => {
      frame = 0;
      if (!ready) return;
      offset = el.scrollTop;
      const max = el.scrollHeight - el.clientHeight;
      nav.style.setProperty('--read', String(max > 0 ? Math.max(0, Math.min(1, offset / max)) : 1));
      const edge = el.getBoundingClientRect().top + nav.offsetHeight + 20;
      const selected =
        max > 0 && offset >= max - 2
          ? sectionNodes.at(-1)
          : sectionNodes.filter((x) => x.getBoundingClientRect().top <= edge).at(-1);
      setActive((selected?.dataset.section as Section | undefined) ?? 'Overview');
      const anchor = anchors.filter((x) => x.getBoundingClientRect().top <= edge).at(-1);
      readingMemory.write(identity, {
        offset,
        expanded: [...open.current],
        anchor: anchor?.dataset.anchor ?? '',
        within: anchor ? edge - anchor.getBoundingClientRect().top : 0,
      });
    };
    const schedule = () => {
      if (ready && !frame) frame = requestAnimationFrame(update);
    };
    const scroll = () => {
      schedule();
      clearTimeout(pending);
      if (ready) pending = setTimeout(remember, 240);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    observer.observe(page);
    observer.observe(nav);
    el.addEventListener('scroll', scroll, { passive: true });
    // AppShell resets #main on a new route. Restore after that reset.
    start = requestAnimationFrame(() => {
      ready = true;
      const saved = initial.current;
      const anchor = saved && anchors.find((x) => x.dataset.anchor === saved.anchor);
      // Apply a moment link once per history entry. After the reader scrolls
      // away, returning from an archive link should keep their newer place.
      const target = moment && n + '/' + moment;
      if (
        moment &&
        reader.moments.some((m) => m.e.id === moment) &&
        (!saved || window.history.state?.chapterMoment !== target)
      ) {
        window.history.replaceState({ ...window.history.state, chapterMoment: target }, '');
        jump(moment, true);
      } else if (saved && anchor && saved.offset > 0) {
        const top =
          el.scrollTop +
          anchor.getBoundingClientRect().top -
          el.getBoundingClientRect().top -
          nav.offsetHeight -
          20 +
          saved.within;
        el.scrollTo({ top, behavior: 'instant' });
      } else el.scrollTo({ top: saved?.offset ?? firstOffset.current, behavior: 'instant' });
      update();
    });
    return () => {
      if (ready) {
        const saved = readingMemory.read(identity);
        if (saved) readingMemory.write(identity, { ...saved, expanded: [...open.current] });
        remember();
      }
      clearTimeout(highlight.current);
      clearTimeout(pending);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(start);
      observer.disconnect();
      el.removeEventListener('scroll', scroll);
    };
  }, [reader, identity, n, moment, jump]);
  const explore = useMangaTrail((s) => s.explore);
  useEffect(() => {
    explore(n);
  }, [n, explore]);
  return { root, bar, active, jump, toggle, expanded };
}
export type Reading = ReturnType<typeof useReading>;
