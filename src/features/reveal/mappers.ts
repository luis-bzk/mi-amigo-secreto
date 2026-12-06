import { INTEREST_IDS, type InterestId } from '@/features/members/interests';
import type { Database } from '@/types/database';
import type { RevealStatusEntry, SecretFriend } from './types';

type FriendRow = Database['public']['Functions']['reveal_assignment']['Returns'][number];
type StatusRow = Database['public']['Functions']['get_reveal_status']['Returns'][number];

export const toRevealStatusEntry = (row: StatusRow): RevealStatusEntry => ({
  userId: row.user_id,
  name: row.display_name,
  revealed: row.revealed,
});

const isInterest = (value: string): value is InterestId =>
  (INTEREST_IDS as readonly string[]).includes(value);

const orNull = (value: string | null | undefined) => (value?.trim() ? value.trim() : null);

export function toSecretFriend(row: FriendRow): SecretFriend {
  return {
    name: row.display_name,
    suit: row.suit,
    hint: row.hint,
    interests: (row.interests ?? []).filter(isInterest),
    avoid: orNull(row.avoid),
    clothingSize: orNull(row.clothing_size),
    bottomSize: orNull(row.bottom_size),
    shoeSize: orNull(row.shoe_size),
  };
}
