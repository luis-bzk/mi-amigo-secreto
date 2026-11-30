export type Suit = 'heart' | 'diamond' | 'spade' | 'club';

// Assignment order when members join (matches join_group in the database).
export const SUIT_ORDER: readonly Suit[] = ['heart', 'spade', 'diamond', 'club'];

export function isRedSuit(suit: Suit) {
  return suit === 'heart' || suit === 'diamond';
}

export const SUIT_LABELS: Record<Suit, string> = {
  heart: 'corazones',
  diamond: 'diamantes',
  spade: 'picas',
  club: 'tréboles',
};

// Shapes centered at (0,0), roughly 24 units tall.
export const SUIT_PATHS: Record<Exclude<Suit, 'club'>, string> = {
  heart: 'M0 10 C-14 0 -12 -12 -5 -12 C-2 -12 0 -9 0 -7 C0 -9 2 -12 5 -12 C12 -12 14 0 0 10 Z',
  diamond: 'M0 -12 L9 0 L0 12 L-9 0 Z',
  spade:
    'M0 -12 C-6 -4 -13 0 -11 6 C-9 11 -3 10 -1 6 L-3 13 L3 13 L1 6 C3 10 9 11 11 6 C13 0 6 -4 0 -12 Z',
};

export const CLUB_STEM = 'M-1 3 L-3 13 L3 13 L1 3 Z';

export const HOLLY_LEAF =
  'M-14 0 Q-11 -4 -8 -3 Q-7 -7 -3 -6 Q-1 -9 2 -6 Q5 -8 7 -4 Q10 -5 14 0 Q10 5 7 4 Q5 8 2 6 Q-1 9 -3 6 Q-7 7 -8 3 Q-11 4 -14 0 Z';
