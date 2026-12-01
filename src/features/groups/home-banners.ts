import { MIN_MEMBERS_TO_DRAW } from '@/features/room/banner';
import type { MyGroup } from './status';

// Computed from the REAL state of my groups (not from notifications), so they never go stale.
export type HomeBanner =
  | { kind: 'reveal'; groupId: string; name: string }
  | { kind: 'deadline'; groupId: string; name: string; deadline: string }
  | { kind: 'ready'; groupId: string; name: string }
  | { kind: 'event'; groupId: string; name: string; eventAt: string };

const HOUR = 60 * 60 * 1000;
export const MAX_HOME_BANNERS = 2;

const within = (iso: string, now: Date, hours: number) => {
  const diff = new Date(iso).getTime() - now.getTime();
  return diff > 0 && diff <= hours * HOUR;
};

// In priority order; at most 2 on screen ("discover your friend" always first).
export function homeBanners(groups: MyGroup[], now: Date): HomeBanner[] {
  const banners: HomeBanner[] = [];
  const base = (group: MyGroup) => ({ groupId: group.id, name: group.name });

  for (const group of groups) {
    if (group.status === 'drawn' && !group.revealed)
      banners.push({ kind: 'reveal', ...base(group) });
  }
  for (const group of groups) {
    if (group.isOwner && group.status === 'open' && within(group.joinDeadline, now, 48)) {
      banners.push({ kind: 'deadline', ...base(group), deadline: group.joinDeadline });
    }
  }
  for (const group of groups) {
    if (group.isOwner && group.status === 'closed' && group.memberCount >= MIN_MEMBERS_TO_DRAW) {
      banners.push({ kind: 'ready', ...base(group) });
    }
  }
  for (const group of groups) {
    if (group.status === 'drawn' && within(group.eventAt, now, 72)) {
      banners.push({ kind: 'event', ...base(group), eventAt: group.eventAt });
    }
  }
  return banners.slice(0, MAX_HOME_BANNERS);
}
