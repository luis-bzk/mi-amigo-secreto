import clsx from 'clsx';
import { HollyWreath } from '../HollyWreath';
import { SuitShape } from '../SuitShape';
import { isRedSuit, type Suit } from '../suits';
import styles from './styles.module.css';

type PlayingCardProps = {
  name: string;
  suit: Suit;
  initial?: string;
  /** The viewer's own card: double red frame, bow and the "TÚ" tag. */
  mine?: boolean;
  className?: string;
};

const MAX_VISIBLE_CHARS = 12;

function nameSizeClass(length: number) {
  if (length <= 7) return styles.nameL;
  if (length <= 10) return styles.nameM;
  return styles.nameS;
}

// Card face, viewBox 250x356 (6 units of hard shadow at the bottom). Scales to its container width.
export function PlayingCard({ name, suit, initial, mine = false, className }: PlayingCardProps) {
  const trimmed = name.trim();
  const visibleName =
    trimmed.length > MAX_VISIBLE_CHARS ? `${trimmed.slice(0, MAX_VISIBLE_CHARS - 1)}…` : trimmed;
  const letter = (initial ?? trimmed.charAt(0)).toUpperCase();
  const suitClass = isRedSuit(suit) ? styles.red : styles.green;

  const corner = (
    <>
      <text x="26" y="50" textAnchor="middle" className={clsx(styles.cornerLetter, suitClass)}>
        {letter}
      </text>
      <SuitShape suit={suit} transform="translate(26 70) scale(0.65)" className={suitClass} />
    </>
  );

  return (
    <svg
      viewBox="0 0 250 356"
      className={clsx(styles.card, className)}
      role="img"
      aria-label={mine ? `Tu carta: ${trimmed}` : `Carta de ${trimmed}`}
    >
      <rect x="0" y="6" width="250" height="350" rx="14" className={styles.shadow} />
      <rect x="0.75" y="0.75" width="248.5" height="348.5" rx="14" className={styles.face} />
      {mine && (
        <>
          <rect x="10" y="10" width="230" height="330" rx="9" className={styles.frameOuter} />
          <rect x="15" y="15" width="220" height="320" rx="6" className={styles.frameInner} />
        </>
      )}

      {corner}
      <SuitShape suit={suit} transform="translate(212 42)" className={suitClass} />
      <SuitShape suit={suit} transform="translate(38 308) rotate(180)" className={suitClass} />
      <g transform="rotate(180 125 175)">{corner}</g>

      <HollyWreath transform="translate(125 172)" withBow={mine} />

      <text
        x="125"
        y="181"
        textAnchor="middle"
        className={clsx(styles.name, nameSizeClass(visibleName.length))}
      >
        {visibleName}
      </text>
      {mine && (
        <text x="125" y="202" textAnchor="middle" className={styles.mineTag}>
          TÚ
        </text>
      )}
    </svg>
  );
}
