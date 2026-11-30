import { LocalDateTime } from '@/components/ui/LocalDateTime';
import type { GroupSummary } from '../../status';
import styles from './styles.module.css';

type GroupStatusLineProps = {
  summary: GroupSummary;
};

export function GroupStatusLine({ summary }: GroupStatusLineProps) {
  switch (summary.kind) {
    case 'reveal':
      return <span className={styles.highlight}>¡Descubre a tu amigo secreto!</span>;
    case 'open':
      return (
        <span className={styles.line}>
          Inscripción hasta el <LocalDateTime iso={summary.deadline} format="day" /> ·{' '}
          {summary.count}/{summary.max}
        </span>
      );
    case 'closed':
      return <span className={styles.line}>Inscripciones cerradas · esperando sorteo</span>;
    case 'event':
      return (
        <span className={styles.line}>
          Evento el <LocalDateTime iso={summary.eventAt} />
        </span>
      );
    case 'finished':
      return <span className={styles.muted}>Finalizado</span>;
  }
}
