import clsx from 'clsx';
import { Bow } from '../Bow';
import { SuitIcon } from '../SuitIcon';
import { isRedSuit, type Suit } from '../suits';
import styles from './styles.module.css';

type PlayingCardProps = {
  name: string;
  suit: Suit;
  initial?: string;
  /** The viewer's own card: double red frame and the "TÚ" tag. */
  mine?: boolean;
  className?: string;
};

// The name is ALWAYS shown in full: it wraps onto several lines and its size steps
// down with its length. Everything is sized in container units (cqi), so the card
// looks the same at 90px on the table and at 320px when revealed.
function nameSizeClass(length: number) {
  if (length <= 7) return styles.nameXL;
  if (length <= 12) return styles.nameL;
  if (length <= 20) return styles.nameM;
  if (length <= 30) return styles.nameS;
  return styles.nameXS;
}

export function PlayingCard({ name, suit, initial, mine = false, className }: PlayingCardProps) {
  const fullName = name.trim();
  const letter = (initial ?? fullName.charAt(0)).toUpperCase();
  const suitClass = isRedSuit(suit) ? styles.red : styles.green;

  return (
    <div
      className={clsx(styles.card, mine && styles.mine, className)}
      role="img"
      aria-label={mine ? `Tu carta: ${fullName}` : `Carta de ${fullName}`}
    >
      <div className={styles.face} aria-hidden="true">
        <span className={clsx(styles.corner, styles.topLeft, suitClass)}>
          {letter}
          <SuitIcon suit={suit} className={styles.cornerSuit} />
        </span>
        <SuitIcon suit={suit} className={clsx(styles.pip, styles.topRight)} />
        <SuitIcon suit={suit} className={clsx(styles.pip, styles.bottomLeft)} />
        <span className={clsx(styles.corner, styles.bottomRight, suitClass)}>
          {letter}
          <SuitIcon suit={suit} className={styles.cornerSuit} />
        </span>

        <Bow className={styles.bow} />

        <span className={styles.center}>
          <span className={clsx(styles.name, nameSizeClass(fullName.length))}>{fullName}</span>
          {mine && <span className={styles.tag}>TÚ</span>}
        </span>
      </div>
    </div>
  );
}
