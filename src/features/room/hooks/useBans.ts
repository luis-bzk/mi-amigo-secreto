'use client';

import { useState, useTransition } from 'react';
import { useToast } from '@/components/ui/Toast';
import { listBans, type BannedUser } from '@/features/groups/actions';

// Loads the banned list on demand (when the owner opens "Bloqueados").
export function useBans(groupId: string) {
  const toast = useToast();
  const [bans, setBans] = useState<BannedUser[]>([]);
  const [isLoading, startTransition] = useTransition();

  const load = (onLoaded: () => void) =>
    startTransition(async () => {
      const result = await listBans(groupId);
      if (!result.ok) {
        toast({ message: result.error.message, tone: 'error' });
        return;
      }
      setBans(result.data);
      onLoaded();
    });

  const remove = (userId: string) =>
    setBans((current) => current.filter((ban) => ban.userId !== userId));

  return { bans, load, remove, isLoading };
}
