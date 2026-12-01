import { describe, expect, it } from 'vitest';
import { isEmptyImpact, summarizeImpact } from './impact';

describe('summarizeImpact', () => {
  it('splits my groups by what will happen to them', () => {
    const impact = summarizeImpact([
      { group_name: 'Mi familia', impact: 'deleted' },
      { group_name: 'Oficina', impact: 'draw_undone' },
      { group_name: 'Amigos', impact: 'left' },
      { group_name: 'Pádel', impact: 'left' },
    ]);
    expect(impact).toEqual({
      deleted: ['Mi familia'],
      drawUndone: ['Oficina'],
      left: ['Amigos', 'Pádel'],
    });
    expect(isEmptyImpact(impact)).toBe(false);
  });

  it('is empty without groups', () => {
    expect(isEmptyImpact(summarizeImpact([]))).toBe(true);
  });
});
