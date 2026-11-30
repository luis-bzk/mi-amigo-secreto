import { describe, expect, it } from 'vitest';
import { GENERIC_ERROR_MESSAGE, errorMessage, failFromDbError } from './errors';

describe('errors', () => {
  it('maps known database codes to Spanish messages', () => {
    expect(errorMessage('GROUP_FULL')).toBe('Este grupo ya está completo.');
  });

  it('falls back to a generic message for unknown codes', () => {
    expect(errorMessage('duplicate key value violates unique constraint')).toBe(
      GENERIC_ERROR_MESSAGE,
    );
  });

  it('builds a failed Result from a business error', () => {
    expect(failFromDbError({ message: 'NOT_OWNER' })).toEqual({
      ok: false,
      error: { code: 'NOT_OWNER', message: 'Solo el organizador puede hacer esto.' },
    });
  });

  it('never leaks internal database messages', () => {
    const result = failFromDbError({ message: 'relation "public.secret" does not exist' });
    expect(result).toEqual({
      ok: false,
      error: { code: 'UNKNOWN', message: GENERIC_ERROR_MESSAGE },
    });
  });
});
