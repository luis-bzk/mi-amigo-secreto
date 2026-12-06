import { toSizeFields } from '@/features/members/sizes';
import type { Database } from '@/types/database';
import type { InviteReason, InvitePreview } from './types';

type PreviewRow = Database['public']['Functions']['get_invite_preview']['Returns'][number];

const REASONS: readonly InviteReason[] = [
  'ok',
  'invalid',
  'already_member',
  'banned',
  'closed',
  'full',
];

export function toInvitePreview(row: PreviewRow | undefined): InvitePreview {
  const reason = REASONS.includes(row?.reason as InviteReason)
    ? (row!.reason as InviteReason)
    : 'invalid';
  if (!row || reason === 'invalid' || !row.group_id) return { reason: 'invalid', group: null };

  return {
    reason,
    group: {
      id: row.group_id,
      name: row.name,
      ownerName: row.owner_name,
      memberCount: row.member_count,
      maxMembers: row.max_members,
      eventAt: row.event_at,
      joinDeadline: row.join_deadline,
      location: row.location,
      budgetMin: row.budget_min,
      budgetMax: row.budget_max,
      currency: row.currency,
      sizeFields: toSizeFields(row.size_fields),
    },
  };
}
