'use client';

import { ArrowDown, Hand } from 'lucide-react';
import { motion, useMotionValue, type PanInfo } from 'motion/react';
import { useState } from 'react';
import { CardBack } from '@/components/cards/CardBack';
import { Deck } from '@/components/cards/Deck';
import { Button } from '@/components/ui/Button';
import { springs } from '@/lib/motion';
import { DECK_LAYOUT_ID } from '../../layout';
import { DragHint } from '../DragHint';
import styles from './styles.module.css';

// Pull far enough OR flick fast enough and the card is yours.
const PULL_DISTANCE = 120;
const PULL_VELOCITY = 600;
const MAX_TILT = 8;

const isPull = (info: PanInfo) => info.offset.y > PULL_DISTANCE || info.velocity.y > PULL_VELOCITY;

type DeckViewProps = {
  onPull: () => void;
};

// The shuffled deck: drag the top card down (or press "Sacar carta") to reveal your friend.
export function DeckView({ onPull }: DeckViewProps) {
  const [touched, setTouched] = useState(false);
  // Motion value (not state): the card tilts with the finger without re-rendering.
  const tilt = useMotionValue(0);

  return (
    <section className={styles.view} aria-labelledby="deck-title">
      <h2 id="deck-title" className={styles.title}>
        Toma una carta para conocer a tu amigo secreto
      </h2>

      <div className={styles.table}>
        <motion.div layoutId={DECK_LAYOUT_ID} className={styles.deck}>
          <Deck count={4} />
        </motion.div>
        <motion.div
          className={styles.topCard}
          aria-hidden="true"
          style={{ rotate: tilt }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.6}
          dragTransition={{ bounceStiffness: springs.card.stiffness, bounceDamping: 24 }}
          whileDrag={{ scale: 1.04 }}
          onPointerDown={() => setTouched(true)}
          onDrag={(_, info) =>
            tilt.set(Math.max(-MAX_TILT, Math.min(MAX_TILT, info.offset.x / 12)))
          }
          onDragEnd={(_, info) => {
            tilt.set(0);
            if (isPull(info)) onPull();
          }}
        >
          <CardBack />
        </motion.div>
        {!touched && <DragHint />}
      </div>

      {/* Reduced motion: this fixed text replaces the animated finger (CSS decides, so
          the server and the client render the same HTML). */}
      <p className={styles.staticHint}>
        <ArrowDown aria-hidden="true" />
        Desliza la carta hacia abajo
      </p>

      <div className={styles.action}>
        <Button variant="secondary" iconLeft={<Hand aria-hidden="true" />} onClick={onPull}>
          Sacar carta
        </Button>
      </div>
    </section>
  );
}
