'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import type { JoinTarget } from '../../hooks/useJoinGroup';
import type { InviteGroup } from '../../types';
import { InviteGroupSummary } from '../InviteGroupSummary';
import { JoinCardStep } from '../JoinCardStep';
import styles from './styles.module.css';

type JoinFlowModalProps = {
  group: InviteGroup;
  target: JoinTarget;
  defaultDisplayName: string;
  /** "Ahora no" / leaving without joining. */
  onCancel: () => void;
};

// ALWAYS shown before joining: A) confirm the invitation, B) fill "Tu carta".
export function JoinFlowModal({ group, target, defaultDisplayName, onCancel }: JoinFlowModalProps) {
  const [step, setStep] = useState<'confirm' | 'card'>('confirm');
  const [confirmLeave, setConfirmLeave] = useState(false);

  const close = () => (step === 'confirm' ? onCancel() : setConfirmLeave(true));

  return (
    <>
      <Modal
        open
        onClose={close}
        title={step === 'confirm' ? `Te invitaron a «${group.name}»` : 'Tu carta'}
      >
        {step === 'confirm' ? (
          <>
            <p className={styles.owner}>
              Organiza <strong>{group.ownerName}</strong>
            </p>
            <InviteGroupSummary group={group} />
            <div className={styles.actions}>
              <Button fullWidth onClick={() => setStep('card')}>
                Unirme
              </Button>
              <Button variant="secondary" fullWidth onClick={onCancel}>
                Ahora no
              </Button>
            </div>
          </>
        ) : (
          <JoinCardStep
            target={target}
            defaultDisplayName={defaultDisplayName}
            sizeFields={group.sizeFields}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={confirmLeave}
        onClose={() => setConfirmLeave(false)}
        onConfirm={onCancel}
        title="¿Salir sin unirte?"
        description="No se guardará tu carta. Puedes volver a unirte con la invitación mientras esté abierta."
        confirmLabel="Salir"
        cancelLabel="Seguir aquí"
      />
    </>
  );
}
