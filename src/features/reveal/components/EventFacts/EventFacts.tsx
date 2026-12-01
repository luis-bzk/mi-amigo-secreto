import { LocalDateTime } from '@/components/ui/LocalDateTime';
import type { EventInfo } from '../../types';
import styles from './styles.module.css';

// What you need to know to deliver the gift.
export function EventFacts({ event }: { event: EventInfo }) {
  return (
    <dl className={styles.facts}>
      <div className={styles.fact}>
        <dt>Entrega</dt>
        <dd>
          <LocalDateTime iso={event.eventAt} format="long" />
        </dd>
      </div>
      {event.budget && (
        <div className={styles.fact}>
          <dt>Presupuesto</dt>
          <dd>{event.budget}</dd>
        </div>
      )}
      {event.location && (
        <div className={styles.fact}>
          <dt>Lugar</dt>
          <dd>{event.location}</dd>
        </div>
      )}
    </dl>
  );
}
