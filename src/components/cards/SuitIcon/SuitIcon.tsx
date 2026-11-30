import clsx from 'clsx';
import { SuitShape } from '../SuitShape';
import { isRedSuit, type Suit } from '../suits';
import styles from './styles.module.css';

type SuitIconProps = {
  suit: Suit;
  className?: string;
  /** Decorative by default; pass a label to announce it. */
  label?: string;
};

export function SuitIcon({ suit, className, label }: SuitIconProps) {
  return (
    <svg
      viewBox="-14 -14 28 28"
      className={clsx(styles.icon, isRedSuit(suit) ? styles.red : styles.green, className)}
      role={label ? 'img' : undefined}
      aria-label={label ?? undefined}
      aria-hidden={label ? undefined : true}
    >
      {label && <title>{label}</title>}
      <SuitShape suit={suit} />
    </svg>
  );
}
