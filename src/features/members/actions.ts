'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getCurrentUser } from '@/features/auth/queries';
import { failFromDbError } from '@/lib/errors';
import { fail, ok, type Result } from '@/lib/result';
import { sqlNullable } from '@/lib/rpc';
import { createClient } from '@/lib/supabase/server';
import { memberCardSchema, type MemberCardFormValues } from './schemas';

const updateMyMemberSchema = memberCardSchema.extend({ groupId: z.uuid() });

// Edit my card. After the draw the database keeps the old name and only updates the hints.
export async function updateMyMember(
  input: MemberCardFormValues & { groupId: string },
): Promise<Result> {
  await getCurrentUser();
  const parsed = updateMyMemberSchema.safeParse(input);
  if (!parsed.success) {
    return fail('INVALID_INPUT', parsed.error.issues[0]?.message ?? 'Revisa los datos.');
  }
  const data = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc('update_my_member', {
    p_group_id: data.groupId,
    p_display_name: data.displayName,
    p_hint: data.hint,
    p_interests: data.interests,
    p_avoid: sqlNullable(data.avoid),
    p_clothing_size: sqlNullable(data.clothingSize),
    p_bottom_size: sqlNullable(data.bottomSize),
    p_shoe_size: sqlNullable(data.shoeSize),
  });
  if (error) return failFromDbError(error);
  revalidatePath(`/groups/${data.groupId}`);
  return ok();
}
