import clsx from 'clsx';
import type { CSSProperties } from 'react';
import { CardBack } from '../CardBack';
import styles from './styles.module.css';

type DeckProps = {
  /** Visible cards in the pile (3–5 look best). */
  count?: number;
  className?: string;
};

// Small deterministic tilt per layer so the pile looks hand-stacked.
const TILTS = [-2, 1.5, -1, 2, 0];

export function Deck({ count = 4, className }: DeckProps) {
  const layers = Math.max(1, Math.min(count, TILTS.length));
  return (
    <div className={clsx(styles.deck, className)} role="img" aria-label="Baraja mezclada">
      {Array.from({ length: layers }, (_, index) => (
        <div
          key={index}
          className={styles.layer}
          aria-hidden="true"
          style={
            {
              '--layer': layers - 1 - index,
              '--tilt': `${TILTS[index]}deg`,
            } as CSSProperties
          }
        >
          <CardBack />
        </div>
      ))}
    </div>
  );
}
