'use client';

import { Pencil, UserX } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import styles from './styles.module.css';

type Overlay = 'modal' | 'confirm' | 'danger' | 'sheet' | null;

export function OverlayDemo() {
  const [open, setOpen] = useState<Overlay>(null);
  const close = () => setOpen(null);

  return (
    <div className={styles.row}>
      <Button variant="secondary" size="s" onClick={() => setOpen('modal')}>
        Modal
      </Button>
      <Button variant="secondary" size="s" onClick={() => setOpen('confirm')}>
        Confirmar
      </Button>
      <Button variant="danger" size="s" onClick={() => setOpen('danger')}>
        Confirmar con texto
      </Button>
      <Button variant="secondary" size="s" onClick={() => setOpen('sheet')}>
        Bottom sheet
      </Button>

      <Modal open={open === 'modal'} onClose={close} title="Te invitaron a «Navidad Oficina»">
        <p>Organiza Marta · 19 dic · 19:30 · 20–30 €</p>
        <Button fullWidth onClick={close}>
          Unirme
        </Button>
        <Button variant="secondary" fullWidth onClick={close}>
          Ahora no
        </Button>
      </Modal>

      <ConfirmDialog
        open={open === 'confirm'}
        onClose={close}
        onConfirm={close}
        title="¿Hacer el sorteo ahora?"
        description="Hay 9 participantes en la mesa. Al sortear se cierran las inscripciones."
        confirmLabel="Barajar"
      />

      <ConfirmDialog
        open={open === 'danger'}
        onClose={close}
        onConfirm={close}
        tone="danger"
        title="Esta acción es irreversible"
        description={
          <p>
            Todos perderán su amigo secreto actual. Quedan <strong>3</strong> re-sorteos.
          </p>
        }
        confirmLabel="Repetir sorteo"
        requireText="Navidad Oficina"
      />

      <BottomSheet open={open === 'sheet'} onClose={close} title="Marta">
        <p className={styles.meta}>Se unió el 2 dic</p>
        <Button
          variant="secondary"
          fullWidth
          iconLeft={<Pencil aria-hidden="true" />}
          onClick={close}
        >
          Editar mi carta
        </Button>
        <Button variant="danger" fullWidth iconLeft={<UserX aria-hidden="true" />} onClick={close}>
          Expulsar del grupo
        </Button>
      </BottomSheet>
    </div>
  );
}
