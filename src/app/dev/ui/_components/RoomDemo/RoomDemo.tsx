import { roomBanner } from '@/features/room/banner';
import { CardTable } from '@/features/room/components/CardTable';
import { GroupInfoStrip } from '@/features/room/components/GroupInfoStrip';
import { GroupMenu } from '@/features/room/components/GroupMenu';
import { RoomHeader } from '@/features/room/components/RoomHeader';
import { RoomStatusBanner } from '@/features/room/components/RoomStatusBanner';
import type { RoomGroup, RoomMember } from '@/features/room/types';
import styles from './styles.module.css';

const GROUP: RoomGroup = {
  id: '00000000-0000-0000-0000-000000000000',
  name: 'Navidad Oficina',
  description: 'Nada de bromas pesadas, ¡que sea algo útil!',
  eventAt: '2026-12-19T19:30:00Z',
  joinDeadline: '2026-12-15T22:59:00Z',
  location: 'Restaurante La Encina',
  budgetMin: 20,
  budgetMax: 30,
  currency: 'EUR',
  maxMembers: 12,
  status: 'open',
  ownerId: 'u1',
  drawCount: 0,
  drawnAt: null,
  closedReason: null,
  sizeFields: ['top', 'shoes'],
};

const NAMES = [
  'Luis',
  'Marta',
  'Javier',
  'Lucía',
  'Diego',
  'María José Fernández',
  'Pablo',
  'Irene',
];
const SUITS = ['heart', 'spade', 'diamond', 'club'] as const;

const MEMBERS: RoomMember[] = NAMES.map((name, index) => ({
  userId: `u${index + 1}`,
  displayName: name,
  suit: SUITS[index % 4],
  joinedAt: '2026-12-02T10:00:00Z',
  isOwner: index === 0,
  isMe: index === 0,
}));

// Visual check of the room as the OWNER (actions would hit the real server).
export function RoomDemo() {
  return (
    <div className={styles.room}>
      <RoomHeader
        title={GROUP.name}
        actions={<GroupMenu group={GROUP} memberCount={MEMBERS.length} isOwner canReopen={false} />}
      />
      <GroupInfoStrip group={GROUP} memberCount={MEMBERS.length} />
      <RoomStatusBanner banner={roomBanner(GROUP, MEMBERS.length, true, new Date('2026-12-01'))} />
      <CardTable
        members={MEMBERS}
        groupId={GROUP.id}
        groupName={GROUP.name}
        viewerIsOwner
        editable
      />
    </div>
  );
}
