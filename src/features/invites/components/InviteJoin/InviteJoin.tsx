'use client';

import { useRouter } from 'next/navigation';
import { Deck } from '@/components/cards/Deck';
import type { JoinTarget } from '../../hooks/useJoinGroup';
import type { InviteGroup } from '../../types';
import { JoinFlowModal } from '../JoinFlowModal';
import styles from './styles.module.css';

type InviteJoinProps = {
  group: InviteGroup;
  target: JoinTarget;
  defaultDisplayName: string;
};

// The table in the background with the join pop-up on top. "Ahora no" goes home.
export function InviteJoin({ group, target, defaultDisplayName }: InviteJoinProps) {
  const router = useRouter();
  return (
    <div className={styles.table}>
      <div className={styles.deck}>
        <Deck />
      </div>
      <JoinFlowModal
        group={group}
        target={target}
        defaultDisplayName={defaultDisplayName}
        onCancel={() => router.push('/')}
      />
    </div>
  );
}
