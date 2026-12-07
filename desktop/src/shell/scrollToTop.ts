import { formatRoute, type Route } from '../router/routes';

/** True when `to` is exactly the page the window shows now. */
export function isCurrentRoute(to: Route): boolean {
  const href = formatRoute(to);
  return href === window.location.hash || (href === '#/' && !window.location.hash);
}

/**
 * Brings the page area back to its top: the desktop counterpart of tapping
 * the active tab on the phone. A browser smooth scroll (short, eased, and
 * interrupted by the wheel like any other), or an instant one when the
 * system asks for reduced motion. Already at the top: nothing moves.
 */
export function scrollPageToTop(): void {
  const main = document.getElementById('main');
  if (!main || main.scrollTop <= 1) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  main.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
}
