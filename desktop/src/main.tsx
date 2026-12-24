import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// The shared stylesheets come before App: a production build orders CSS by
// first import, and screen-level sheets (boruto/screens/entry/reading.css)
// must follow boruto.css as they do in dev, or its rules override them.
import './design/global.css';
import './design/manga.css';
import './design/features.css';
import './design/timeline.css';
import './design/chronicle.css';
import './design/arena.css';
import './design/appearances.css';
import './design/atlas.css';
import './design/intel.css';
import './design/journal.css';
import './design/updates.css';
import './design/account.css';
import './design/battles.css';
import './design/boruto.css';
import './design/controls.css';
import './design/soundtracks.css';
import { App } from './app/App';
import { applyBorutoTheme } from './boruto/theme';
import { applyTheme } from './design/theme';
import { prepareJournal } from './platform/journalDb';

applyTheme();
applyBorutoTheme();

const root = document.getElementById('root');
if (!root) throw new Error('SHINOBI: #root is missing from index.html');
// The Journal's databases (one per identity) open first, in a few milliseconds, so the Journal can stay synchronous, as on the phone.
void prepareJournal().finally(() => createRoot(root).render(<StrictMode><App /></StrictMode>));
