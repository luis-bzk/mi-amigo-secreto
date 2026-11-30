import { describe, expect, it } from 'vitest';
import { roomBanner } from './banner';

const now = new Date('2026-12-10T12:00:00Z');
const group = (status: 'open' | 'closed' | 'drawn', deadline = '2026-12-20T00:00:00Z') => ({
  status,
  maxMembers: 10,
  joinDeadline: deadline,
});

describe('roomBanner', () => {
  it('open shows the count', () => {
    expect(roomBanner(group('open'), 4, false, now)).toEqual({ kind: 'open', count: 4, max: 10 });
  });

  it('open with < 48h left warns it closes soon', () => {
    expect(roomBanner(group('open', '2026-12-11T12:00:00Z'), 4, false, now)?.kind).toBe(
      'closingSoon',
    );
  });

  it('closed and full', () => {
    expect(roomBanner(group('closed'), 10, false, now)).toEqual({ kind: 'full' });
  });

  it('closed with fewer than 3 tells the owner how many are missing', () => {
    expect(roomBanner(group('closed'), 1, true, now)).toEqual({ kind: 'needMembers', missing: 2 });
    expect(roomBanner(group('closed'), 1, false, now)).toEqual({ kind: 'closed' });
  });

  it('drawn has no table banner', () => {
    expect(roomBanner(group('drawn'), 5, true, now)).toBeNull();
  });
});
