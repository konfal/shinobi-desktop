import { useState, type ReactNode } from 'react';

import { signOut } from '@/features/account/auth';
import { leaveDevice, signOutPlan } from '@/features/account/syncRuntime';
import { SIGN_OUT_FAILED, signOutPrompt, type Prompt } from '@/features/account/ui/syncPrompts';
import type { LeaveChoice } from '@/features/account/coordinator';

import { ChoiceDialog, ConfirmDialog } from '../../ui/Dialog';

/**
 * Sign-out on the desktop: the same question as the phone (syncPrompts.ts →
 * signOutPrompt), asked in a dialog. The account's data on this computer is
 * put away *before* the session ends — kept as a private copy or removed, as
 * the user chooses — so the next screen never shows one person's data under
 * another identity. If it cannot be put away, the user stays signed in.
 */
export function useSignOut(after?: () => void): { ask: () => void; busy: boolean; dialog: ReactNode } {
  const [prompt, setPrompt] = useState<Prompt<LeaveChoice | null> | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const finish = async (choice: LeaveChoice | null) => {
    setPrompt(null);
    setBusy(true);
    try {
      if (choice) {
        try {
          await leaveDevice(choice);
        } catch (e) {
          console.error('[account] could not put the account’s data away; not signing out', e);
          setFailed(true);
          return;
        }
      }
      await signOut();
      after?.();
    } finally {
      setBusy(false);
    }
  };

  const dialog = (
    <>
      <ChoiceDialog open={!!prompt} title={prompt?.title ?? ''} body={prompt?.body ?? ''} onCancel={() => setPrompt(null)}
        choices={(prompt?.actions ?? []).map((a) => ({ label: a.label, destructive: a.destructive, onChoose: () => { void finish(a.choice); } }))} />
      <ConfirmDialog open={failed} title={SIGN_OUT_FAILED.title} body={SIGN_OUT_FAILED.body} confirm="OK"
        onConfirm={() => setFailed(false)} onCancel={() => setFailed(false)} />
    </>
  );

  return { ask: () => setPrompt(signOutPrompt(signOutPlan())), busy, dialog };
}
