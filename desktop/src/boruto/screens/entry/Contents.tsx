import { useEffect, useRef, useState } from 'react';

import { useBoruto } from '@/boruto/store';
import { currentSection } from './reading';

type Position = { top: number; rail: number; expanded: string[] };
type Target = { id: string; label: string };

// The router owns the hash. Keep a distinct reading position per history visit.
const positions = new Map<string, Position>();
function remember(key: string, value: Position) {
  positions.set(key, value);
  if (positions.size > 100) positions.delete(positions.keys().next().value!);
}

export function Contents({ id }: { id: string }) {
  const spoilers = useBoruto((s) => s.spoilers);
  const jumpTo = useRef<(target: string) => void>(() => {});
  const [items, setItems] = useState<Target[]>([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const main = document.getElementById('main')!;
    const rail = main.querySelector<HTMLElement>('.b-entry__aside')!;
    const article = main.querySelector<HTMLElement>('.b-entry__main')!;
    const sections = Array.from(article.querySelectorAll<HTMLElement>(':scope > section'));
    const targets = sections.map((section, i) => {
      section.id ||= 'record-' + i;
      section.tabIndex = -1;
      return { id: section.id, label: section.getAttribute('aria-label') || section.querySelector('h2')?.textContent || 'Overview' };
    });
    const path = location.hash;
    let key: string = history.state?.readingKey ?? crypto.randomUUID();
    history.replaceState({ ...history.state, readingKey: key }, '');
    const disclosures = () => Array.from(article.querySelectorAll<HTMLDetailsElement>('details[id]'));
    function save() {
      remember(key, { top: main.scrollTop, rail: rail.scrollTop, expanded: disclosures().filter(d => d.open).map(d => d.id) });
    }
    function measure() {
      const top = main.getBoundingClientRect().top;
      setActive(currentSection(sections.map(s => s.getBoundingClientRect().top - top), main.scrollHeight - main.clientHeight - main.scrollTop));
    }
    function restore() {
      const saved = positions.get(key);
      if (saved) {
        for (const d of disclosures()) d.open = saved.expanded.includes(d.id);
        main.scrollTop = saved.top;
        rail.scrollTop = saved.rail;
      }
      measure();
    }
    function pop() {
      if (location.hash !== path || !history.state?.readingKey) return;
      key = history.state.readingKey;
      requestAnimationFrame(restore);
    }
    function jump(target: string) {
      const section = sections.find(s => s.id === target);
      if (!section) return;
      save();
      key = crypto.randomUUID();
      history.pushState({ ...history.state, readingKey: key }, '');
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      save();
    }
    function track() { save(); measure(); }
    // AppShell resets #main on route changes. Restore after that reset.
    const frame = requestAnimationFrame(() => {
      setItems(targets);
      restore();
      main.addEventListener('scroll', track);
      rail.addEventListener('scroll', save);
      article.addEventListener('toggle', track, true);
    });
    window.addEventListener('popstate', pop);
    jumpTo.current = jump;
    return () => {
      cancelAnimationFrame(frame);
      main.removeEventListener('scroll', track);
      rail.removeEventListener('scroll', save);
      article.removeEventListener('toggle', track, true);
      window.removeEventListener('popstate', pop);
      jumpTo.current = () => {};
    };
  }, [id, spoilers]);

  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page" className="b-toc">
      <p className="b-label b-muted">On this page</p>
      <ol>{items.map((item, i) => (
        <li key={item.id}>
          <button type="button" aria-current={i === active ? 'location' : undefined}
            onClick={() => jumpTo.current(item.id)}>
            {item.label}
          </button>
        </li>
      ))}</ol>
    </nav>
  );
}
