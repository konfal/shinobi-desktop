import { useRef } from 'react';

import { Icon } from '../ui/Icon';

import { Glyph } from './glyphs';

/** Search in the library and in the listening panel. Escape or the cross clears it. */
export function SearchBox({ value, onChange, placeholder, small }: { value: string; onChange: (query: string) => void; placeholder: string; small?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="st-search" data-small={small || undefined}>
      <Icon name="search" size={small ? 16 : 18} />
      <input ref={input} type="text" value={value} placeholder={placeholder} aria-label="Search soundtracks" onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Escape' && value) { e.preventDefault(); onChange(''); } }} />
      {value ? <button type="button" className="st-btn" aria-label="Clear search" data-tip="Clear search" onClick={() => { onChange(''); input.current?.focus(); }}><Glyph name="close" size={15} /></button> : null}
    </div>
  );
}
