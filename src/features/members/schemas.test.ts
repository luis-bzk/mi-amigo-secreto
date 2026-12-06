import { describe, expect, it } from 'vitest';
import { cardSchemaFor } from './schemas';

const base = { displayName: 'Lucía', hint: 'Me encantan las plantas', interests: [] };

describe('cardSchemaFor', () => {
  it('asks only for the sizes the group uses', () => {
    const result = cardSchemaFor(['top', 'shoes']).safeParse({ ...base, clothingSize: 'M' });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(['shoeSize']);
  });

  it('passes when every required size is filled', () => {
    expect(
      cardSchemaFor(['top', 'bottom', 'shoes']).safeParse({
        ...base,
        clothingSize: 'M',
        bottomSize: '32',
        shoeSize: '38',
      }).success,
    ).toBe(true);
  });

  it('requires nothing when the group has no clothes', () => {
    expect(cardSchemaFor([]).safeParse(base).success).toBe(true);
  });
});
