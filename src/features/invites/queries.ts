import 'server-only';
import { getCurrentUser } from '@/features/auth/queries';
import { createClient } from '@/lib/supabase/server';
import { toInvitePreview } from './mappers';
import { inviteTokenSchema } from './schemas';
import type { GroupInvite, InvitePreview } from './types';

// Data for the confirmation pop-up when opening /invite/[token].
export async function getInvitePreviewByToken(token: string): Promise<InvitePreview> {
  await getCurrentUser();
  if (!inviteTokenSchema.safeParse(token).success) return { reason: 'invalid', group: null };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_invite_preview', { p_token: token });
  if (error) return { reason: 'invalid', group: null };
  return toInvitePreview(data?.[0]);
}

// The link token and code. Only the owner gets them (the RPC enforces it).
export async function getGroupInvite(groupId: string): Promise<GroupInvite | null> {
  await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_group_invite', { p_group_id: groupId });
  const row = data?.[0];
  if (error || !row) return null;
  return { code: row.join_code, token: row.invite_token };
}
