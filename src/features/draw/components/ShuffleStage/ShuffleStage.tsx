'use client';

import type { CSSProperties } from 'react';
import { useEffect, useEffectEvent } from 'react';
import { CardBack } from '@/components/cards/CardBack';
import { PlayingCard } from '@/components/cards/PlayingCard';
import type { Suit } from '@/components/cards/suits';
import { MAX_ANIMATED_CARDS } from '../../geometry';
import { useShuffleSequence } from '../../hooks/useShuffleSequence';
import styles from './styles.module.css';

export type StageCard = { id: string; name: string; suit: Suit; mine: boolean };

type ShuffleStageProps = {
  cards: StageCard[];
  /** Called once the choreography has finished. */
  onComplete: () => void;
};

// The table turns into a stage: the same grid of cards, animated into a shuffled pile.
export function ShuffleStage({ cards, onComplete }: ShuffleStageProps) {
  const { scope, play } = useShuffleSequence();
  const visible = cards.slice(0, MAX_ANIMATED_CARDS);

  const runOnce = useEffectEvent(async (isCancelled: () => boolean) => {
    await play();
    if (!isCancelled()) onComplete();
  });

  // Each run starts the choreography; cleanup cancels it. In development StrictMode mounts
  // twice and useAnimate stops the first run's animations, so the second run is the one
  // that completes (a "run only once" ref guard would leave it stuck).
  useEffect(() => {
    let cancelled = false;
    void runOnce(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={styles.wrapper}>
      <div ref={scope} className={styles.stage} aria-hidden="true">
        {visible.map((card, index) => (
          <div
            key={card.id}
            data-card
            className={styles.card}
            style={{ '--z': index } as CSSProperties}
          >
            <div className={styles.face}>
              <PlayingCard name={card.name} suit={card.suit} mine={card.mine} />
            </div>
            <div className={`${styles.face} ${styles.back}`}>
              <CardBack />
            </div>
          </div>
        ))}
      </div>
      <p className={styles.caption} role="status">
        Barajando las cartas…
      </p>
    </div>
  );
}
