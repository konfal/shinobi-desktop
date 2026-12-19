/**
 * Saved investigation progress. Each case keeps its whole working state
 * (case file, wall, hypotheses, chronology, report draft), so a player can
 * leave mid-thought and return to exactly where they were.
 */
import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {orderedWriter} from '../investigation/writes';
import { persistence,persistStorage } from '@/services/storage/persist';

import { mobileCases } from '../investigation/platform';
import { classicTrail } from '../investigation/trail';
import { evaluateReport } from './engine/report';
import { getCase } from './cases';
import type { CaseSpec, Difficulty } from './engine/schema';
import { newProgress, type CaseProgress, type Feedback, type Step } from './engine/state';

export interface CaseRecord { snapshot?:CaseProgress; review?:ReturnType<typeof evaluateReport>; caseId: string; difficulty: Difficulty; score: number; grade: string; at: number }

export interface SoundSettings { enabled: boolean; ambience: boolean; volume: number; captions: boolean }

interface IntelState {
  cases: Record<string, CaseProgress>;
  active?: string;
  records: CaseRecord[];
  sound: SoundSettings;
  start: (caseId: string, difficulty: Difficulty) => void;
  abandon: (caseId: string) => void;
  setActive: (caseId: string | undefined) => void;
  /** Applies an engine action and returns its feedback. */
  run: (caseId: string, action: (st: CaseProgress) => Step | CaseProgress) => Feedback[];
  record: (r: CaseRecord) => void;
  setSound: (patch: Partial<SoundSettings>) => void;
}

export const useDossierSave=create<{status:string;loaded:boolean}>(()=>({status:'Opening case file…',loaded:false}))
const storage={...persistStorage,setItem:orderedWriter((k,v)=>persistStorage.setItem(k,v),state=>{
 useDossierSave.setState({status:persistence==='memory'?'Memory only':state==='failed'?'Save failed · edit to retry':state==='saved'?'':'Saving…'})
})}
export const useIntel = create<IntelState>()(
  persist(
    (set, get) => ({
      cases: {},
      active: undefined,
      records: [],
      sound: { enabled: true, ambience: true, volume: 0.6, captions: false },
      start: (caseId, difficulty) => {
        if(mobileCases&&!useDossierSave.getState().loaded)return
        const spec = getCase(caseId);
        if (!spec) return;
        set((s) => ({ cases: { ...s.cases, [caseId]: {...newProgress(spec, difficulty, Date.now()),proofVersion:mobileCases?2:undefined} }, active: caseId }));
      },
      abandon: (caseId) => set((s) => {
        const cases = { ...s.cases };
        delete cases[caseId];
        return { cases, active: s.active === caseId ? undefined : s.active };
      }),
      setActive: (active) => set({ active }),
      run: (caseId, action) => {
        const st = get().cases[caseId];
        if (!st) return [];
        const out = action(st);
        const step: Step = 'state' in out ? out : { state: out, feedback: [] };
        const spec=getCase(caseId);
        if (spec && step.state !== st) {
          const next=mobileCases?classicTrail(spec,st,step):step.state;
          const filed=mobileCases&&!st.submitted && next.submitted;
          set((s) => ({cases:{...s.cases,[caseId]:next},...(filed?{records:[{caseId,difficulty:next.difficulty,...filed,snapshot:next,review:evaluateReport(spec,next)},...s.records]}:{})}));
        }
        if (step.feedback.length) pushToasts(step.feedback);
        return step.feedback;
      },
      record: (r) => set((s) => ({ records: [r, ...s.records.filter((x) => !(x.caseId === r.caseId && x.difficulty === r.difficulty && x.at === r.at))] })),
      setSound: (patch) => set((s) => ({ sound: { ...s.sound, ...patch } })),
    }),
    {
      name: 'shinobi-intel',
      merge:(saved,current)=>{
        const old=saved as Partial<IntelState>|undefined;
        const cases={...old?.cases};
        for(const [id,p] of Object.entries(cases))if(!p.submitted)cases[id]={...p,proofVersion:mobileCases?2:undefined};
        return {...current,...old,cases};
      },
      version: 1,
      storage: createJSONStorage(() => mobileCases?storage:persistStorage),
      onRehydrateStorage:()=> (_,error)=>useDossierSave.setState({loaded:!error,status:error?'Could not load the case file. Reopen to retry.':''}),
      partialize: ({ cases, active, records, sound }) => ({ cases, active, records, sound }),
    },
  ),
);

/** The case spec and the player's progress in it. */
export function useCaseProgress(caseId: string): { spec?: CaseSpec; st?: CaseProgress } {
  const st = useIntel((s) => s.cases[caseId]);
  const spec = useMemo(() => getCase(caseId), [caseId]);
  return { spec, st };
}

/* ------------------------------------------------------------------ */
/* Transient feedback (not persisted)                                  */
/* ------------------------------------------------------------------ */

export interface Toast extends Feedback { key: number }

interface ToastState { toasts: Toast[]; dismiss: (key: number) => void }

let seq = 0;
export const useToasts = create<ToastState>()((set) => ({
  toasts: [],
  dismiss: (key) => set((s) => ({ toasts: s.toasts.filter((t) => t.key !== key) })),
}));

/** Shows the important feedback; routine "info" lines are shown inline by screens instead. */
export function pushToasts(fb: Feedback[]) {
  const keep = fb.filter((f) => f.kind !== 'info');
  if (!keep.length) return;
  useToasts.setState((s) => ({ toasts: [...s.toasts, ...keep.map((f) => ({ ...f, key: ++seq }))].slice(-4) }));
}
