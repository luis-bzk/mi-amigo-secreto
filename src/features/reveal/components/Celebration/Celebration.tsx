'use client';

import { motion, useReducedMotion } from 'motion/react';
import styles from './styles.module.css';

// Holly leaves and berries jump out from the top of the card and fall ONCE. No loop.
const PIECES = [
  { kind: 'leaf', x: -130, y: -110, rotate: -160 },
  { kind: 'berry', x: -90, y: -150, rotate: 0 },
  { kind: 'leaf', x: -40, y: -170, rotate: 120 },
  { kind: 'berry', x: 20, y: -180, rotate: 0 },
  { kind: 'leaf', x: 70, y: -160, rotate: -100 },
  { kind: 'berry', x: 110, y: -130, rotate: 0 },
  { kind: 'leaf', x: 140, y: -90, rotate: 170 },
  { kind: 'berry', x: -150, y: -70, rotate: 0 },
] as const;

const DURATION = 1.8;

export function Celebration() {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  return (
    <div className={styles.burst} aria-hidden="true">
      {PIECES.map((piece, index) => (
        <motion.span
          key={index}
          className={piece.kind === 'leaf' ? styles.leaf : styles.berry}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
          animate={{
            x: [0, piece.x, piece.x * 1.15],
            y: [0, piece.y, piece.y + 320],
            opacity: [0, 1, 1, 0],
            scale: 1,
            rotate: piece.rotate,
          }}
          transition={{
            duration: DURATION,
            delay: index * 0.03,
            ease: 'easeOut',
            opacity: { duration: DURATION, delay: index * 0.03, times: [0, 0.1, 0.75, 1] },
          }}
        >
          <svg viewBox="0 0 24 24" className={styles.shape}>
            {piece.kind === 'leaf' ? (
              <path d="M2 12C4 9 5 10 6 7c1.5 2 3 1 4.5-1 1 2.5 2.5 2.5 3.5 0 1 2 2.5 2.5 4 1 .5 2.5 2 3 4 5-2 2-3.5 2.5-4 5-1.5-1.5-3-1-4 1-1-2.5-2.5-2.5-3.5 0-1.5-2-3-3-4.5-1-1-3-2-2-4-5Z" />
            ) : (
              <circle cx="12" cy="12" r="7" />
            )}
          </svg>
        </motion.span>
      ))}
    </div>
  );
}
