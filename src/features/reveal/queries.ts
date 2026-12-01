import 'server-only';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { toSecretFriend } from './mappers';
import type { SecretFriend } from './types';

// For visits AFTER revealing: reveal_assignment is idempotent, so it just reads my friend's
// card again (with their latest hints). Only call it when `me.revealed` is true.
export const getSecretFriend = cache(async (groupId: string): Promise<SecretFriend | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('reveal_assignment', { p_group_id: groupId });
  const row = data?.[0];
  if (error || !row) return null;
  return toSecretFriend(row);
});
