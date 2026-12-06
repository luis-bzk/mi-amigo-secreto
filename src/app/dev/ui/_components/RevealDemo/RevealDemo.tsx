'use client';

import { LayoutGroup, MotionConfig } from 'motion/react';
import { useReducer, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { DeckView } from '@/features/reveal/components/DeckView';
import { PokerReveal } from '@/features/reveal/components/PokerReveal';
import { RevealedView } from '@/features/reveal/components/RevealedView';
import { initialRevealState, revealReducer } from '@/features/reveal/state';
import type { EventInfo, SecretFriend } from '@/features/reveal/types';
import styles from './styles.module.css';

const FRIEND: SecretFriend = {
  name: 'Lucía',
  suit: 'heart',
  hint: 'Me encantan las plantas y el café de especialidad',
  interests: ['plantas', 'cafe', 'lectura'],
  avoid: 'Chocolate',
  clothingSize: 'M',
  bottomSize: '32',
  shoeSize: '38',
};

const EVENT: EventInfo = {
  eventAt: '2026-12-24T21:00:00+01:00',
  location: 'Casa de la abuela',
  budget: '20–30 €',
};

// The real reveal components with a fake server (1.5 s answer, or a failure).
export function RevealDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className={styles.demo}>
      <Button size="s" variant="secondary" onClick={() => setRun((value) => value + 1)}>
        Reiniciar
      </Button>
      <RevealDemoFlow key={run} />
    </div>
  );
}

function RevealDemoFlow() {
  const [state, dispatch] = useReducer(revealReducer, true, initialRevealState);
  const [failNext, setFailNext] = useState(false);

  const request = () =>
    setTimeout(() => {
      if (failNext) {
        setFailNext(false);
        dispatch({ type: 'failed', message: 'La carta está tardando demasiado.' });
      } else dispatch({ type: 'received', friend: FRIEND });
    }, 1500);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        {state.phase === 'deck' && (
          <>
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={failNext}
                onChange={(event) => setFailNext(event.target.checked)}
              />
              Simular un fallo
            </label>
            <DeckView
              onPull={() => {
                dispatch({ type: 'pull' });
                request();
              }}
            />
          </>
        )}
        {state.phase === 'pulling' && (
          <PokerReveal
            friend={state.friend}
            error={state.error}
            onRetry={() => {
              dispatch({ type: 'retry' });
              request();
            }}
            onFlipped={() => setTimeout(() => dispatch({ type: 'finish' }), 1200)}
          />
        )}
        {state.phase === 'revealed' && (
          <RevealedView friend={state.friend} event={EVENT} animated />
        )}
      </LayoutGroup>
    </MotionConfig>
  );
}
