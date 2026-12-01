'use client';

import { useState, useTransition } from 'react';
import { useToast } from '@/components/ui/Toast';
import { deleteAccount, getDeletionImpact } from '../actions';
import type { DeletionImpact } from '../impact';

type Step = 'idle' | 'impact' | 'confirm';

// Two confirmations: 1) see the real impact  2) type ELIMINAR. On success the action
// redirects to /login, so only failures come back here.
export function useDeleteAccount() {
  const toast = useToast();
  const [step, setStep] = useState<Step>('idle');
  const [impact, setImpact] = useState<DeletionImpact | null>(null);
  const [isPending, startTransition] = useTransition();

  const start = () =>
    startTransition(async () => {
      const result = await getDeletionImpact();
      if (!result.ok) {
        toast({ message: result.error.message, tone: 'error' });
        return;
      }
      setImpact(result.data);
      setStep('impact');
    });

  const confirm = () =>
    startTransition(async () => {
      const result = await deleteAccount();
      if (!result.ok) toast({ message: result.error.message, tone: 'error' });
    });

  return {
    step,
    impact,
    isPending,
    start,
    next: () => setStep('confirm'),
    cancel: () => setStep('idle'),
    confirm,
  };
}
