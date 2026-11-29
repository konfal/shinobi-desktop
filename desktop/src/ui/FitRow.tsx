import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/**
 * One (or N) full rows of cards that adapt to the available width: the
 * number of columns follows the container, and only the items that fit are
 * rendered — no half rows, nothing hidden but still focusable.
 */
export function FitRow<T>({ items, render, min = 168, gap = 16, rows = 1, className }: {
  items: readonly T[]; render: (item: T) => ReactNode; min?: number; gap?: number; rows?: number; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [cols, setCols] = useState(4);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setCols(Math.max(1, Math.floor((el.clientWidth + gap) / (min + gap))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [min, gap]);
  return (
    <div ref={ref} className={['fit-row', className].filter(Boolean).join(' ')}
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap }}>
      {items.slice(0, cols * rows).map(render)}
    </div>
  );
}
