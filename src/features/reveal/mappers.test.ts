import { describe, expect, it } from 'vitest';
import { toSecretFriend } from './mappers';

const row = {
  display_name: 'Lucía',
  suit: 'heart' as const,
  hint: 'Me encantan las plantas',
  interests: ['plantas', 'inventado', 'cafe'],
  avoid: '  ',
  clothing_size: 'M',
  bottom_size: '',
  shoe_size: '',
};

describe('toSecretFriend', () => {
  it('keeps known interests only and turns blank optionals into null', () => {
    expect(toSecretFriend(row)).toEqual({
      name: 'Lucía',
      suit: 'heart',
      hint: 'Me encantan las plantas',
      interests: ['plantas', 'cafe'],
      avoid: null,
      clothingSize: 'M',
      bottomSize: null,
      shoeSize: null,
    });
  });
});
