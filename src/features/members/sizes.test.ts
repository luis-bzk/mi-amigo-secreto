import { describe, expect, it } from 'vitest';
import { toSizeFields } from './sizes';

describe('toSizeFields', () => {
  it('keeps known values in canonical order without duplicates', () => {
    expect(toSizeFields(['shoes', 'bogus', 'top', 'shoes'])).toEqual(['top', 'shoes']);
  });

  it('handles empty input', () => {
    expect(toSizeFields(null)).toEqual([]);
    expect(toSizeFields([])).toEqual([]);
  });
});
