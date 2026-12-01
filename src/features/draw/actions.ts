'use server';

import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/features/auth/queries';
import { sendDrawEmails } from '@/features/notifications/email';
import { failFromDbError } from '@/lib/errors';
import { fail, ok, type Result } from '@/lib/result';
import { sqlNullable } from '@/lib/rpc';
import { createClient } from '@/lib/supabase/server';

const groupIdSchema = z.uuid();

// Draw (or redraw, with the exact group name as confirmation). The assignment is decided
// in Postgres; this returns only the draw count, never who got whom.
export async function drawGroup(
  groupId: string,
  confirmName?: string,
): Promise<Result<{ drawCount: number }>> {
  await getCurrentUser();
  if (!groupIdSchema.safeParse(groupId).success) return fail('INVALID_INPUT', 'Grupo no válido.');

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('draw_group', {
    p_group_id: groupId,
    p_confirm_name: sqlNullable(confirmName),
  });
  if (error || data == null) return failFromDbError(error);

  // Emails go out after the response, so the shuffle never waits for Resend.
  const drawCount = data;
  after(() => sendDrawEmails(groupId, drawCount > 1));
  revalidatePath('/');
  revalidatePath(`/groups/${groupId}`);
  return ok({ drawCount });
}

// Remember that I already watched the shuffle (so next time I only see the deck).
export async function markShuffleSeen(groupId: string): Promise<Result> {
  await getCurrentUser();
  if (!groupIdSchema.safeParse(groupId).success) return fail('INVALID_INPUT', 'Grupo no válido.');
  const supabase = await createClient();
  const { error } = await supabase.rpc('mark_shuffle_seen', { p_group_id: groupId });
  if (error) return failFromDbError(error);
  return ok();
}
