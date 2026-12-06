'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { InviteSheet } from '@/features/invites/components/InviteSheet';
import { JoinFlowModal } from '@/features/invites/components/JoinFlowModal';
import type { InviteGroup } from '@/features/invites/types';
import styles from './styles.module.css';

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();

const GROUP: InviteGroup = {
  id: '00000000-0000-0000-0000-000000000000',
  name: 'Navidad Oficina',
  ownerName: 'Marta',
  memberCount: 7,
  maxMembers: 12,
  eventAt: inDays(20),
  joinDeadline: inDays(10),
  location: 'Restaurante La Encina',
  budgetMin: 20,
  budgetMax: 30,
  currency: 'EUR',
  sizeFields: ['top', 'bottom', 'shoes'],
};

// Visual check only: submitting would call the real server actions.
export function InviteDemo() {
  const [open, setOpen] = useState<'join' | 'invite' | null>(null);
  return (
    <div className={styles.row}>
      <Button size="s" variant="secondary" onClick={() => setOpen('join')}>
        Pop-up de invitación
      </Button>
      <Button size="s" variant="secondary" onClick={() => setOpen('invite')}>
        Hoja de invitar
      </Button>
      {open === 'join' && (
        <JoinFlowModal
          group={GROUP}
          target={{ code: 'K7MPQ2XA' }}
          defaultDisplayName="Sofía"
          onCancel={() => setOpen(null)}
        />
      )}
      <InviteSheet
        open={open === 'invite'}
        onClose={() => setOpen(null)}
        groupId={GROUP.id}
        groupName={GROUP.name}
        joinDeadline={GROUP.joinDeadline}
        initialInvite={{ code: 'K7MPQ2XA', token: 'a'.repeat(48) }}
      />
    </div>
  );
}
