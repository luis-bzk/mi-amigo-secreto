'use client';

import { useReducer } from 'react';
import { markShuffleSeen } from '@/features/draw/actions';
import { withTimeout } from '@/lib/async';
import { fail } from '@/lib/result';
import { revealAssignment } from '../actions';
import { initialRevealState, revealReducer } from '../state';

// After 8 s with the card in the air we show an error and a retry button.
const REVEAL_TIMEOUT_MS = 8000;
// How long the front of the card stays on screen before the detailed card takes over.
const FRONT_HOLD_MS = 1200;

export function useRevealFlow(groupId: string, shuffleSeen: boolean) {
  const [state, dispatch] = useReducer(revealReducer, shuffleSeen, initialRevealState);

  const request = async () => {
    const result = await withTimeout(revealAssignment(groupId), REVEAL_TIMEOUT_MS, () =>
      fail('TIMEOUT', 'La carta está tardando demasiado. Revisa tu conexión.'),
    );
    if (result.ok) dispatch({ type: 'received', friend: result.data });
    else dispatch({ type: 'failed', message: result.error.message });
  };

  const onShuffleComplete = () => {
    // Persisted so the next visit (on any device) goes straight to the deck.
    void markShuffleSeen(groupId).catch(() => undefined);
    dispatch({ type: 'shuffleDone' });
  };

  // The client does NOT know the name until this request answers.
  const pull = () => {
    dispatch({ type: 'pull' });
    void request();
  };

  const retry = () => {
    dispatch({ type: 'retry' });
    void request();
  };

  // Called when the flip ends: keep the front on screen for a moment, then the details.
  const onFlipped = () => {
    setTimeout(() => dispatch({ type: 'finish' }), FRONT_HOLD_MS);
  };

  return { state, onShuffleComplete, pull, retry, onFlipped };
}
