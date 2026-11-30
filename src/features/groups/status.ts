import type { Database } from '@/types/database';

export type GroupStatus = Database['public']['Enums']['group_status'];

export type MyGroup = {
  id: string;
  name: string;
  eventAt: string;
  joinDeadline: string;
  status: GroupStatus;
  maxMembers: number;
  memberCount: number;
  isOwner: boolean;
  revealed: boolean;
};

// Same rule as public.effective_status(): an 'open' group past its deadline counts as 'closed'.
export function effectiveStatus(
  status: GroupStatus,
  joinDeadline: string,
  now: Date = new Date(),
): GroupStatus {
  return status === 'open' && new Date(joinDeadline) < now ? 'closed' : status;
}

// What the Home list shows for each group. Dates stay ISO: the UI formats them locally.
export type GroupSummary =
  | { kind: 'reveal'; badge: 'Sorteado' }
  | { kind: 'open'; badge: 'Abierto'; deadline: string; count: number; max: number }
  | { kind: 'closed'; badge: 'Cerrado' }
  | { kind: 'event'; badge: 'Sorteado'; eventAt: string }
  | { kind: 'finished'; badge: 'Finalizado' };

export function summarizeGroup(group: MyGroup): GroupSummary {
  switch (group.status) {
    case 'open':
      return {
        kind: 'open',
        badge: 'Abierto',
        deadline: group.joinDeadline,
        count: group.memberCount,
        max: group.maxMembers,
      };
    case 'closed':
      return { kind: 'closed', badge: 'Cerrado' };
    case 'drawn':
      return group.revealed
        ? { kind: 'event', badge: 'Sorteado', eventAt: group.eventAt }
        : { kind: 'reveal', badge: 'Sorteado' };
    case 'finished':
      return { kind: 'finished', badge: 'Finalizado' };
  }
}

const PRIORITY: Record<GroupSummary['kind'], number> = {
  reveal: 0, // needs your action first
  open: 1,
  closed: 2,
  event: 3,
  finished: 4,
};

// Groups that need action first; ties by nearest event.
export function sortGroups(groups: MyGroup[]): MyGroup[] {
  return [...groups].sort((a, b) => {
    const byPriority = PRIORITY[summarizeGroup(a).kind] - PRIORITY[summarizeGroup(b).kind];
    return byPriority !== 0 ? byPriority : a.eventAt.localeCompare(b.eventAt);
  });
}
