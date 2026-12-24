import type { AudioEngine } from '../core/types';

import type { SourceResolver } from './source';
import { createWebEngine } from './webEngine';

/** The desktop's sound: a window that is minimised or behind another goes on playing. */
export const BACKGROUND_PLAY = true;
export const createEngine = (resolve: SourceResolver): AudioEngine => createWebEngine({ resolve });
