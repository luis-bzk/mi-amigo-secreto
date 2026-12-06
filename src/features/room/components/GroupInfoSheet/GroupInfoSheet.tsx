'use client';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import { SIZE_INFO } from '@/features/members/sizes';
import { formatBudget } from '@/lib/money';
import type { RoomGroup } from '../../types';
import styles from './styles.module.css';

type GroupInfoSheetProps = {
  open: boolean;
  onClose: () => void;
  group: RoomGroup;
  memberCount: number;
};

export function GroupInfoSheet({ open, onClose, group, memberCount }: GroupInfoSheetProps) {
  const budget = formatBudget(group.budgetMin, group.budgetMax, group.currency);
  return (
    <BottomSheet open={open} onClose={onClose} title={group.name}>
      {group.description && <p className={styles.description}>{group.description}</p>}
      <dl className={styles.list}>
        <div className={styles.item}>
          <dt>Evento</dt>
          <dd>
            <LocalDateTime iso={group.eventAt} format="long" />
          </dd>
        </div>
        {group.location && (
          <div className={styles.item}>
            <dt>Lugar</dt>
            <dd>{group.location}</dd>
          </div>
        )}
        <div className={styles.item}>
          <dt>Presupuesto</dt>
          <dd>{budget ?? 'Sin presupuesto definido'}</dd>
        </div>
        <div className={styles.item}>
          <dt>Tallas</dt>
          <dd>
            {group.sizeFields.length > 0
              ? group.sizeFields.map((field) => SIZE_INFO[field].label).join(', ')
              : 'No se piden (sin ropa)'}
          </dd>
        </div>
        <div className={styles.item}>
          <dt>Unirse hasta</dt>
          <dd>
            <LocalDateTime iso={group.joinDeadline} format="long" />
          </dd>
        </div>
        <div className={styles.item}>
          <dt>Participantes</dt>
          <dd>
            {memberCount} de {group.maxMembers}
          </dd>
        </div>
      </dl>
    </BottomSheet>
  );
}
