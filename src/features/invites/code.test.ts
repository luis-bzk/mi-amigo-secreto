import { describe, expect, it } from 'vitest';
import {
  buildShareMessage,
  formatCode,
  isValidCode,
  normalizeCode,
  sanitizeCodeInput,
} from './code';

describe('join codes', () => {
  it('normalizes what people paste', () => {
    expect(normalizeCode('k7mp-q2xa')).toBe('K7MPQ2XA');
    expect(normalizeCode(' K7MP q2xa ')).toBe('K7MPQ2XA');
  });

  it('sanitizes typing: drops ambiguous characters and caps at 8', () => {
    expect(sanitizeCodeInput('k7mp-q2xa-zz')).toBe('K7MPQ2XA');
    expect(sanitizeCodeInput('IL01OABC')).toBe('ABC');
  });

  it('validates the alphabet and length', () => {
    expect(isValidCode('K7MPQ2XA')).toBe(true);
    expect(isValidCode('K7MPQ2X')).toBe(false);
    expect(isValidCode('K7MPQ2XO')).toBe(false); // O is not in the alphabet
  });

  it('formats for display with a dash', () => {
    expect(formatCode('K7MPQ2XA')).toBe('K7MP-Q2XA');
    expect(formatCode('K7M')).toBe('K7M');
  });

  it('builds the share message', () => {
    const message = buildShareMessage({
      groupName: 'Navidad Oficina',
      link: 'https://app.test/invite/abc',
      joinUrl: 'https://app.test/join',
      code: 'K7MPQ2XA',
      deadline: '15 dic',
    });
    expect(message).toContain('«Navidad Oficina»');
    expect(message).toContain('https://app.test/invite/abc');
    expect(message).toContain('K7MP-Q2XA');
    expect(message).toContain('15 dic');
  });
});
