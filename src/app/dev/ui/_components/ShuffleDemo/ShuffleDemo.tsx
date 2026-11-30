'use client';

import { useState } from 'react';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { Button } from '@/components/ui/Button';
import { ShuffleStage, type StageCard } from '@/features/draw/components/ShuffleStage';
import styles from './styles.module.css';

const SUITS = ['heart', 'spade', 'diamond', 'club'] as const;
const CARDS: StageCard[] = [
  'Luis',
  'Marta',
  'Javier',
  'Lucía',
  'Diego',
  'María José',
  'Pablo',
  'Irene',
].map((name, index) => ({ id: name, name, suit: SUITS[index % 4], mine: index === 0 }));

// Plays the real shuffle choreography with sample cards (no server involved).
export function ShuffleDemo() {
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'shuffling' | 'done'>('idle');

  return (
    <div className={styles.demo} data-phase={phase}>
      <Button
        size="s"
        variant="secondary"
        onClick={() => {
          setRun((value) => value + 1);
          setPhase('shuffling');
        }}
      >
        Barajar
      </Button>
      {phase === 'idle' ? (
        <div className={styles.grid}>
          {CARDS.map((card) => (
            <PlayingCard key={card.id} name={card.name} suit={card.suit} mine={card.mine} />
          ))}
        </div>
      ) : (
        <ShuffleStage key={run} cards={CARDS} onComplete={() => setPhase('done')} />
      )}
    </div>
  );
}
