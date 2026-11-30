import { Pencil } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { RoomInviteControls } from '@/features/invites/components/RoomInviteControls';
import type { Room } from '../../types';
import styles from './styles.module.css';

type TableActionsProps = {
  room: Room;
  autoOpenInvite: boolean;
};

// Sticky bottom actions before the draw. The draw button arrives in phase 09.
export function TableActions({ room, autoOpenInvite }: TableActionsProps) {
  const { group, me, invite } = room;
  const showInvite = me.isOwner && invite;

  return (
    <div className={styles.bar}>
      {showInvite ? (
        <RoomInviteControls
          groupId={group.id}
          groupName={group.name}
          joinDeadline={group.joinDeadline}
          invite={invite}
          autoOpen={autoOpenInvite}
        />
      ) : (
        <ButtonLink
          href={`/groups/${group.id}/card`}
          variant="secondary"
          fullWidth
          iconLeft={<Pencil aria-hidden="true" />}
        >
          Editar mi carta
        </ButtonLink>
      )}
    </div>
  );
}
