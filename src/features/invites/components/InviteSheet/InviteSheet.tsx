'use client';

import { Copy, Link2, RefreshCw, Share2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useToast } from '@/components/ui/Toast';
import { regenerateInvite } from '../../actions';
import { useShareInvite } from '../../hooks/useShareInvite';
import type { GroupInvite } from '../../types';
import styles from './styles.module.css';

type InviteSheetProps = {
  open: boolean;
  onClose: () => void;
  groupId: string;
  groupName: string;
  joinDeadline: string;
  initialInvite: GroupInvite;
};

export function InviteSheet({
  open,
  onClose,
  groupId,
  groupName,
  joinDeadline,
  initialInvite,
}: InviteSheetProps) {
  const toast = useToast();
  const [invite, setInvite] = useState(initialInvite);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { formattedCode, link, share, copyCode, copyLink } = useShareInvite({
    invite,
    groupName,
    joinDeadline,
  });

  const regenerate = () =>
    startTransition(async () => {
      const result = await regenerateInvite(groupId);
      setConfirmRegenerate(false);
      if (result.ok) {
        setInvite(result.data);
        toast({ message: 'Nuevo enlace y código listos', tone: 'success' });
      } else {
        toast({ message: result.error.message, tone: 'error' });
      }
    });

  return (
    <>
      <BottomSheet open={open} onClose={onClose} title="Invitar participantes">
        <p className={styles.lead}>Comparte el enlace o el código con quien quieras invitar.</p>

        <div className={styles.codeBox}>
          <span className={styles.codeLabel}>Código</span>
          <span className={styles.code}>{formattedCode}</span>
        </div>

        <Button fullWidth onClick={share} iconLeft={<Share2 aria-hidden="true" />}>
          Compartir invitación
        </Button>
        <div className={styles.row}>
          <Button
            variant="secondary"
            size="s"
            fullWidth
            onClick={copyCode}
            iconLeft={<Copy aria-hidden="true" />}
          >
            Copiar código
          </Button>
          <Button
            variant="secondary"
            size="s"
            fullWidth
            onClick={copyLink}
            iconLeft={<Link2 aria-hidden="true" />}
          >
            Copiar enlace
          </Button>
        </div>
        <p className={styles.link}>{link}</p>

        <button
          type="button"
          className={styles.regenerate}
          onClick={() => setConfirmRegenerate(true)}
        >
          <RefreshCw aria-hidden="true" />
          Regenerar enlace y código
        </button>
      </BottomSheet>

      <ConfirmDialog
        open={confirmRegenerate}
        onClose={() => setConfirmRegenerate(false)}
        onConfirm={regenerate}
        loading={isPending}
        title="¿Regenerar la invitación?"
        description="El enlace y el código anteriores dejarán de funcionar. Útil si se compartieron donde no debían."
        confirmLabel="Regenerar"
      />
    </>
  );
}
