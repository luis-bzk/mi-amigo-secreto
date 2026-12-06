'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getCurrentUser } from '@/features/auth/queries';
import { failFromDbError } from '@/lib/errors';
import { fail, ok, type Result } from '@/lib/result';
import { sqlNullable } from '@/lib/rpc';
import { createClient } from '@/lib/supabase/server';
import { toInvitePreview } from './mappers';
import { joinCodeSchema, joinGroupInputSchema, type JoinGroupInput } from './schemas';
import type { GroupInvite, InvitePreview } from './types';

// /join: look up a group by code. Rate limited in the database (10 tries / 10 min).
export async function previewByCode(code: string): Promise<Result<InvitePreview>> {
  await getCurrentUser();
  const parsed = joinCodeSchema.safeParse(code);
  if (!parsed.success) return fail('INVALID_INPUT', parsed.error.issues[0].message);

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_invite_preview', { p_code: parsed.data });
  if (error) return failFromDbError(error);
  return ok(toInvitePreview(data?.[0]));
}

export async function joinGroup(input: JoinGroupInput): Promise<Result<{ groupId: string }>> {
  await getCurrentUser();
  const parsed = joinGroupInputSchema.safeParse(input);
  if (!parsed.success) {
    return fail('INVALID_INPUT', parsed.error.issues[0]?.message ?? 'Revisa los datos.');
  }
  const data = parsed.data;

  const supabase = await createClient();
  const { data: groupId, error } = await supabase.rpc('join_group', {
    p_token: sqlNullable(data.token),
    p_code: sqlNullable(data.code),
    p_display_name: data.displayName,
    p_hint: data.hint,
    p_interests: data.interests,
    p_avoid: sqlNullable(data.avoid),
    p_clothing_size: sqlNullable(data.clothingSize),
    p_bottom_size: sqlNullable(data.bottomSize),
    p_shoe_size: sqlNullable(data.shoeSize),
  });
  if (error || !groupId) return failFromDbError(error);

  revalidatePath('/');
  revalidatePath(`/groups/${groupId}`);
  return ok({ groupId });
}

// Owner: invalidate the old link and code and get new ones.
export async function regenerateInvite(groupId: string): Promise<Result<GroupInvite>> {
  await getCurrentUser();
  if (!z.uuid().safeParse(groupId).success) return fail('INVALID_INPUT', 'Grupo no válido.');

  const supabase = await createClient();
  const { error } = await supabase.rpc('regenerate_invite', {
    p_group_id: groupId,
    p_kind: 'both',
  });
  if (error) return failFromDbError(error);

  const { data, error: readError } = await supabase.rpc('get_group_invite', {
    p_group_id: groupId,
  });
  const row = data?.[0];
  if (readError || !row) return failFromDbError(readError);
  return ok({ code: row.join_code, token: row.invite_token });
}
