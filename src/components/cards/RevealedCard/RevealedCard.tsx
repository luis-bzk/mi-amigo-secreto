import clsx from 'clsx';
import type { ReactNode } from 'react';
import { SuitIcon } from '../SuitIcon';
import { isRedSuit, type Suit } from '../suits';
import styles from './styles.module.css';

export type RevealedInterest = { id: string; label: string; icon?: ReactNode };

/** One size the group asked for: "Superior · M" with its drawing. */
export type RevealedSize = { id: string; label: string; value: string; icon?: ReactNode };

type RevealedCardProps = {
  name: string;
  suit: Suit;
  hint: string;
  interests?: RevealedInterest[];
  avoid?: string | null;
  sizes?: RevealedSize[];
  className?: string;
};

// The big card shown on the table once the secret friend is revealed.
export function RevealedCard({
  name,
  suit,
  hint,
  interests = [],
  avoid,
  sizes = [],
  className,
}: RevealedCardProps) {
  const initial = name.trim().charAt(0).toUpperCase();
  const suitClass = isRedSuit(suit) ? styles.red : styles.green;

  return (
    <article
      className={clsx(styles.card, className)}
      data-surface="paper"
      aria-label={`Tu amigo secreto: ${name}`}
    >
      <div className={styles.inner}>
        <div className={styles.cornerRow}>
          <span className={clsx(styles.corner, suitClass)} aria-hidden="true">
            {initial}
            <SuitIcon suit={suit} className={styles.cornerSuit} />
          </span>
        </div>

        <h2 className={styles.name}>{name}</h2>

        <blockquote className={styles.hint}>“{hint}”</blockquote>

        {interests.length > 0 && (
          <ul className={styles.interests} aria-label="Intereses">
            {interests.map((interest) => (
              <li key={interest.id} className={styles.tag}>
                {interest.icon}
                {interest.label}
              </li>
            ))}
          </ul>
        )}

        {(avoid || sizes.length > 0) && (
          <dl className={styles.details}>
            {avoid && (
              <div className={styles.detail}>
                <dt>Mejor evita</dt>
                <dd>{avoid}</dd>
              </div>
            )}
            {sizes.map((size) => (
              <div key={size.id} className={styles.detail}>
                <dt className={styles.sizeLabel}>
                  {size.icon}
                  {size.label}
                </dt>
                <dd>{size.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className={clsx(styles.cornerRow, styles.cornerRowBottom)}>
          <span className={clsx(styles.corner, styles.cornerFlipped, suitClass)} aria-hidden="true">
            {initial}
            <SuitIcon suit={suit} className={styles.cornerSuit} />
          </span>
        </div>
      </div>
    </article>
  );
}
