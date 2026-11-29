import { useSyncExternalStore } from 'react';

import { windowClassFor, type WindowClass } from '../lib/layout';

/** Re-renders on actual window resizes (not just at startup) when the class changes. */
function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

const snapshot = (): WindowClass => windowClassFor(window.innerWidth);

export function useWindowClass(): WindowClass {
  return useSyncExternalStore(subscribe, snapshot, () => 'wide');
}
