'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type { MemberCardFormValues, MemberCardValues } from '@/features/members/schemas';
import { joinGroup } from '../actions';

export type JoinTarget = { token: string } | { code: string };

export type JoinError = { message: string; blocking: boolean };

// These end the flow: the user can only go back home.
const BLOCKING_CODES = new Set(['GROUP_FULL', 'GROUP_CLOSED', 'INVITE_INVALID', 'BANNED']);

export function useJoinGroup(
  form: UseFormReturn<MemberCardFormValues, unknown, MemberCardValues>,
  target: JoinTarget,
) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<JoinError | null>(null);

  const submit = form.handleSubmit((values) => {
    setError(null);
    startTransition(async () => {
      const result = await joinGroup({ ...values, ...target });
      if (result.ok) {
        router.push(`/groups/${result.data.groupId}?joined=1`);
        return;
      }
      if (result.error.code === 'NAME_TAKEN') {
        form.setError('displayName', { message: result.error.message }, { shouldFocus: true });
        return;
      }
      setError({ message: result.error.message, blocking: BLOCKING_CODES.has(result.error.code) });
    });
  });

  return { submit, isPending, error };
}
