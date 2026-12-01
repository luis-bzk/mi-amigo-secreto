'use client';

import { LogOut, Pencil, UserX } from 'lucide-react';
import { useState } from 'react';
import { PlayingCard } from '@/components/cards/PlayingCard';
import { Badge } from '@/components/ui/Badge';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import { kickMember, leaveGroup } from '@/features/groups/actions';
import { useRoomAction } from '../../hooks/useRoomAction';
import type { RoomMember } from '../../types';
import styles from './styles.module.css';

type CardOptionsSheetProps = {
  member: RoomMember | null;
  onClose: () => void;
  groupId: string;
  groupName: string;
  viewerIsOwner: boolean;
  /** Before the draw: kicking and leaving are allowed. */
  editable: boolean;
};

export function CardOptionsSheet({
  member,
  onClose,
  groupId,
  groupName,
  viewerIsOwner,
  editable,
}: CardOptionsSheetProps) {
  const [confirm, setConfirm] = useState<'kick' | 'leave' | null>(null);
  const { run, isPending } = useRoomAction();

  if (!member) return null;

  const canKick = viewerIsOwner && !member.isMe && editable;
  const canLeave = member.isMe && !viewerIsOwner && editable;

  const kick = () =>
    run(() => kickMember(groupId, member.userId), {
      success: `${member.displayName} salió de la mesa`,
      onSuccess: () => {
        setConfirm(null);
        onClose();
      },
    });

  const leave = () =>
    run(() => leaveGroup(groupId), { success: `Saliste de «${groupName}»`, redirectTo: '/' });

  return (
    <>
      <BottomSheet open onClose={onClose} title={member.isMe ? 'Tu carta' : member.displayName}>
        <div className={styles.header}>
          <div className={styles.card}>
            <PlayingCard name={member.displayName} suit={member.suit} mine={member.isMe} />
          </div>
          <div className={styles.meta}>
            {member.isOwner && <Badge tone="accent">Organiza</Badge>}
            <span className={styles.joined}>
              Se unió el <LocalDateTime iso={member.joinedAt} format="day" />
            </span>
          </div>
        </div>

        {member.isMe && (
          <ButtonLink
            href={`/groups/${groupId}/card`}
            onClick={onClose}
            variant="secondary"
            fullWidth
            iconLeft={<Pencil aria-hidden="true" />}
          >
            Editar mi carta
          </ButtonLink>
        )}
        {canLeave && (
          <Button
            variant="ghost"
            fullWidth
            onClick={() => setConfirm('leave')}
            iconLeft={<LogOut aria-hidden="true" />}
          >
            Salir del grupo
          </Button>
        )}
        {canKick && (
          <Button
            variant="danger"
            fullWidth
            onClick={() => setConfirm('kick')}
            iconLeft={<UserX aria-hidden="true" />}
          >
            Expulsar del grupo
          </Button>
        )}
        {!member.isMe && !canKick && (
          <p className={styles.note}>Las pistas de cada carta son secretas hasta el sorteo.</p>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={confirm === 'kick'}
        onClose={() => setConfirm(null)}
        onConfirm={kick}
        loading={isPending}
        tone="danger"
        title={`¿Expulsar a ${member.displayName}?`}
        description={
          <p>
            Saldrá del grupo y <strong>no podrá volver a unirse</strong> con el enlace ni con el
            código. Podrás desbloquearle desde el menú ⋯ → Bloqueados.
          </p>
        }
        confirmLabel="Expulsar"
      />
      <ConfirmDialog
        open={confirm === 'leave'}
        onClose={() => setConfirm(null)}
        onConfirm={leave}
        loading={isPending}
        title={`¿Salir de «${groupName}»?`}
        description="Podrás volver a unirte con la invitación mientras las inscripciones sigan abiertas."
        confirmLabel="Salir del grupo"
      />
    </>
  );
}
