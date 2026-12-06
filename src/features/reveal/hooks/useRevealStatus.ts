'use client';

import { useState, useTransition } from 'react';
import { useToast } from '@/components/ui/Toast';
import { getRevealStatus } from '../actions';
import type { RevealStatusEntry } from '../types';

// "Who already saw their card". Starts with the list rendered on the server and
// refreshes it on demand (when the sheet opens), so it is never stale for long.
export function useRevealStatus(groupId: string, initial: RevealStatusEntry[]) {
  const toast = useToast();
  const [entries, setEntries] = useState(initial);
  const [isLoading, startTransition] = useTransition();

  const refresh = () =>
    startTransition(async () => {
      const result = await getRevealStatus(groupId);
      if (!result.ok) {
        toast({ message: result.error.message, tone: 'error' });
        return;
      }
      setEntries(result.data);
    });

  return { entries, refresh, isLoading };
}
