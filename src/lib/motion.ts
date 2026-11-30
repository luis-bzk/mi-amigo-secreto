import type { Transition } from 'motion/react';

// Motion tokens for `motion/react`. Components never define their own springs or durations.
export const springs = {
  card: { type: 'spring', stiffness: 380, damping: 30 },
  sheet: { type: 'spring', stiffness: 420, damping: 40 },
  snappy: { type: 'spring', stiffness: 600, damping: 35 },
  gentle: { type: 'spring', stiffness: 180, damping: 22 },
} satisfies Record<string, Transition>;

export const durations = {
  fast: 0.12,
  base: 0.22,
  slow: 0.4,
} as const;

export const easings = {
  out: [0.2, 0.8, 0.2, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const stagger = {
  cards: 0.04,
  list: 0.03,
} as const;

// Used when the user prefers reduced motion: a plain short fade.
export const reducedTransition: Transition = { duration: durations.fast };
