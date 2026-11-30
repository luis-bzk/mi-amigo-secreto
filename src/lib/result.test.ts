import { describe, expect, it } from 'vitest';
import { fail, ok } from './result';

describe('Result helpers', () => {
  it('ok wraps data', () => {
    expect(ok({ id: 1 })).toEqual({ ok: true, data: { id: 1 } });
  });

  it('ok without data', () => {
    expect(ok()).toEqual({ ok: true, data: undefined });
  });

  it('fail carries code and message', () => {
    expect(fail('GROUP_FULL', 'Este grupo ya está completo.')).toEqual({
      ok: false,
      error: { code: 'GROUP_FULL', message: 'Este grupo ya está completo.' },
    });
  });
});
