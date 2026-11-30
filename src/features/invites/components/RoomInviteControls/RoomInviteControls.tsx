'use client';

import { UserPlus } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { GroupInvite } from '../../types';
import { InviteSheet } from '../InviteSheet';

type RoomInviteControlsProps = {
  groupId: string;
  groupName: string;
  joinDeadline: string;
  invite: GroupInvite;
  /** Open right away after creating the group (?created=1). */
  autoOpen: boolean;
};

export function RoomInviteControls({ autoOpen, ...sheetProps }: RoomInviteControlsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(autoOpen);

  const close = () => {
    setOpen(false);
    // Drop ?created=1 so a refresh does not reopen the sheet.
    if (autoOpen) router.replace(pathname, { scroll: false });
  };

  return (
    <>
      <Button
        variant="secondary"
        fullWidth
        onClick={() => setOpen(true)}
        iconLeft={<UserPlus aria-hidden="true" />}
      >
        Invitar participantes
      </Button>
      <InviteSheet open={open} onClose={close} {...sheetProps} initialInvite={sheetProps.invite} />
    </>
  );
}
