import type { CSSProperties } from 'react';

import { useSaveStatus } from '@/features/scenario/store';

/** Scenario vocabulary shared by the Investigation Division and Rank Challenges (mobile scenario/ui/kit). */

export function Tag({ label, tint, filled }: { label: string; tint: string; filled?: boolean }) {
  const style: CSSProperties = filled ? { borderColor: tint, background: tint, color: 'var(--c-bg-deep)' } : { borderColor: tint, color: tint };
  return <span className="sc-tag" style={style}>{label}</span>;
}

/** Every scenario surface carries this: the characters are canonical, the events are not. */
export function OriginalTag() {
  return <Tag label="SHINOBI ORIGINAL SCENARIO" tint="var(--c-estimate)" />;
}

export function OriginalNote() {
  return <p className="caption muted">The characters are from Naruto; this situation is not. It was written for SHINOBI and never happened in the manga.</p>;
}

const SAVE_TEXT = {
  idle: 'Progress saves automatically',
  saving: 'Saving…',
  saved: 'Progress saved',
  failed: 'Couldn’t save — progress may be lost',
  memory: 'This build can’t save: progress lasts until the app closes',
} as const;

/** Reflects what actually happened to the last write (shared store). */
export function SaveIndicator() {
  const status = useSaveStatus((s) => s.status);
  return <p className="save-indicator caption" data-status={status} aria-live="polite"><span />{SAVE_TEXT[status]}</p>;
}

export function Pips({ value, max, tint, label }: { value: number; max: number; tint: string; label: string }) {
  return (
    <span className="pips" role="img" aria-label={`${label}: ${value} of ${max}`}>
      {Array.from({ length: max }, (_, i) => <i key={i} style={{ borderColor: tint, background: i < value ? tint : 'transparent' }} />)}
    </span>
  );
}
