import { describe, expect, it } from 'vitest';
import { createGroupInputSchema } from './schemas';

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

const valid = {
  name: 'Navidad Oficina',
  description: '',
  location: '',
  budgetMin: 20,
  budgetMax: 30,
  currency: 'EUR' as const,
  maxMembers: 10,
  sizeFields: [] as ('top' | 'bottom' | 'shoes')[],
  eventAt: inDays(20),
  joinDeadline: inDays(10),
  displayName: 'Sofía',
  hint: 'Me encantan las plantas',
  interests: ['plantas' as const],
  avoid: '',
  clothingSize: '' as const,
  bottomSize: '',
  shoeSize: '',
};

const issuePaths = (input: unknown) => {
  const result = createGroupInputSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('createGroupInputSchema', () => {
  it('accepts a valid group and normalizes empty optionals', () => {
    const result = createGroupInputSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBeUndefined();
      expect(result.data.clothingSize).toBeUndefined();
    }
  });

  it('requires the owner card sizes the group asks for', () => {
    expect(issuePaths({ ...valid, sizeFields: ['top', 'shoes'] })).toEqual([
      'clothingSize',
      'shoeSize',
    ]);
    expect(
      issuePaths({ ...valid, sizeFields: ['top', 'shoes'], clothingSize: 'M', shoeSize: '38' }),
    ).toEqual([]);
  });

  it('rejects a past deadline', () => {
    expect(issuePaths({ ...valid, joinDeadline: inDays(-1) })).toContain('joinDeadline');
  });

  it('rejects an event before the deadline', () => {
    expect(issuePaths({ ...valid, eventAt: inDays(5) })).toContain('eventAt');
  });

  it('rejects max below min budget', () => {
    expect(issuePaths({ ...valid, budgetMin: 50, budgetMax: 10 })).toContain('budgetMax');
  });

  it('enforces 3–50 participants', () => {
    expect(issuePaths({ ...valid, maxMembers: 2 })).toContain('maxMembers');
    expect(issuePaths({ ...valid, maxMembers: 51 })).toContain('maxMembers');
  });

  it('rejects unknown interests and more than 5', () => {
    expect(issuePaths({ ...valid, interests: ['hacking'] })).toContain('interests.0');
    expect(
      issuePaths({ ...valid, interests: ['plantas', 'cafe', 'te', 'arte', 'moda', 'cine'] }),
    ).toContain('interests');
  });

  it('rejects local dates without a zone (server input must be ISO)', () => {
    expect(issuePaths({ ...valid, eventAt: '2026-12-24T21:00' })).toContain('eventAt');
  });
});
