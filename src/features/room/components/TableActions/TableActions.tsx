'use client';

import { Pencil } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { DrawButton } from '@/features/draw/components/DrawButton';
import { RoomInviteControls } from '@/features/invites/components/RoomInviteControls';
import type { GroupInvite } from '@/features/invites/types';
import type { RoomGroup } from '../../types';
import styles from './styles.module.css';

type TableActionsProps = {
  group: RoomGroup;
  memberCount: number;
  isOwner: boolean;
  invite: GroupInvite | null;
  autoOpenInvite: boolean;
  onStartDraw: () => void;
};

// Sticky bottom actions before the draw.
// Owner: invite (while open) + draw. Participant: edit my card.
export function TableActions({
  group,
  memberCount,
  isOwner,
  invite,
  autoOpenInvite,
  onStartDraw,
}: TableActionsProps) {
  if (!isOwner) {
    return (
      <div className={styles.bar}>
        <ButtonLink
          href={`/groups/${group.id}/card`}
          variant="secondary"
          fullWidth
          iconLeft={<Pencil aria-hidden="true" />}
        >
          Editar mi carta
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className={styles.bar}>
      {invite && (
        <RoomInviteControls
          groupId={group.id}
          groupName={group.name}
          joinDeadline={group.joinDeadline}
          invite={invite}
          autoOpen={autoOpenInvite}
        />
      )}
      <DrawButton
        memberCount={memberCount}
        isOpen={group.status === 'open'}
        onConfirm={onStartDraw}
      />
    </div>
  );
}
