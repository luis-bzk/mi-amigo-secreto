import { CalendarDays, Clock, MapPin, Users, Wallet } from 'lucide-react';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import { formatBudget } from '@/lib/money';
import type { InviteGroup } from '../../types';
import styles from './styles.module.css';

type InviteGroupSummaryProps = {
  group: InviteGroup;
};

// Key facts shown before accepting an invitation.
export function InviteGroupSummary({ group }: InviteGroupSummaryProps) {
  const budget = formatBudget(group.budgetMin, group.budgetMax, group.currency);

  return (
    <dl className={styles.list}>
      <div className={styles.row}>
        <dt>
          <CalendarDays aria-hidden="true" />
          <span className={styles.srOnly}>Evento</span>
        </dt>
        <dd>
          <LocalDateTime iso={group.eventAt} format="long" />
        </dd>
      </div>
      {group.location && (
        <div className={styles.row}>
          <dt>
            <MapPin aria-hidden="true" />
            <span className={styles.srOnly}>Lugar</span>
          </dt>
          <dd>{group.location}</dd>
        </div>
      )}
      {budget && (
        <div className={styles.row}>
          <dt>
            <Wallet aria-hidden="true" />
            <span className={styles.srOnly}>Presupuesto</span>
          </dt>
          <dd>{budget}</dd>
        </div>
      )}
      <div className={styles.row}>
        <dt>
          <Users aria-hidden="true" />
          <span className={styles.srOnly}>Participantes</span>
        </dt>
        <dd>
          {group.memberCount} de {group.maxMembers} participantes
        </dd>
      </div>
      <div className={styles.row}>
        <dt>
          <Clock aria-hidden="true" />
          <span className={styles.srOnly}>Fecha límite</span>
        </dt>
        <dd>
          Puedes unirte hasta el <LocalDateTime iso={group.joinDeadline} />
        </dd>
      </div>
    </dl>
  );
}
