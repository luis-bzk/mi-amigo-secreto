'use client';

import { useWatch } from 'react-hook-form';
import { PlayingCard } from '@/components/cards/PlayingCard';
import type { Suit } from '@/components/cards/suits';
import type { MemberCardFormValues } from '../../schemas';
import styles from './styles.module.css';

type CardPreviewProps = {
  suit?: Suit;
};

// Live preview of the user's own card while they type their name.
export function CardPreview({ suit = 'heart' }: CardPreviewProps) {
  const displayName = useWatch<MemberCardFormValues, 'displayName'>({ name: 'displayName' });
  const name = displayName?.trim() || 'Tu nombre';

  return (
    <div className={styles.preview}>
      <div className={styles.card}>
        <PlayingCard name={name} suit={suit} mine />
      </div>
      <p className={styles.caption}>Así se verá tu carta en la mesa</p>
    </div>
  );
}
