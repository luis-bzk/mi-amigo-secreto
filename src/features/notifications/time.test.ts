import { describe, expect, it } from 'vitest';
import { dayBucket, relativeTime } from './time';

const now = new Date('2026-12-10T10:00:00Z');

describe('dayBucket', () => {
  it('groups by calendar day in the given zone', () => {
    expect(dayBucket('2026-12-10T00:30:00Z', now, 'UTC')).toBe('today');
    expect(dayBucket('2026-12-09T23:00:00Z', now, 'UTC')).toBe('yesterday');
    expect(dayBucket('2026-12-08T23:00:00Z', now, 'UTC')).toBe('older');
    // 00:30 UTC is still the 9th in Guayaquil (UTC-5).
    expect(dayBucket('2026-12-10T00:30:00Z', now, 'America/Guayaquil')).toBe('yesterday');
  });
});

describe('relativeTime', () => {
  it('speaks Spanish with the largest sensible unit', () => {
    expect(relativeTime('2026-12-10T09:59:40Z', now)).toBe('ahora');
    expect(relativeTime('2026-12-10T09:55:00Z', now)).toBe('hace 5 minutos');
    expect(relativeTime('2026-12-10T07:00:00Z', now)).toBe('hace 3 horas');
    expect(relativeTime('2026-12-08T10:00:00Z', now)).toBe('anteayer');
  });
});
