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
};

export type InvitePreview =
  | { reason: 'invalid'; group: null }
  | { reason: Exclude<InviteReason, 'invalid'>; group: InviteGroup };

export type GroupInvite = {
  code: string;
  token: string;
};
