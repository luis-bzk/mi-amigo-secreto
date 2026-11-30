import clsx from 'clsx';
import { Snowflake } from '../Snowflake';
import { HOLLY_LEAF } from '../suits';
import styles from './styles.module.css';

type CardBackProps = {
  className?: string;
};

const CENTER = { x: 125, y: 175 };
const MEDALLION_R = 66;
const STEP = 44;
const CORNERS = [
  [40, 40],
  [210, 40],
  [40, 310],
  [210, 310],
] as const;

function isFree(x: number, y: number) {
  const nearCenter = Math.hypot(x - CENTER.x, y - CENTER.y) < MEDALLION_R + 10;
  const nearCorner = CORNERS.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < 20);
  return !nearCenter && !nearCorner;
}

// Pattern computed once at module load: pure data, no SVG ids needed.
const FLAKES: Array<[number, number]> = [];
const SPRIGS: Array<[number, number]> = [];
for (let row = 0; row < 8; row += 1) {
  for (let col = 0; col < 5; col += 1) {
    const fx = 29 + col * STEP;
    const fy = 29 + row * STEP;
    if (fx < 225 && fy < 325 && isFree(fx, fy)) FLAKES.push([fx, fy]);
    const sx = 51 + col * STEP;
    const sy = 51 + row * STEP;
    if (sx < 215 && sy < 320 && isFree(sx, sy)) SPRIGS.push([sx, sy]);
  }
}

export function CardBack({ className }: CardBackProps) {
  return (
    <svg
      viewBox="0 0 250 356"
      className={clsx(styles.card, className)}
      role="img"
      aria-label="Carta boca abajo"
    >
      <rect x="0" y="6" width="250" height="350" rx="14" className={styles.shadow} />
      <rect x="0.75" y="0.75" width="248.5" height="348.5" rx="14" className={styles.edge} />
      <rect x="12" y="12" width="226" height="326" rx="8" className={styles.field} />

      {FLAKES.map(([x, y]) => (
        <Snowflake key={`f-${x}-${y}`} x={x} y={y} scale={0.8} className={styles.flakeFaint} />
      ))}
      {SPRIGS.map(([x, y]) => (
        <g key={`s-${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path d={HOLLY_LEAF} transform="rotate(-30) scale(0.64)" className={styles.sprig} />
          <circle cx="3" cy="3" r="2.6" className={styles.dot} />
        </g>
      ))}

      <rect x="19" y="19" width="212" height="312" rx="5" className={styles.dashedFrame} />

      <g transform={`translate(${CENTER.x} ${CENTER.y})`}>
        <circle r={MEDALLION_R} className={styles.medallion} />
        <circle r="49" className={styles.vine} />
        {Array.from({ length: 8 }, (_, index) => index * 45).map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <path
              d={HOLLY_LEAF}
              transform="translate(-6 -50) rotate(-18) scale(0.8)"
              className={styles.leafDark}
            />
            <path
              d={HOLLY_LEAF}
              transform="translate(9 -47) rotate(30) scale(0.7)"
              className={styles.leaf}
            />
            <circle cx="2" cy="-54" r="3.4" className={styles.berry} />
            <circle cx="-3" cy="-58" r="2.8" className={styles.berry} />
          </g>
        ))}
        <g transform="translate(0 4)">
          <rect x="-20" y="-12" width="40" height="30" rx="2" className={styles.giftBox} />
          <rect x="-23" y="-19" width="46" height="9" rx="2" className={styles.giftBox} />
          <rect x="-4" y="-19" width="8" height="37" className={styles.ribbon} />
          <path d="M0 -19 C-6 -30 -18 -30 -14 -22 C-12 -19 -5 -19 0 -19 Z" className={styles.bow} />
          <path d="M0 -19 C6 -30 18 -30 14 -22 C12 -19 5 -19 0 -19 Z" className={styles.bow} />
        </g>
      </g>

      {CORNERS.map(([x, y]) => (
        <Snowflake key={`c-${x}-${y}`} x={x} y={y} scale={1.3} className={styles.flake} />
      ))}
    </svg>
  );
}
