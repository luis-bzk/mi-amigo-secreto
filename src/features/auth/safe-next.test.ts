import { describe, expect, it } from 'vitest';
import { isInvitePath, safeNext } from './safe-next';

describe('safeNext', () => {
  it.each([
    ['https://evil.com', '/'],
    ['//evil.com', '/'],
    ['/\\evil.com', '/'],
    ['javascript:alert(1)', '/'],
    ['', '/'],
    [null, '/'],
    [undefined, '/'],
    ['evil.com/path', '/'],
  ])('rejects %s', (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });

  it.each([
    ['/invite/abc', '/invite/abc'],
    ['/groups/1?x=2', '/groups/1?x=2'],
    ['/', '/'],
    ['/join', '/join'],
  ])('accepts internal path %s', (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });

  it('drops the hash and normalizes dot segments', () => {
    expect(safeNext('/groups/../invite/abc#x')).toBe('/invite/abc');
  });
});

describe('isInvitePath', () => {
  it('detects invite and join paths', () => {
    expect(isInvitePath('/invite/abc')).toBe(true);
    expect(isInvitePath('/join')).toBe(true);
    expect(isInvitePath('/groups/1')).toBe(false);
  });
});
