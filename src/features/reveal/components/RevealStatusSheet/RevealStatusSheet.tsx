'use client';

import { CircleCheck, Clock } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import type { RevealStatusEntry } from '../../types';
import styles from './styles.module.css';

type RevealStatusSheetProps = {
  open: boolean;
  onClose: () => void;
  entries: RevealStatusEntry[];
};

// (Owner) Who already saw their card. Never who got whom.
export function RevealStatusSheet({ open, onClose, entries }: RevealStatusSheetProps) {
  const seen = entries.filter((entry) => entry.revealed).length;

  return (
    <BottomSheet open={open} onClose={onClose} title="Estado de las cartas">
      <p className={styles.lead}>
        <strong>
          {seen} de {entries.length}
        </strong>{' '}
        ya vieron su carta. Nadie, ni siquiera tú, puede ver a quién le tocó cada uno.
      </p>
      <ul className={styles.list}>
        {entries.map((entry) => (
          <li key={entry.userId} className={styles.row}>
            <span className={styles.name}>{entry.name}</span>
            {entry.revealed ? (
              <span className={styles.seen}>
                <CircleCheck aria-hidden="true" />
                Ya vio su carta
              </span>
            ) : (
              <span className={styles.pending}>
                <Clock aria-hidden="true" />
                Pendiente
              </span>
            )}
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
