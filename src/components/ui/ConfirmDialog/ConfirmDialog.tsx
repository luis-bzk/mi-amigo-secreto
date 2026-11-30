'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '../Button';
import { Modal } from '../Modal';
import { TextField } from '../TextField';
import styles from './styles.module.css';

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  /** If set, the confirm button stays disabled until the user types this exact text. */
  requireText?: string;
  loading?: boolean;
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  tone = 'default',
  requireText,
  loading = false,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const matches = !requireText || typed.trim() === requireText;

  const handleClose = () => {
    setTyped('');
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={title}>
      <div className={styles.description}>{description}</div>
      {requireText && (
        <TextField
          name="confirm-text"
          label={`Escribe «${requireText}» para confirmar`}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      )}
      <div className={styles.actions}>
        <Button
          variant={tone === 'danger' ? 'danger' : 'primary'}
          onClick={onConfirm}
          disabled={!matches}
          loading={loading}
          fullWidth
        >
          {confirmLabel}
        </Button>
        <Button variant="secondary" onClick={handleClose} disabled={loading} fullWidth>
          {cancelLabel}
        </Button>
      </div>
    </Modal>
  );
}
