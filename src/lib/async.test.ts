import { afterEach, describe, expect, it, vi } from 'vitest';
import { withTimeout } from './async';

afterEach(() => vi.useRealTimers());

describe('withTimeout', () => {
  it('returns the value when it arrives in time', async () => {
    await expect(withTimeout(Promise.resolve(1), 100, () => 0)).resolves.toBe(1);
  });

  it('returns the fallback when the promise rejects', async () => {
    await expect(withTimeout(Promise.reject(new Error('x')), 100, () => 0)).resolves.toBe(0);
  });

  it('returns the fallback after the timeout', async () => {
    vi.useFakeTimers();
    const result = withTimeout(new Promise<number>(() => {}), 8000, () => -1);
    vi.advanceTimersByTime(8000);
    await expect(result).resolves.toBe(-1);
  });
});
