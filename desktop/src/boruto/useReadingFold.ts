import { useEffect, useState } from 'react';

/** List expansion belongs to the current visit, like the scroller in Contents. */
export function useReadingFold(name: string) {
  const [open, setOpen] = useState(() => Boolean(history.state?.readingFolds?.[name]));
  useEffect(() => {
    const path = location.hash;
    function restore() {
      if (location.hash === path) setOpen(Boolean(history.state?.readingFolds?.[name]));
    }
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [name]);

  function toggle() {
    const state = history.state;
    history.replaceState({ ...state, readingFolds: { ...state?.readingFolds, [name]: !open } }, '');
    setOpen(!open);
  }
  return [open, toggle] as const;
}
