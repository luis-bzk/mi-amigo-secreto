import 'server-only';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { z } from 'zod';
import { getCurrentUser } from '@/features/auth/queries';
import { effectiveStatus } from '@/features/groups/status';
import { getGroupInvite } from '@/features/invites/queries';
import { CLOTHING_SIZES, INTEREST_IDS, type InterestId } from '@/features/members/interests';
import { toSizeFields } from '@/features/members/sizes';
import { createClient } from '@/lib/supabase/server';
import type { Room } from './types';

const isInterest = (value: string): value is InterestId =>
  (INTEREST_IDS as readonly string[]).includes(value);
const isSize = (value: string | null): value is (typeof CLOTHING_SIZES)[number] =>
  value != null && (CLOTHING_SIZES as readonly string[]).includes(value);

// Everything the room needs in one place. 404 when the group does not exist OR you are
// not a member (RLS returns nothing in both cases: we never reveal which one).
// Reads the session: call it inside <Suspense>.
export const getRoom = cache(async (groupId: string): Promise<Room> => {
  if (!z.uuid().safeParse(groupId).success) notFound();
  const user = await getCurrentUser();
  const supabase = await createClient();

  const [groupResult, membersResult, meResult] = await Promise.all([
    supabase
      .from('groups')
      .select(
        'id, name, description, event_at, join_deadline, location, budget_min, budget_max, currency, max_members, status, owner_id, draw_count, drawn_at, closed_reason, size_fields',
      )
      .eq('id', groupId)
      .maybeSingle(),
    supabase
      .from('group_members')
      .select('user_id, display_name, suit, joined_at')
      .eq('group_id', groupId)
      .order('joined_at'),
    supabase.rpc('get_my_member', { p_group_id: groupId }),
  ]);

  const group = groupResult.data;
  const myRow = meResult.data?.[0];
  if (!group || !myRow) notFound();

  const isOwner = group.owner_id === user.id;
  const status = effectiveStatus(group.status, group.join_deadline);
  const invite = isOwner && status === 'open' ? await getGroupInvite(group.id) : null;

  return {
    group: {
      id: group.id,
      name: group.name,
      description: group.description,
      eventAt: group.event_at,
      joinDeadline: group.join_deadline,
      location: group.location,
      budgetMin: group.budget_min,
      budgetMax: group.budget_max,
      currency: group.currency,
      maxMembers: group.max_members,
      status,
      closedReason: group.closed_reason,
      sizeFields: toSizeFields(group.size_fields),
      ownerId: group.owner_id,
      drawCount: group.draw_count,
      drawnAt: group.drawn_at,
    },
    members: (membersResult.data ?? []).map((member) => ({
      userId: member.user_id,
      displayName: member.display_name,
      suit: member.suit,
      joinedAt: member.joined_at,
      isOwner: member.user_id === group.owner_id,
      isMe: member.user_id === user.id,
    })),
    me: {
      userId: user.id,
      isOwner,
      shuffleSeen: myRow.shuffle_seen,
      revealed: myRow.revealed,
      card: {
        displayName: myRow.display_name,
        hint: myRow.hint,
        interests: myRow.interests.filter(isInterest),
        avoid: myRow.avoid ?? '',
        clothingSize: isSize(myRow.clothing_size) ? myRow.clothing_size : '',
        bottomSize: myRow.bottom_size ?? '',
        shoeSize: myRow.shoe_size ?? '',
      },
    },
    invite,
  };
});
