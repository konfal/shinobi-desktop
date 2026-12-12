import { c, gradients, radius, seriesTone } from '@/boruto/design/tokens';

/**
 * Celestial Futurism on the desktop: the Boruto universe's own tokens
 * (src/boruto/design/tokens.ts, shared with the phone and unchanged)
 * exposed to CSS, scoped to `[data-universe="boruto"]`.
 *
 * Two sets of variables:
 * - `--b-*`: every Boruto colour, gradient, radius and series tone, for the
 *   Boruto screens (design/boruto.css).
 * - the desktop shell's own `--c-*` names, re-pointed at Boruto values, so
 *   the one shell (sidebar, page bar, buttons, dialogs) takes on the
 *   universe it is showing without a second shell or a second stylesheet.
 *
 * Naruto's values (design/theme.ts, on :root) are untouched: outside a
 * Boruto subtree nothing here applies.
 */

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
const grad = (stops: readonly string[], angle = '180deg') => `linear-gradient(${angle}, ${stops.join(', ')})`;

export function borutoVariables(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(c)) vars[`--b-${kebab(k)}`] = v;
  for (const [k, v] of Object.entries(radius)) vars[`--b-r-${k}`] = `${v}px`;
  vars['--b-grad-page'] = grad(gradients.page);
  vars['--b-grad-hero'] = grad(gradients.hero);
  vars['--b-grad-card'] = grad(gradients.card);
  vars['--b-grad-ability'] = grad(gradients.ability);
  vars['--b-grad-fade'] = grad(gradients.imageFade);
  for (const [series, tone] of Object.entries(seriesTone)) {
    vars[`--b-${series}-ink`] = tone.ink;
    vars[`--b-${series}-fill`] = tone.fill;
    vars[`--b-${series}-line`] = tone.line;
  }

  // The shell's names, in this universe's values.
  Object.assign(vars, {
    '--c-bg': c.bg,
    '--c-bg-deep': c.void,
    '--c-surface': c.surface,
    '--c-surface-raised': c.raised,
    '--c-surface-high': c.border,
    '--c-border': c.border,
    '--c-border-subtle': c.hairline,
    '--c-hairline': c.hairline,
    '--c-text': c.text,
    '--c-text-secondary': c.textIce,
    '--c-text-muted': c.textMuted,
    '--c-accent': c.blue,
    '--c-accent-bright': c.lightBlue,
    '--c-accent-deep': c.deepBlue,
    '--c-accent-glow': c.glowSoft,
    '--c-seal': c.lightBlue,
    '--c-glass': c.barFill,
    '--c-glass-border': c.hairlineStrong,
    '--c-scrim': c.scrim,
    '--focus': `0 0 0 2px ${c.void}, 0 0 0 4px ${c.glow}`,
  });
  return vars;
}

let installed: CSSStyleSheet | undefined;

/**
 * Installs the scoped rule once (main.tsx, next to applyTheme).
 *
 * As a constructed stylesheet, not a <style> element: the release build's
 * CSP gets hashes added by Tauri, which makes the browser ignore
 * 'unsafe-inline', so a runtime <style> is blocked there (dev has no CSP).
 * Desktop 0.2.12–0.2.16 shipped Boruto without these variables.
 */
export function applyBorutoTheme(doc: Document = document) {
  if (installed && doc.adoptedStyleSheets.includes(installed)) return;
  const body = Object.entries(borutoVariables()).map(([k, v]) => `  ${k}: ${v};`).join('\n');
  installed = new CSSStyleSheet();
  installed.replaceSync(`[data-universe="boruto"] {\n${body}\n}\n`);
  doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, installed];
}
