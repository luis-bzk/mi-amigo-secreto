import type { Suit } from '@/components/cards/suits';
import type { InterestId } from '@/features/members/interests';

// My secret friend's card: the ONLY assignment the browser ever receives.
export type SecretFriend = {
  name: string;
  suit: Suit;
  hint: string;
  interests: InterestId[];
  avoid: string | null;
  /** Only the sizes the group asks for (null otherwise). */
  clothingSize: string | null;
  bottomSize: string | null;
  shoeSize: string | null;
};

// Any member: who already saw their card. Never who got whom.
export type RevealStatusEntry = {
  userId: string;
  name: string;
  revealed: boolean;
};

// Event facts shown under the revealed card.
export type EventInfo = {
  eventAt: string;
  location: string | null;
  budget: string | null;
};
