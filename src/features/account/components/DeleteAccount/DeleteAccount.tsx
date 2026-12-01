'use client';

import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDeleteAccount } from '../../hooks/useDeleteAccount';
import { DELETE_CONFIRM_TEXT } from '../../schemas';
import { DeletionImpactSummary } from '../DeletionImpactSummary';

export function DeleteAccount() {
  const { step, impact, isPending, start, next, cancel, confirm } = useDeleteAccount();

  return (
    <>
      <Button
        variant="danger"
        fullWidth
        loading={isPending && step === 'idle'}
        iconLeft={<Trash2 aria-hidden="true" />}
        onClick={start}
      >
        Eliminar mi cuenta
      </Button>

      <ConfirmDialog
        open={step === 'impact'}
        onClose={cancel}
        onConfirm={next}
        tone="danger"
        title="¿Eliminar tu cuenta?"
        description={impact && <DeletionImpactSummary impact={impact} />}
        confirmLabel="Continuar"
      />
      <ConfirmDialog
        open={step === 'confirm'}
        onClose={cancel}
        onConfirm={confirm}
        loading={isPending}
        tone="danger"
        requireText={DELETE_CONFIRM_TEXT}
        title="Esta acción es irreversible"
        description={
          <p>
            Tu cuenta se borrará para siempre. Si vuelves a entrar con Google, empezarás de cero.
          </p>
        }
        confirmLabel="Eliminar mi cuenta"
      />
    </>
  );
}
