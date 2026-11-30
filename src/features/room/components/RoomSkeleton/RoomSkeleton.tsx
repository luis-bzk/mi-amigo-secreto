import { CardBack } from '@/components/cards/CardBack';
import styles from './styles.module.css';

// Face-down cards while the room loads.
export function RoomSkeleton() {
  return (
    <div className={styles.skeleton} aria-busy="true" aria-label="Cargando la mesa">
      <span className={styles.title} />
      <span className={styles.strip} />
      <div className={styles.grid}>
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className={styles.card}>
            <CardBack />
          </div>
        ))}
      </div>
    </div>
  );
}
