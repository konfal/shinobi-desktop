/**
 * Saved scenario progress, shared by investigations and rank challenges.
 *
 * Each scenario keeps one play in progress (with its difficulty), plus a
 * short history of finished runs. Writes go through `persistStorage` (SQLite
 * on device), and the save indicator reflects what actually happened to the
 * last write — it never claims "saved" before the write has succeeded.
 */
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

import { persistence, persistStorage } from '@/services/storage/persist';

import {orderedWriter} from '../investigation/writes';
import { mobileCases } from '../investigation/platform';
import { sceneTrail } from '../investigation/trail';
import { getScenario } from './content';
import { evaluateInvestigation, evaluateTrial,missingFromDraft } from './evaluate';
import { newPlay, type Play, type Step } from './engine';
import type { Difficulty } from './schema';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed' | 'memory';

export interface RunRecord {
  snapshot?:Play;
  review?:ReturnType<typeof evaluateInvestigation>;
  scenarioId: string;
  difficulty?: Difficulty;
  /** Investigation outcome or rank-challenge ending grade. */
  outcome: string;
  title: string;
  at: number;
}

interface SaveState { status: SaveStatus; at?: number }
export const useSaveStatus = create<SaveState>()(() => ({ status: persistence === 'memory' ? 'memory' : 'idle' }));

/** Storage that reports the fate of each write. */
const trackedStorage: StateStorage = {
  getItem: (k) => persistStorage.getItem(k),
  removeItem: (k) => persistStorage.removeItem(k),
  setItem: orderedWriter((k,v)=>persistStorage.setItem(k,v),status=>useSaveStatus.setState({status:persistence==='memory'?'memory':status,at:status==='saved'?Date.now():undefined})),
};

export const useSceneLoad=create<{state:'loading'|'ready'|'error'}>(()=>({state:'loading'}));
interface ScenarioState {
  plays: Record<string, Play>;
  history: RunRecord[];
  start: (scenarioId: string, difficulty?: Difficulty) => void;
  abandon: (scenarioId: string) => void;
  /** Applies an engine action to a scenario's play. */
  run: (scenarioId: string, action: (p: Play) => Step | Play) => void;
  /** Files an investigation report (or records a finished challenge). */
  finish: (scenarioId: string) => void;
  /** Genin: take a wrong conclusion back once. */
  reconsider: (scenarioId: string) => void;
}

export const useScenarios = create<ScenarioState>()(
  persist(
    (set, get) => ({
      plays: {},
      history: [],
      start: (scenarioId, difficulty) => {
        if(mobileCases&&useSceneLoad.getState().state!=='ready')return
        const sc = getScenario(scenarioId);
        if (!sc) return;
        set((s) => ({ plays: { ...s.plays, [scenarioId]: {...newPlay(sc, difficulty, Date.now()),proofVersion:mobileCases?2:undefined} } }));
      },
      abandon: (scenarioId) => set((s) => {
        const plays = { ...s.plays };
        delete plays[scenarioId];
        return { plays };
      }),
      run: (scenarioId, action) => {
        const p = get().plays[scenarioId];
        if (!p) return;
        const out = action(p);
        let next = 'play' in out ? out.play : out;
        const spec=getScenario(scenarioId);
        if(mobileCases&&next!==p && spec?.kind==='investigation')next=sceneTrail(spec,p,next);
        if (next !== p) set((s) => ({ plays: { ...s.plays, [scenarioId]: next } }));
        if (next.phase === 'done' && p.phase !== 'done' && next.kind === 'trial') get().finish(scenarioId);
      },
      finish: (scenarioId) => {
        const sc = getScenario(scenarioId);
        const p = get().plays[scenarioId];
        if (!sc || !p) return;
        let record: RunRecord;
        let next: Play = p;
        if (sc.kind === 'investigation') {
          if (p.phase !== 'report'||(!mobileCases&&missingFromDraft(sc,p).length)) return;
          const r = evaluateInvestigation(sc, p);
          next = { ...p, phase: 'done', attempts: p.attempts + 1, updatedAt: Date.now() };
          record = { ...(mobileCases?{snapshot:p, review:r}:{}), scenarioId, difficulty: p.difficulty, outcome: r.outcome, title: r.headline, at: Date.now() };
        } else {
          if (p.phase !== 'done') return;
          const r = evaluateTrial(sc, p);
          record = { scenarioId, outcome: r.ending.grade, title: r.ending.title, at: Date.now() };
        }
        set((s) => ({ plays: { ...s.plays, [scenarioId]: next }, history: [record, ...s.history] }));
      },
      reconsider: (scenarioId) => {
        const sc = getScenario(scenarioId);
        const p = get().plays[scenarioId];
        if (!sc || sc.kind !== 'investigation' || !p || p.phase !== 'done') return;
        // Evaluated as it was when filed (attempts counted the filing).
        const r = evaluateInvestigation(sc, { ...p, attempts: p.attempts - 1 });
        if (!r.canRetry) return;
        set((s) => ({ plays: { ...s.plays, [scenarioId]: { ...p, phase: 'report', updatedAt: Date.now() } } }));
      },
    }),
    {
      name: 'shinobi-scenarios',
      onRehydrateStorage:()=>{useSceneLoad.setState({state:'loading'});return (_,error)=>useSceneLoad.setState({state:error?'error':'ready'})},
      merge:(saved,current)=>{
        const old=saved as Partial<ScenarioState>|undefined;
        const plays={...old?.plays};
        for(const [id,p] of Object.entries(plays))if(p.kind==='investigation'&&p.phase!=='done')plays[id]={...p,proofVersion:mobileCases?2:undefined};
        return {...current,...old,plays};
      },
      version: 1,
      storage: createJSONStorage(() => trackedStorage),
      partialize: ({ plays, history }) => ({ plays, history }),
    },
  ),
);

/** The latest finished run of a scenario (any difficulty). */
export function lastRun(history: RunRecord[], scenarioId: string, difficulty?: Difficulty): RunRecord | undefined {
  return history.find((r) => r.scenarioId === scenarioId && (!difficulty || r.difficulty === difficulty));
}
