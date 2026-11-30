import clsx from 'clsx';
import styles from './styles.module.css';

type BowProps = {
  className?: string;
};

// Gift bow drawn with flat shapes and ink outlines (no gradients). Decorative.
export function Bow({ className }: BowProps) {
  return (
    <svg viewBox="0 0 100 64" className={clsx(styles.bow, className)} aria-hidden="true">
      {/* tails */}
      <path d="M46 30 L30 60 L38 56 L42 63 L52 33 Z" className={styles.ribbon} />
      <path d="M54 30 L70 60 L62 56 L58 63 L48 33 Z" className={styles.ribbon} />
      {/* loops */}
      <path d="M50 28 C38 6 10 4 12 22 C14 38 38 36 50 28 Z" className={styles.ribbon} />
      <path d="M50 28 C62 6 90 4 88 22 C86 38 62 36 50 28 Z" className={styles.ribbon} />
      {/* inner folds */}
      <path d="M46 26 C38 16 24 14 22 20" className={styles.fold} />
      <path d="M54 26 C62 16 76 14 78 20" className={styles.fold} />
      {/* knot */}
      <rect x="42" y="20" width="16" height="16" rx="5" className={styles.ribbon} />
    </svg>
  );
}
