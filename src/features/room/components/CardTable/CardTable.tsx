'use client';

import type { CSSProperties } from 'react';
import { useState } from 'react';
import { PlayingCard } from '@/components/cards/PlayingCard';
import type { RoomMember } from '../../types';
import { CardOptionsSheet } from '../CardOptionsSheet';
import styles from './styles.module.css';

type CardTableProps = {
  members: RoomMember[];
  groupId: string;
  groupName: string;
  viewerIsOwner: boolean;
  editable: boolean;
};

// The cards on the table. Tapping a card opens its options.
export function CardTable({
  members,
  groupId,
  groupName,
  viewerIsOwner,
  editable,
}: CardTableProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = members.find((member) => member.userId === selectedId) ?? null;

  return (
    <>
      <ul className={styles.grid} aria-label="Participantes">
        {members.map((member, index) => (
          <li key={member.userId} className={styles.item} style={{ '--i': index } as CSSProperties}>
            <button
              type="button"
              className={styles.cardButton}
              onClick={() => setSelectedId(member.userId)}
              aria-label={`${member.isMe ? 'Tu carta' : member.displayName}: ver opciones`}
            >
              <PlayingCard name={member.displayName} suit={member.suit} mine={member.isMe} />
            </button>
            {member.isOwner && <span className={styles.owner}>Organiza</span>}
          </li>
        ))}
      </ul>
      <CardOptionsSheet
        key={selectedId ?? 'none'}
        member={selected}
        onClose={() => setSelectedId(null)}
        groupId={groupId}
        groupName={groupName}
        viewerIsOwner={viewerIsOwner}
        editable={editable}
      />
    </>
  );
}
