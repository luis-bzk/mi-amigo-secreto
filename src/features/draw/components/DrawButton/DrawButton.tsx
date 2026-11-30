'use client';

import { Shuffle } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { MIN_MEMBERS_TO_DRAW } from '@/features/room/banner';
import styles from './styles.module.css';

type DrawButtonProps = {
  memberCount: number;
  /** Open groups get closed by the draw itself. */
  isOpen: boolean;
  onConfirm: () => void;
};

export function DrawButton({ memberCount, isOpen, onConfirm }: DrawButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const enough = memberCount >= MIN_MEMBERS_TO_DRAW;

  return (
    <>
      <Button
        fullWidth
        disabled={!enough}
        onClick={() => setConfirming(true)}
        iconLeft={<Shuffle aria-hidden="true" />}
        aria-describedby={enough ? undefined : 'draw-hint'}
      >
        {isOpen ? 'Cerrar e iniciar sorteo' : 'Iniciar sorteo'}
      </Button>
      {!enough && (
        <p id="draw-hint" className={styles.hint}>
          Hacen falta al menos {MIN_MEMBERS_TO_DRAW} participantes para sortear.
        </p>
      )}
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          onConfirm();
        }}
        title="¿Hacer el sorteo ahora?"
        description={
          <p>
            Hay <strong>{memberCount} participantes</strong> en la mesa. Al sortear se cierran las
            inscripciones y ya no se podrán editar nombres, expulsar ni salir.
          </p>
        }
        confirmLabel="Barajar"
      />
    </>
  );
}
