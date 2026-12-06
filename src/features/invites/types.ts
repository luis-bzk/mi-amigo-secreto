import type { SizeField } from '@/features/members/sizes';

export type InviteReason = 'ok' | 'invalid' | 'already_member' | 'banned' | 'closed' | 'full';

export type InviteGroup = {
  id: string;
  name: string;
  ownerName: string;
  memberCount: number;
  maxMembers: number;
  eventAt: string;
  joinDeadline: string;
  location: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  currency: string;
  /** Sizes the organizer asks for (the join form shows only these). */
  sizeFields: SizeField[];
};

export type InvitePreview =
  | { reason: 'invalid'; group: null }
  | { reason: Exclude<InviteReason, 'invalid'>; group: InviteGroup };

export type GroupInvite = {
  code: string;
  token: string;
};
