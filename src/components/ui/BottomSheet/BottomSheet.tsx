'use client';

import { useId, type ReactNode } from 'react';
import { useDialog } from '@/hooks/useDialog';
import styles from './styles.module.css';

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Visually hide the title (still read by screen readers). */
  hideTitle?: boolean;
  children: ReactNode;
};

// Panel that slides up from the bottom: card options, group menu, invite.
export function BottomSheet({
  open,
  onClose,
  title,
  hideTitle = false,
  children,
}: BottomSheetProps) {
  const { ref, onCancel, onClick } = useDialog(open, onClose);
  const titleId = useId();

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      onCancel={onCancel}
      onClick={onClick}
      aria-labelledby={titleId}
    >
      <div className={styles.panel} data-surface="paper">
        <span className={styles.handle} aria-hidden="true" />
        <h2 id={titleId} className={hideTitle ? styles.srOnly : styles.title}>
          {title}
        </h2>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  );
}
