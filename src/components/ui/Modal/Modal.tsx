'use client';

import { X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useDialog } from '@/hooks/useDialog';
import { IconButton } from '../IconButton';
import styles from './styles.module.css';

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Hide the X button (for flows that must be answered explicitly). */
  hideClose?: boolean;
};

export function Modal({ open, onClose, title, children, hideClose = false }: ModalProps) {
  const { ref, onCancel, onClick } = useDialog(open, onClose);
  const titleId = useId();

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      onCancel={onCancel}
      onClick={onClick}
      aria-labelledby={titleId}
    >
      <div className={styles.panel} data-surface="paper">
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          {!hideClose && (
            <IconButton
              icon={<X aria-hidden="true" />}
              label="Cerrar"
              onClick={onClose}
              className={styles.close}
            />
          )}
        </header>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  );
}
