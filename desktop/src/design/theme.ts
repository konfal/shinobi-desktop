import { color, elements, fontFamily, motion, radius, space, type ElementKey } from '@/design-system/tokens';

/**
 * SHINOBI's design tokens (src/design-system/tokens.ts, shared with mobile)
 * exposed to the desktop stylesheet as CSS custom properties. Colours,
 * element themes, spacing, radii, font families and durations are the
 * mobile values — the desktop only adds what a large, pointer-driven window
 * needs (fluid type scale, layout widths), defined in global.css.
 */

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

export function tokenVariables(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(color)) vars[`--c-${kebab(k)}`] = v;
  for (const [k, v] of Object.entries(space)) vars[`--s-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(radius)) vars[`--r-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(fontFamily)) vars[`--f-${kebab(k)}`] = `'${v}'`;
  for (const [k, v] of Object.entries(motion.duration)) vars[`--d-${k}`] = `${v}ms`;
  for (const [k, e] of Object.entries(elements)) {
    vars[`--el-${k}`] = e.primary;
    vars[`--el-${k}-2`] = e.secondary;
    vars[`--el-${k}-glow`] = e.glow;
  }
  return vars;
}

export function applyTheme(root: HTMLElement = document.documentElement) {
  for (const [k, v] of Object.entries(tokenVariables())) root.style.setProperty(k, v);
}

/** Inline style that tints a component with one element theme (accent edge, kanji, glow). */
export function elementStyle(key: ElementKey): Record<string, string> {
  const e = elements[key];
  return {
    '--el': e.primary,
    '--el-2': e.secondary,
    '--el-glow': e.glow,
    '--el-atmo-1': e.atmosphere[0],
    '--el-atmo-2': e.atmosphere[1],
    '--el-atmo-3': e.atmosphere[2],
  };
}
