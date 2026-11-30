import { HOLLY_LEAF } from '../suits';
import styles from './styles.module.css';

type HollyWreathProps = {
  /** Outer radius in SVG units (the design uses 62). */
  radius?: number;
  sprigs?: number;
  withBow?: boolean;
  transform?: string;
};

const BASE_RADIUS = 62;

// SVG fragment centered at (0,0): a ring of holly sprigs with berries and an optional red bow.
export function HollyWreath({
  radius = BASE_RADIUS,
  sprigs = 10,
  withBow = false,
  transform,
}: HollyWreathProps) {
  const scale = radius / BASE_RADIUS;
  const angles = Array.from({ length: sprigs }, (_, index) => (360 / sprigs) * index);

  return (
    <g transform={`${transform ?? ''} scale(${scale})`} aria-hidden="true">
      <circle r="60" className={styles.vine} />
      {angles.map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path
            d={HOLLY_LEAF}
            transform="translate(-8 -62) rotate(-18)"
            className={styles.leafDark}
          />
          <path
            d={HOLLY_LEAF}
            transform="translate(12 -58) rotate(30) scale(0.85)"
            className={styles.leaf}
          />
          <circle cx="3" cy="-66" r="4.2" className={styles.berry} />
          <circle cx="-3" cy="-71" r="3.4" className={styles.berry} />
          <circle cx="8" cy="-71" r="3" className={styles.berry} />
          <circle cx="2" cy="-67" r="1.1" className={styles.shine} />
        </g>
      ))}
      {withBow && (
        <g transform="translate(0 64)">
          <path d="M0 0 C-14 -14 -30 -6 -24 6 C-19 14 -7 7 0 0 Z" className={styles.bow} />
          <path d="M0 0 C14 -14 30 -6 24 6 C19 14 7 7 0 0 Z" className={styles.bow} />
          <path d="M-2 2 L-12 26 L-6 23 L-3 30 L2 4 Z" className={styles.bow} />
          <path d="M2 2 L12 26 L6 23 L3 30 L-2 4 Z" className={styles.bow} />
          <circle r="5" className={styles.bow} />
        </g>
      )}
    </g>
  );
}
