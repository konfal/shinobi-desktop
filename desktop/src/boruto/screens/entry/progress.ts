import { useEffect } from 'react';

import { useBoruto } from '@/boruto/store';

/**
 * Reading progress: the furthest point scrolled through in the app's main
 * column, as the phone measures it on its own scroller. A page that fits
 * in the window is read in full as soon as it is shown.
 */
export function useReadProgress(id: string) {
  const read = useBoruto((s) => s.read);
  const visit = useBoruto((s) => s.visit);
  useEffect(() => { visit(id); }, [id, visit]);
  useEffect(() => {
    const main = document.getElementById('main');
    if (!main) return;
    let t = 0;
    const measure = () => {
      t = 0;
      if (main.scrollHeight > 0) read(id, (main.scrollTop + main.clientHeight) / main.scrollHeight);
    };
    const onScroll = () => { if (!t) t = window.setTimeout(measure, 250); };
    const first = window.setTimeout(measure, 400);
    main.addEventListener('scroll', onScroll, { passive: true });
    return () => { main.removeEventListener('scroll', onScroll); window.clearTimeout(t); window.clearTimeout(first); };
  }, [id, read]);
}
