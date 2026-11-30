'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/features/auth/queries';
import { failFromDbError } from '@/lib/errors';
import { fail, ok, type Result } from '@/lib/result';
import { sqlNullable } from '@/lib/rpc';
import { createClient } from '@/lib/supabase/server';
import { createGroupInputSchema, type CreateGroupInput } from './schemas';

export async function createGroup(input: CreateGroupInput): Promise<Result<{ groupId: string }>> {
  await getCurrentUser();

  const parsed = createGroupInputSchema.safeParse(input);
  if (!parsed.success) {
    return fail('INVALID_INPUT', parsed.error.issues[0]?.message ?? 'Revisa los datos.');
  }
  const data = parsed.data;

  const supabase = await createClient();
  const { data: groupId, error } = await supabase.rpc('create_group', {
    p_name: data.name,
    p_description: sqlNullable(data.description),
    p_event_at: data.eventAt,
    p_join_deadline: data.joinDeadline,
    p_location: sqlNullable(data.location),
    p_budget_min: sqlNullable(data.budgetMin),
    p_budget_max: sqlNullable(data.budgetMax),
    p_currency: data.currency,
    p_max_members: data.maxMembers,
    p_display_name: data.displayName,
    p_hint: data.hint,
    p_interests: data.interests,
    p_avoid: sqlNullable(data.avoid),
    p_clothing_size: sqlNullable(data.clothingSize),
    p_shoe_size: sqlNullable(data.shoeSize),
  });

  if (error || !groupId) return failFromDbError(error);

  revalidatePath('/');
  return ok({ groupId });
}
