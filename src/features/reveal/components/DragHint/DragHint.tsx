'use client';

import { Pointer } from 'lucide-react';
import { motion } from 'motion/react';
import styles from './styles.module.css';

// One gesture every 3 s: the finger presses the card, drags a white "ghost" of it 90px
// down and fades out. Purely decorative (the "Sacar carta" button is the accessible way).
const CYCLE = { duration: 1.4, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' } as const;
const TIMES = [0, 0.15, 0.3, 0.8, 1];
const DRAG = [0, 0, 0, 90, 90];

export function DragHint() {
  return (
    <div className={styles.hint} aria-hidden="true">
      <motion.div
        className={styles.ghost}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0.35, 0.35, 0], y: DRAG }}
        transition={{ ...CYCLE, times: TIMES }}
      />
      <motion.div
        className={styles.finger}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 1, 0], y: DRAG, scale: [1, 1, 0.85, 0.85, 0.85] }}
        transition={{ ...CYCLE, times: TIMES }}
      >
        <span className={styles.touch} />
        <Pointer className={styles.icon} />
      </motion.div>
    </div>
  );
}
