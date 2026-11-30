import { describe, expect, it } from 'vitest';
import { offsetsToCenter, riffleSide, tilt } from './geometry';

describe('offsetsToCenter', () => {
  it('moves every card center onto the container center', () => {
    const container = { left: 0, top: 0, width: 300, height: 400 };
    const cards = [
      { left: 0, top: 0, width: 100, height: 140 },
      { left: 200, top: 260, width: 100, height: 140 },
    ];
    expect(offsetsToCenter(container, cards)).toEqual([
      { x: 100, y: 130 },
      { x: -100, y: -130 },
    ]);
  });
});

describe('tilt', () => {
  it('stays within the range and is stable', () => {
    for (let i = 0; i < 50; i += 1) {
      expect(Math.abs(tilt(i, 8))).toBeLessThanOrEqual(8);
      expect(tilt(i, 8)).toBe(tilt(i, 8));
    }
  });
});

describe('riffleSide', () => {
  it('splits the deck in two halves and alternates per pass', () => {
    expect([0, 1, 2, 3].map((i) => riffleSide(i, 4, 0))).toEqual([-1, -1, 1, 1]);
    expect([0, 1, 2, 3].map((i) => riffleSide(i, 4, 1))).toEqual([1, 1, -1, -1]);
  });
});
