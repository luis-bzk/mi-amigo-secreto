import { describe, expect, it } from 'vitest';
import { dateToLocalInput, formatDate, localInputToIso, suggestedDeadline } from './dates';

describe('dates', () => {
  it('round-trips a local input value through ISO', () => {
    const iso = localInputToIso('2026-12-24T21:00');
    expect(iso).not.toBeNull();
    expect(dateToLocalInput(new Date(iso!))).toBe('2026-12-24T21:00');
  });

  it('rejects invalid local values', () => {
    expect(localInputToIso('')).toBeNull();
    expect(localInputToIso('not a date')).toBeNull();
  });

  it('suggests 3 days before the event at 23:59', () => {
    const now = new Date('2026-12-01T10:00');
    expect(suggestedDeadline('2026-12-24T21:00', now)).toBe('2026-12-21T23:59');
  });

  it('falls back to 1 hour before when the event is close', () => {
    const now = new Date('2026-12-23T10:00');
    expect(suggestedDeadline('2026-12-24T21:00', now)).toBe('2026-12-24T20:00');
  });

  it('returns empty when the event is already past', () => {
    expect(suggestedDeadline('2020-01-01T10:00', new Date('2026-01-01'))).toBe('');
  });

  it('formats in Spanish without abbreviation dots', () => {
    expect(formatDate('2026-12-24T20:00:00Z', 'day', 'UTC')).toBe('24 dic');
    expect(formatDate('2026-12-24T20:00:00Z', 'dateTime', 'UTC')).toMatch(/^24 dic,? 20:00$/);
  });
});
