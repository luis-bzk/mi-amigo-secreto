'use server';

import { z } from 'zod';
import { getCurrentUser } from '@/features/auth/queries';
import { failFromDbError } from '@/lib/errors';
import { fail, ok, type Result } from '@/lib/result';
import { createClient } from '@/lib/supabase/server';
import { toSecretFriend } from './mappers';
import type { RevealStatusEntry, SecretFriend } from './types';

const groupIdSchema = z.uuid();

// Pull my card: marks it as revealed and returns ONLY my secret friend.
// No revalidatePath on purpose: refreshing the room would cut the reveal animation;
// the next visit renders the revealed card straight from the server.
export async function revealAssignment(groupId: string): Promise<Result<SecretFriend>> {
  await getCurrentUser();
  if (!groupIdSchema.safeParse(groupId).success) return fail('INVALID_INPUT', 'Grupo no válido.');

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('reveal_assignment', { p_group_id: groupId });
  const row = data?.[0];
  if (error || !row) return failFromDbError(error ?? { message: 'NO_ASSIGNMENT' });
  return ok(toSecretFriend(row));
}

// (Owner) Who already saw their card.
export async function getRevealStatus(groupId: string): Promise<Result<RevealStatusEntry[]>> {
  await getCurrentUser();
  if (!groupIdSchema.safeParse(groupId).success) return fail('INVALID_INPUT', 'Grupo no válido.');

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_reveal_status', { p_group_id: groupId });
  if (error || !data) return failFromDbError(error);
  return ok(
    data.map((row) => ({ userId: row.user_id, name: row.display_name, revealed: row.revealed })),
  );
}
