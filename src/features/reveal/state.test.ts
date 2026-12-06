import { describe, expect, it } from 'vitest';
import { initialRevealState, revealReducer, type RevealState } from './state';
import type { SecretFriend } from './types';

const friend: SecretFriend = {
  name: 'Lucía',
  suit: 'heart',
  hint: 'Plantas',
  interests: [],
  avoid: null,
  clothingSize: null,
  bottomSize: null,
  shoeSize: null,
};

describe('revealReducer', () => {
  it('starts with the shuffle only when it was not seen yet', () => {
    expect(initialRevealState(false)).toEqual({ phase: 'shuffling' });
    expect(initialRevealState(true)).toEqual({ phase: 'deck' });
  });

  it('goes shuffle → deck → pulling → revealed', () => {
    let state: RevealState = initialRevealState(false);
    state = revealReducer(state, { type: 'shuffleDone' });
    expect(state.phase).toBe('deck');
    state = revealReducer(state, { type: 'pull' });
    expect(state).toEqual({ phase: 'pulling', friend: null, error: null });
    state = revealReducer(state, { type: 'finish' });
    expect(state.phase).toBe('pulling'); // cannot finish before the server answers
    state = revealReducer(state, { type: 'received', friend });
    state = revealReducer(state, { type: 'finish' });
    expect(state).toEqual({ phase: 'revealed', friend });
  });

  it('shows an error, retries, and accepts a late answer', () => {
    let state: RevealState = { phase: 'pulling', friend: null, error: null };
    state = revealReducer(state, { type: 'failed', message: 'Sin conexión' });
    expect(state).toEqual({ phase: 'pulling', friend: null, error: 'Sin conexión' });
    state = revealReducer(state, { type: 'retry' });
    expect(state).toEqual({ phase: 'pulling', friend: null, error: null });
    state = revealReducer(state, { type: 'failed', message: 'Tarda demasiado' });
    state = revealReducer(state, { type: 'received', friend });
    expect(state).toEqual({ phase: 'pulling', friend, error: null });
  });

  it('ignores a failure once the friend is known, and double pulls', () => {
    const pulling: RevealState = { phase: 'pulling', friend, error: null };
    expect(revealReducer(pulling, { type: 'failed', message: 'x' })).toBe(pulling);
    expect(revealReducer(pulling, { type: 'pull' })).toBe(pulling);
  });
});
