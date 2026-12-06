'use client';

import { Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { Deck } from '@/components/cards/Deck';
import { RevealedCard } from '@/components/cards/RevealedCard';
import { SizeIcon } from '@/features/members/components/SizeIcon';
import { INTERESTS } from '@/features/members/interests';
import { SIZE_FIELDS, SIZE_INFO } from '@/features/members/sizes';
import { springs } from '@/lib/motion';
import { DECK_LAYOUT_ID } from '../../layout';
import type { EventInfo, SecretFriend } from '../../types';
import { Celebration } from '../Celebration';
import { EventFacts } from '../EventFacts';
import styles from './styles.module.css';

type RevealedViewProps = {
  friend: SecretFriend;
  event: EventInfo;
  /** True right after pulling the card (entrance + celebration). Later visits: static. */
  animated?: boolean;
};

// Your secret friend's card, the event facts, and a reminder that it is private.
export function RevealedView({ friend, event, animated = false }: RevealedViewProps) {
  const interests = friend.interests.map((id) => {
    const { label, icon: Icon } = INTERESTS[id];
    return { id, label, icon: <Icon aria-hidden="true" /> };
  });
  const sizeValues = {
    top: friend.clothingSize,
    bottom: friend.bottomSize,
    shoes: friend.shoeSize,
  };
  const sizes = SIZE_FIELDS.flatMap((field) => {
    const value = sizeValues[field];
    return value
      ? [{ id: field, label: SIZE_INFO[field].label, value, icon: <SizeIcon field={field} /> }]
      : [];
  });

  return (
    <section className={styles.view} aria-labelledby="revealed-title">
      <div className={styles.header}>
        <p id="revealed-title" className={styles.eyebrow}>
          Tu amigo secreto es
        </p>
        <motion.div layoutId={DECK_LAYOUT_ID} className={styles.miniDeck} aria-hidden="true">
          <Deck count={3} />
        </motion.div>
      </div>

      <div className={styles.stage}>
        {animated && <Celebration />}
        <motion.div
          className={styles.card}
          initial={animated ? { opacity: 0, scale: 0.92, y: 16 } : false}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={springs.card}
        >
          <RevealedCard
            name={friend.name}
            suit={friend.suit}
            hint={friend.hint}
            interests={interests}
            avoid={friend.avoid}
            sizes={sizes}
          />
        </motion.div>
      </div>

      <EventFacts event={event} />

      <p className={styles.secret}>
        <Lock aria-hidden="true" />
        Shh… solo tú puedes ver esta carta
      </p>
    </section>
  );
}
