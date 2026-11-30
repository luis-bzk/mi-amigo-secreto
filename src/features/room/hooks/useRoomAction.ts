'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useToast } from '@/components/ui/Toast';
import type { Result } from '@/lib/result';

type RunOptions = {
  success?: string;
  /** Navigate somewhere after success (e.g. home after leaving). */
  redirectTo?: string;
  onSuccess?: () => void;
};

// Runs a Server Action with pending state, toasts and a refresh of the room.
export function useRoomAction() {
  const router = useRouter();
  const toast = useToast();
  const [isPending, startTransition] = useTransition();

  const run = (action: () => Promise<Result<unknown>>, options: RunOptions = {}) =>
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        toast({ message: result.error.message, tone: 'error' });
        return;
      }
      if (options.success) toast({ message: options.success, tone: 'success' });
      options.onSuccess?.();
      if (options.redirectTo) router.push(options.redirectTo);
      else router.refresh();
    });

  return { run, isPending };
}
