'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/features/auth/queries';
import { failFromDbError } from '@/lib/errors';
import { fail, ok, type Result } from '@/lib/result';
import { sqlNullable } from '@/lib/rpc';
import { createClient } from '@/lib/supabase/server';
import type { GroupStatus } from './status';
import { z } from 'zod';
import {
  createGroupInputSchema,
  updateGroupInputSchema,
  type CreateGroupInput,
  type UpdateGroupInput,
} from './schemas';

const groupIdSchema = z.uuid();

function refreshGroup(groupId: string) {
  revalidatePath('/');
  revalidatePath(`/groups/${groupId}`);
}

// Shared guard for every owner/member action: signed in + valid ids.
async function guard(...ids: string[]): Promise<Result<never> | null> {
  await getCurrentUser();
  return ids.every((id) => groupIdSchema.safeParse(id).success)
    ? null
    : fail('INVALID_INPUT', 'Datos no válidos.');
}

export async function setGroupOpen(groupId: string, open: boolean): Promise<Result> {
  const invalid = await guard(groupId);
  if (invalid) return invalid;
  const supabase = await createClient();
  const { error } = await supabase.rpc('set_group_open', { p_group_id: groupId, p_open: open });
  if (error) return failFromDbError(error);
  refreshGroup(groupId);
  return ok();
}

// Returns the group's effective status after saving: extending the deadline of a group that
// closed by date (or raising the maximum of a full one) reopens it in the database.
export async function updateGroup(
  input: UpdateGroupInput,
): Promise<Result<{ status: GroupStatus }>> {
  await getCurrentUser();
  const parsed = updateGroupInputSchema.safeParse(input);
  if (!parsed.success) {
    return fail('INVALID_INPUT', parsed.error.issues[0]?.message ?? 'Revisa los datos.');
  }
  const data = parsed.data;
  const supabase = await createClient();
  const { data: status, error } = await supabase.rpc('update_group', {
    p_group_id: data.groupId,
    p_name: data.name,
    p_description: sqlNullable(data.description),
    p_event_at: data.eventAt,
    p_join_deadline: data.joinDeadline,
    p_location: sqlNullable(data.location),
    p_budget_min: sqlNullable(data.budgetMin),
    p_budget_max: sqlNullable(data.budgetMax),
    p_currency: data.currency,
    p_max_members: data.maxMembers,
    p_size_fields: data.sizeFields,
  });
  if (error || !status) return failFromDbError(error);
  refreshGroup(data.groupId);
  return ok({ status });
}

export async function deleteGroup(groupId: string, confirmName: string): Promise<Result> {
  const invalid = await guard(groupId);
  if (invalid) return invalid;
  const supabase = await createClient();
  const { error } = await supabase.rpc('delete_group', {
    p_group_id: groupId,
    p_confirm_name: confirmName,
  });
  if (error) return failFromDbError(error);
  revalidatePath('/');
  return ok();
}

export async function kickMember(groupId: string, userId: string): Promise<Result> {
  const invalid = await guard(groupId, userId);
  if (invalid) return invalid;
  const supabase = await createClient();
  const { error } = await supabase.rpc('kick_member', { p_group_id: groupId, p_user_id: userId });
  if (error) return failFromDbError(error);
  refreshGroup(groupId);
  return ok();
}

export type BannedUser = { userId: string; fullName: string; bannedAt: string };

export async function listBans(groupId: string): Promise<Result<BannedUser[]>> {
  const invalid = await guard(groupId);
  if (invalid) return invalid;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('list_bans', { p_group_id: groupId });
  if (error) return failFromDbError(error);
  return ok(
    (data ?? []).map((row) => ({
      userId: row.user_id,
      fullName: row.full_name || 'Usuario',
      bannedAt: row.banned_at,
    })),
  );
}

export async function unbanMember(groupId: string, userId: string): Promise<Result> {
  const invalid = await guard(groupId, userId);
  if (invalid) return invalid;
  const supabase = await createClient();
  const { error } = await supabase.rpc('unban_member', { p_group_id: groupId, p_user_id: userId });
  if (error) return failFromDbError(error);
  return ok();
}

export async function leaveGroup(groupId: string): Promise<Result> {
  const invalid = await guard(groupId);
  if (invalid) return invalid;
  const supabase = await createClient();
  const { error } = await supabase.rpc('leave_group', { p_group_id: groupId });
  if (error) return failFromDbError(error);
  revalidatePath('/');
  return ok();
}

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
    p_size_fields: data.sizeFields,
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
  return ok({ groupId });
}
