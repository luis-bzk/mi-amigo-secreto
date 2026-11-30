'use client';

import { ShuffleStage } from '@/features/draw/components/ShuffleStage';
import { useDrawFlow } from '@/features/draw/hooks/useDrawFlow';
import type { GroupInvite } from '@/features/invites/types';
import type { RoomGroup, RoomMember } from '../../types';
import { CardTable } from '../CardTable';
import { TableActions } from '../TableActions';

type TableAreaProps = {
  group: RoomGroup;
  members: RoomMember[];
  isOwner: boolean;
  invite: GroupInvite | null;
  autoOpenInvite: boolean;
};

// Before the draw: the cards on the table + actions. When the owner confirms the draw,
// the table becomes the shuffle stage while the server makes the assignment.
export function TableArea({ group, members, isOwner, invite, autoOpenInvite }: TableAreaProps) {
  const { phase, start, onShuffleComplete } = useDrawFlow(group.id);

  if (phase === 'shuffling') {
    return (
      <ShuffleStage
        cards={members.map((member) => ({
          id: member.userId,
          name: member.displayName,
          suit: member.suit,
          mine: member.isMe,
        }))}
        onComplete={onShuffleComplete}
      />
    );
  }

  return (
    <>
      <CardTable
        members={members}
        groupId={group.id}
        groupName={group.name}
        viewerIsOwner={isOwner}
        editable
      />
      <TableActions
        group={group}
        memberCount={members.length}
        isOwner={isOwner}
        invite={invite}
        autoOpenInvite={autoOpenInvite}
        onStartDraw={start}
      />
    </>
  );
}
