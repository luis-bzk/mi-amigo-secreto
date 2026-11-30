export type Rect = { left: number; top: number; width: number; height: number };
export type Offset = { x: number; y: number };

// Never animate more than this many cards: the rest stay hidden inside the pile.
export const MAX_ANIMATED_CARDS = 20;

/** Translation that moves each card's center onto the container's center. */
export function offsetsToCenter(container: Rect, cards: Rect[]): Offset[] {
  const cx = container.left + container.width / 2;
  const cy = container.top + container.height / 2;
  return cards.map((card) => ({
    x: cx - (card.left + card.width / 2),
    y: cy - (card.top + card.height / 2),
  }));
}

/** Deterministic pseudo-random tilt in [-max, max] (stable across renders). */
export function tilt(index: number, max: number): number {
  const value = Math.sin((index + 1) * 12.9898) * 43758.5453;
  return Math.round((value - Math.floor(value) - 0.5) * 2 * max * 10) / 10;
}

/** Riffle: first half goes left, second half right (or the reverse on odd passes). */
export function riffleSide(index: number, count: number, pass: number): -1 | 1 {
  const firstHalf = index < Math.ceil(count / 2);
  return ((firstHalf ? -1 : 1) * (pass % 2 === 0 ? 1 : -1)) as -1 | 1;
}
