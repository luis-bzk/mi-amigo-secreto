'use client';

import { RotateCcw } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { CardBack } from '@/components/cards/CardBack';
import { Deck } from '@/components/cards/Deck';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { Button } from '@/components/ui/Button';
import { easings, springs } from '@/lib/motion';
import { DECK_LAYOUT_ID } from '../../layout';
import type { SecretFriend } from '../../types';
import styles from './styles.module.css';

type PokerRevealProps = {
  /** Null while the server has not answered: the card keeps floating face down. */
  friend: SecretFriend | null;
  error: string | null;
  onRetry: () => void;
  /** The front is showing (end of the flip). */
  onFlipped: () => void;
};

const FLOAT = { y: [0, -6, 0, 6, 0], rotate: [0, -2, 0, 2, 0] };
const STILL = { y: 0, rotate: 0 };

// The pulled card rises above the table and floats "in the air" until the server answers,
// then flips like a poker card. Before that moment the browser does not know the name.
export function PokerReveal({ friend, error, onRetry, onFlipped }: PokerRevealProps) {
  const reduceMotion = useReducedMotion();
  const floating = !friend && !reduceMotion;

  return (
    <section className={styles.view} aria-label="Sacando tu carta">
      <div className={styles.table}>
        <motion.div layoutId={DECK_LAYOUT_ID} className={styles.deck}>
          <Deck count={3} />
        </motion.div>

        <motion.div
          className={styles.lift}
          initial={{ y: '40%', scale: 1 }}
          animate={{ y: '-6%', scale: 1.25 }}
          transition={springs.gentle}
        >
          <motion.div
            className={styles.float}
            animate={floating ? FLOAT : STILL}
            transition={
              floating ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }
            }
          >
            <motion.div
              className={styles.flipper}
              initial={{ rotateY: 180 }}
              animate={{ rotateY: friend ? 360 : 180 }}
              transition={{ duration: 0.7, ease: easings.inOut }}
              onAnimationComplete={() => {
                if (friend) onFlipped();
              }}
            >
              <div className={styles.face}>
                {friend && <PlayingCard name={friend.name} suit={friend.suit} />}
              </div>
              <div className={`${styles.face} ${styles.back}`}>
                <CardBack />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <div className={styles.status} role="status">
        {error ? (
          <>
            <p className={styles.error}>{error}</p>
            <Button
              size="s"
              variant="secondary"
              iconLeft={<RotateCcw aria-hidden="true" />}
              onClick={onRetry}
            >
              Reintentar
            </Button>
          </>
        ) : (
          <p className={styles.caption}>
            {friend ? `¡Te tocó ${friend.name}!` : 'Sacando tu carta…'}
          </p>
        )}
      </div>
    </section>
  );
}
