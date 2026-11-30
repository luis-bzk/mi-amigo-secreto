import { describe, expect, it } from 'vitest';
import { formatBudget } from './money';

const normalize = (value: string | null) => value?.replace(/ /g, ' ') ?? null;

describe('formatBudget', () => {
  it('formats a range compactly', () => {
    expect(normalize(formatBudget(20, 30, 'EUR'))).toBe('20–30 €');
  });

  it('formats open-ended budgets', () => {
    expect(normalize(formatBudget(20, null, 'EUR'))).toBe('desde 20 €');
    expect(normalize(formatBudget(null, 30, 'EUR'))).toBe('hasta 30 €');
  });

  it('returns null without budget', () => {
    expect(formatBudget(null, null, 'EUR')).toBeNull();
  });

  it('keeps decimals only when needed', () => {
    expect(normalize(formatBudget(10.5, 10.5, 'EUR'))).toBe('10,50 €');
  });
});
