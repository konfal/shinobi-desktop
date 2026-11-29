import { useMemo, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';

import { formatRoute, parseRoute, type Route } from './routes';

/**
 * Minimal hash router: the location hash is the single source of truth, so
 * the webview's own back/forward (and Alt+←/→) just work. No dependency.
 */

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

const getHash = () => window.location.hash;

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  return useMemo(() => parseRoute(hash), [hash]);
}

export function navigate(to: Route, opts: { replace?: boolean } = {}) {
  const href = formatRoute(to);
  if (href === window.location.hash || (href === '#/' && !window.location.hash)) return;
  if (opts.replace) {
    window.history.replaceState(window.history.state, '', href);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = href.slice(1);
  }
}

export const goBack = () => window.history.back();
export const goForward = () => window.history.forward();

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: Route;
  children?: ReactNode;
}

/** A real anchor (focusable, keyboard-activatable, shows its target) for an in-app route. */
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    // Keep everything in this window: modified clicks would otherwise try to open a new one.
    if (!e.defaultPrevented && (e.ctrlKey || e.metaKey || e.shiftKey)) {
      e.preventDefault();
      navigate(to);
    }
  };
  return <a href={formatRoute(to)} onClick={handle} {...rest}>{children}</a>;
}
