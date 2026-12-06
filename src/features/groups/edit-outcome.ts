import type { Database } from '@/types/database';
import type { GroupStatus } from './status';

export type CloseReason = Database['public']['Enums']['group_close_reason'];

type Before = { status: GroupStatus; closedReason: CloseReason | null };

export type EditOutcome =
  { kind: 'reopened'; deadline: string } | { kind: 'stillClosedManual' } | { kind: 'saved' };

/**
 * What to tell the owner after saving the group form.
 * `before.status` is the EFFECTIVE status (an open group past its deadline counts as
 * closed); `after` is the effective status returned by update_group.
 */
export function editOutcome(before: Before, after: GroupStatus, deadline: string): EditOutcome {
  if (before.status === 'closed' && after === 'open') return { kind: 'reopened', deadline };
  if (after === 'closed' && before.closedReason === 'manual') return { kind: 'stillClosedManual' };
  return { kind: 'saved' };
}

/** Closed by hand: changing the dates will NOT reopen it (the form warns beforehand). */
export const isClosedByHand = (before: Before) =>
  before.status === 'closed' && before.closedReason === 'manual';
