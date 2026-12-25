/**
 * Whose personal data this device shows right now: an account, or null for a
 * guest. Set by account sync; read by stores that stay on the device and are
 * not put aside when the identity changes.
 */
let reader: string | null = null;
const listeners = new Set<() => void>();
export const currentReader = () => reader;
export function setReader(id: string | null) {
  if (id === reader) return;
  reader = id;
  listeners.forEach((l) => l());
}
export const onReader = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
