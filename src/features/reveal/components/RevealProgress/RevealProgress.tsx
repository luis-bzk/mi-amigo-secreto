'use client';

import { ChevronRight, CircleCheck, Eye } from 'lucide-react';
import { useState } from 'react';
import { useRevealStatus } from '../../hooks/useRevealStatus';
import type { RevealStatusEntry } from '../../types';
import { RevealStatusSheet } from '../RevealStatusSheet';
import styles from './styles.module.css';

type RevealProgressProps = {
  groupId: string;
  myUserId: string;
  /** Rendered on the server; refreshed every time the list opens. */
  initialEntries: RevealStatusEntry[];
};

// After the draw, for everyone: "9/10 ya vieron su carta". Tap → who did and who did not.
export function RevealProgress({ groupId, myUserId, initialEntries }: RevealProgressProps) {
  const [open, setOpen] = useState(false);
  const { entries, refresh, isLoading } = useRevealStatus(groupId, initialEntries);
  if (entries.length === 0) return null;

  const seen = entries.filter((entry) => entry.revealed).length;
  const total = entries.length;
  const done = seen === total;

  return (
    <>
      <button
        type="button"
        className={styles.badge}
        data-done={done || undefined}
        onClick={() => {
          setOpen(true);
          refresh();
        }}
        aria-label={`${seen} de ${total} ya vieron su carta. Ver quién`}
      >
        {done ? <CircleCheck aria-hidden="true" /> : <Eye aria-hidden="true" />}
        <span className={styles.count}>
          {seen}/{total}
        </span>
        <span className={styles.text}>
          {done ? '¡Todos vieron su carta!' : 'ya vieron su carta'}
        </span>
        <ChevronRight aria-hidden="true" className={styles.chevron} />
      </button>
      <RevealStatusSheet
        open={open}
        onClose={() => setOpen(false)}
        entries={entries}
        myUserId={myUserId}
        isRefreshing={isLoading}
      />
    </>
  );
}
