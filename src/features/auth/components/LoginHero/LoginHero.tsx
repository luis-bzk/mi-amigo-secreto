import { CardBack } from '@/components/cards/CardBack';
import { PlayingCard } from '@/components/cards/PlayingCard';
import styles from './styles.module.css';

// Three cards fanned out on the table: two backs and a mystery face in front.
export function LoginHero() {
  return (
    <div className={styles.hero} aria-hidden="true">
      <div className={`${styles.card} ${styles.left}`}>
        <CardBack />
      </div>
      <div className={`${styles.card} ${styles.right}`}>
        <CardBack />
      </div>
      <div className={`${styles.card} ${styles.front}`}>
        <PlayingCard name="¿Quién?" initial="?" suit="heart" />
      </div>
    </div>
  );
}
