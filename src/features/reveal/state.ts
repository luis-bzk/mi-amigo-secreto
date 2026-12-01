import type { SecretFriend } from './types';

// The reveal screen as a state machine:
// shuffling → deck → pulling (card in the air, waiting for the server) → revealed.
// The flip happens inside `pulling` as soon as `friend` arrives.
export type RevealState =
  | { phase: 'shuffling' }
  | { phase: 'deck' }
  | { phase: 'pulling'; friend: SecretFriend | null; error: string | null }
  | { phase: 'revealed'; friend: SecretFriend };

export type RevealAction =
  | { type: 'shuffleDone' }
  | { type: 'pull' }
  | { type: 'received'; friend: SecretFriend }
  | { type: 'failed'; message: string }
  | { type: 'retry' }
  | { type: 'finish' };

export const initialRevealState = (shuffleSeen: boolean): RevealState =>
  shuffleSeen ? { phase: 'deck' } : { phase: 'shuffling' };

export function revealReducer(state: RevealState, action: RevealAction): RevealState {
  switch (action.type) {
    case 'shuffleDone':
      return state.phase === 'shuffling' ? { phase: 'deck' } : state;
    case 'pull':
      return state.phase === 'deck' ? { phase: 'pulling', friend: null, error: null } : state;
    case 'received':
      // A late answer after a timeout is still good news: show it.
      return state.phase === 'pulling'
        ? { phase: 'pulling', friend: action.friend, error: null }
        : state;
    case 'failed':
      return state.phase === 'pulling' && !state.friend
        ? { ...state, error: action.message }
        : state;
    case 'retry':
      return state.phase === 'pulling' && state.error ? { ...state, error: null } : state;
    case 'finish':
      return state.phase === 'pulling' && state.friend
        ? { phase: 'revealed', friend: state.friend }
        : state;
  }
}
