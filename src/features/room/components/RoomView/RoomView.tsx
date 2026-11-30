import { JoinedToast } from '@/features/invites/components/JoinedToast';
import { roomBanner } from '../../banner';
import { getRoom } from '../../queries';
import { CardTable } from '../CardTable';
import { DrawnPlaceholder } from '../DrawnPlaceholder';
import { GroupInfoStrip } from '../GroupInfoStrip';
import { GroupMenu } from '../GroupMenu';
import { RoomHeader } from '../RoomHeader';
import { RoomStatusBanner } from '../RoomStatusBanner';
import { TableActions } from '../TableActions';
import styles from './styles.module.css';

type RoomViewProps = {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// The group room. Reads the session: render inside <Suspense>.
export async function RoomView({ params, searchParams }: RoomViewProps) {
  const [{ groupId }, query] = await Promise.all([params, searchParams]);
  const room = await getRoom(groupId);
  const { group, members, me } = room;

  const beforeDraw = group.status === 'open' || group.status === 'closed';
  const count = members.length;
  const canReopen =
    group.status === 'closed' &&
    new Date(group.joinDeadline) > new Date() &&
    count < group.maxMembers;

  return (
    <div className={styles.room}>
      <JoinedToast joined={query.joined === '1'} />
      <RoomHeader
        title={group.name}
        actions={
          <GroupMenu group={group} memberCount={count} isOwner={me.isOwner} canReopen={canReopen} />
        }
      />
      <GroupInfoStrip group={group} memberCount={count} />

      {beforeDraw ? (
        <>
          <RoomStatusBanner banner={roomBanner(group, count, me.isOwner)} />
          <CardTable
            members={members}
            groupId={group.id}
            groupName={group.name}
            viewerIsOwner={me.isOwner}
            editable={beforeDraw}
          />
          <TableActions room={room} autoOpenInvite={query.created === '1'} />
        </>
      ) : (
        <DrawnPlaceholder finished={group.status === 'finished'} />
      )}
    </div>
  );
}
