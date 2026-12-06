import type { Suit } from '@/components/cards/suits';
import type { CloseReason } from '@/features/groups/edit-outcome';
import type { SizeField } from '@/features/members/sizes';
import type { GroupStatus } from '@/features/groups/status';
import type { GroupInvite } from '@/features/invites/types';
import type { MemberCardFormValues } from '@/features/members/schemas';

export type RoomGroup = {
  id: string;
  name: string;
  description: string | null;
  eventAt: string;
  joinDeadline: string;
  location: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  currency: string;
  maxMembers: number;
  /** Effective status (an open group past its deadline counts as closed). */
  status: GroupStatus;
  /** Why it is closed (stored status 'closed'): deadline, manual or full. */
  closedReason: CloseReason | null;
  /** Sizes every card must give (clothes as gifts). Empty: none. */
  sizeFields: SizeField[];
  ownerId: string;
  drawCount: number;
  /** When the last draw (or redraw) happened. */
  drawnAt: string | null;
};

// What everyone at the table can see about a card: name and suit only (RLS).
export type RoomMember = {
  userId: string;
  displayName: string;
  suit: Suit;
  joinedAt: string;
  isOwner: boolean;
  isMe: boolean;
};

export type RoomMe = {
  userId: string;
  isOwner: boolean;
  shuffleSeen: boolean;
  revealed: boolean;
  card: MemberCardFormValues;
};

export type Room = {
  group: RoomGroup;
  members: RoomMember[];
  me: RoomMe;
  /** Only for the owner while registrations are open. */
  invite: GroupInvite | null;
};

/** Why registrations are closed, for the status banner. */
export type ClosedReason = 'full' | 'other';
