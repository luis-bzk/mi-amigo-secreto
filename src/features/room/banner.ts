import type { RoomGroup } from './types';

export const MIN_MEMBERS_TO_DRAW = 3;
const SOON_MS = 48 * 60 * 60 * 1000;

export type RoomBanner =
  | { kind: 'open'; count: number; max: number }
  | { kind: 'closingSoon'; count: number; max: number; deadline: string }
  | { kind: 'full' }
  | { kind: 'needMembers'; missing: number }
  | { kind: 'closed' }
  | null;

// Status banner for the table before the draw. Drawn/finished groups have their own view.
export function roomBanner(
  group: Pick<RoomGroup, 'status' | 'maxMembers' | 'joinDeadline'>,
  count: number,
  isOwner: boolean,
  now: Date = new Date(),
): RoomBanner {
  if (group.status === 'open') {
    const msLeft = new Date(group.joinDeadline).getTime() - now.getTime();
    return msLeft <= SOON_MS
      ? { kind: 'closingSoon', count, max: group.maxMembers, deadline: group.joinDeadline }
      : { kind: 'open', count, max: group.maxMembers };
  }
  if (group.status === 'closed') {
    if (count >= group.maxMembers) return { kind: 'full' };
    if (isOwner && count < MIN_MEMBERS_TO_DRAW) {
      return { kind: 'needMembers', missing: MIN_MEMBERS_TO_DRAW - count };
    }
    return { kind: 'closed' };
  }
  return null;
}
