'use client';

import { CircleCheck, Clock } from 'lucide-react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import type { RevealStatusEntry } from '../../types';
import styles from './styles.module.css';

type RevealStatusSheetProps = {
  open: boolean;
  onClose: () => void;
  entries: RevealStatusEntry[];
  myUserId: string;
  /** The list is being refreshed in the background. */
  isRefreshing?: boolean;
};

// (Any member) Who already saw their card. Never who got whom.
export function RevealStatusSheet({
  open,
  onClose,
  entries,
  myUserId,
  isRefreshing = false,
}: RevealStatusSheetProps) {
  const seen = entries.filter((entry) => entry.revealed).length;

  return (
    <BottomSheet open={open} onClose={onClose} title="¿Quién ya vio su carta?">
      <p className={styles.lead} aria-live="polite" aria-busy={isRefreshing}>
        <strong>
          {seen} de {entries.length}
        </strong>{' '}
        ya vieron su carta. Nadie, ni siquiera el organizador, puede ver a quién le tocó cada
        uno.
      </p>
      <ul className={styles.list}>
        {entries.map((entry) => (
          <li key={entry.userId} className={styles.row}>
            <span className={styles.name}>
              {entry.name}
              {entry.userId === myUserId && <span className={styles.me}> (tú)</span>}
            </span>
            {entry.revealed ? (
              <span className={styles.seen}>
                <CircleCheck aria-hidden="true" />
                Ya la vio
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
