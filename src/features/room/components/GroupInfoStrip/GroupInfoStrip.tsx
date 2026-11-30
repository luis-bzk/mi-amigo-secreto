'use client';

import { useState } from 'react';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import { formatBudget } from '@/lib/money';
import type { RoomGroup } from '../../types';
import { GroupInfoSheet } from '../GroupInfoSheet';
import styles from './styles.module.css';

type GroupInfoStripProps = {
  group: RoomGroup;
  memberCount: number;
};

// Three quick facts; tapping opens the full group info.
export function GroupInfoStrip({ group, memberCount }: GroupInfoStripProps) {
  const [open, setOpen] = useState(false);
  const budget = formatBudget(group.budgetMin, group.budgetMax, group.currency) ?? '—';

  return (
    <>
      <button
        type="button"
        className={styles.strip}
        onClick={() => setOpen(true)}
        aria-label="Ver información del grupo"
      >
        <span className={styles.cell}>
          <span className={styles.label}>Evento</span>
          <span className={styles.value}>
            <LocalDateTime iso={group.eventAt} />
          </span>
        </span>
        <span className={styles.cell}>
          <span className={styles.label}>Presupuesto</span>
          <span className={styles.value}>{budget}</span>
        </span>
        <span className={styles.cell}>
          <span className={styles.label}>Unirse hasta</span>
          <span className={styles.value}>
            <LocalDateTime iso={group.joinDeadline} format="day" />
          </span>
        </span>
      </button>
      <GroupInfoSheet
        open={open}
        onClose={() => setOpen(false)}
        group={group}
        memberCount={memberCount}
      />
    </>
  );
}
