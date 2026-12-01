'use client';

import { LayoutGroup, MotionConfig } from 'motion/react';
import { ShuffleStage, type StageCard } from '@/features/draw/components/ShuffleStage';
import { useRevealFlow } from '../../hooks/useRevealFlow';
import type { EventInfo } from '../../types';
import { DeckView } from '../DeckView';
import { PokerReveal } from '../PokerReveal';
import { RevealedView } from '../RevealedView';

type RevealFlowProps = {
  groupId: string;
  shuffleSeen: boolean;
  /** The cards on the table, for the first-visit shuffle. */
  cards: StageCard[];
  event: EventInfo;
};

// The drawn room until you know your friend: shuffle (first visit) → deck → reveal.
// `reducedMotion="user"` turns the transforms off for people who asked for less motion.
export function RevealFlow({ groupId, shuffleSeen, cards, event }: RevealFlowProps) {
  const { state, onShuffleComplete, pull, retry, onFlipped } = useRevealFlow(groupId, shuffleSeen);

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        {state.phase === 'shuffling' && (
          <ShuffleStage cards={cards} onComplete={onShuffleComplete} />
        )}
        {state.phase === 'deck' && <DeckView onPull={pull} />}
        {state.phase === 'pulling' && (
          <PokerReveal
            friend={state.friend}
            error={state.error}
            onRetry={retry}
            onFlipped={onFlipped}
          />
        )}
        {state.phase === 'revealed' && (
          <RevealedView friend={state.friend} event={event} animated />
        )}
      </LayoutGroup>
    </MotionConfig>
  );
}
