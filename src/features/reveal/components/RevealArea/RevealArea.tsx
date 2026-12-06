import { PartyPopper, TriangleAlert } from 'lucide-react';
import { Banner } from '@/components/ui/Banner';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import type { RoomGroup, RoomMe, RoomMember } from '@/features/room/types';
import { formatBudget } from '@/lib/money';
import { getRevealStatusList, getSecretFriend } from '../../queries';
import type { EventInfo } from '../../types';
import { RevealFlow } from '../RevealFlow';
import { RevealProgress } from '../RevealProgress';
import { RevealedView } from '../RevealedView';
import styles from './styles.module.css';

type RevealAreaProps = {
  group: RoomGroup;
  members: RoomMember[];
  me: RoomMe;
};

// The room after the draw. Already revealed → the card, rendered on the server, no animation.
// Otherwise the client flow (shuffle on the first visit, then the deck).
export async function RevealArea({ group, members, me }: RevealAreaProps) {
  const [friend, reveals] = await Promise.all([
    me.revealed ? getSecretFriend(group.id) : null,
    getRevealStatusList(group.id),
  ]);
  const event: EventInfo = {
    eventAt: group.eventAt,
    location: group.location,
    budget: formatBudget(group.budgetMin, group.budgetMax, group.currency),
  };
  const redrawn = group.drawCount > 1 && !friend;

  return (
    <div className={styles.area}>
      <RevealProgress
        // Distinct from RevealFlow's key (same parent); a redraw resets the counter.
        key={`progress-${group.drawCount}`}
        groupId={group.id}
        myUserId={me.userId}
        initialEntries={reveals}
      />
      {group.status === 'finished' && (
        <Banner tone="accent" icon={<PartyPopper />}>
          ¡El evento ya pasó! Esperamos que hayas acertado con el regalo.
        </Banner>
      )}
      {redrawn && (
        <Banner tone="warning" icon={<TriangleAlert />}>
          El sorteo se repitió
          {group.drawnAt && (
            <>
              {' '}
              el <LocalDateTime iso={group.drawnAt} />
            </>
          )}
          . Vuelve a sacar tu carta.
        </Banner>
      )}

      {friend ? (
        <RevealedView friend={friend} event={event} />
      ) : (
        // A new draw (drawCount) starts the flow from scratch.
        <RevealFlow
          key={group.drawCount}
          groupId={group.id}
          shuffleSeen={me.shuffleSeen}
          event={event}
          cards={members.map((member) => ({
            id: member.userId,
            name: member.displayName,
            suit: member.suit,
            mine: member.isMe,
          }))}
        />
      )}
    </div>
  );
}
