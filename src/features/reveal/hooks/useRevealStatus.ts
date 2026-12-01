'use client';

import { useState, useTransition } from 'react';
import { useToast } from '@/components/ui/Toast';
import { getRevealStatus } from '../actions';
import type { RevealStatusEntry } from '../types';

// Loads "who already saw their card" on demand (owner menu).
export function useRevealStatus(groupId: string) {
  const toast = useToast();
  const [entries, setEntries] = useState<RevealStatusEntry[]>([]);
  const [isLoading, startTransition] = useTransition();

  const load = (onLoaded: () => void) =>
    startTransition(async () => {
      const result = await getRevealStatus(groupId);
      if (!result.ok) {
        toast({ message: result.error.message, tone: 'error' });
        return;
      }
      setEntries(result.data);
      onLoaded();
    });

  return { entries, load, isLoading };
}
