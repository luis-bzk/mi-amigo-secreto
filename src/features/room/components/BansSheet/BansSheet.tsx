'use client';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { LocalDateTime } from '@/components/ui/LocalDateTime';
import { unbanMember, type BannedUser } from '@/features/groups/actions';
import { useRoomAction } from '../../hooks/useRoomAction';
import styles from './styles.module.css';

type BansSheetProps = {
  open: boolean;
  onClose: () => void;
  groupId: string;
  bans: BannedUser[];
  onUnbanned: (userId: string) => void;
};

export function BansSheet({ open, onClose, groupId, bans, onUnbanned }: BansSheetProps) {
  const { run, isPending } = useRoomAction();

  return (
    <BottomSheet open={open} onClose={onClose} title="Bloqueados">
      {bans.length === 0 ? (
        <p className={styles.empty}>No hay nadie bloqueado en este grupo.</p>
      ) : (
        <>
          <p className={styles.lead}>
            Las personas expulsadas no pueden volver a unirse hasta que las desbloquees.
          </p>
          <ul className={styles.list}>
            {bans.map((ban) => (
              <li key={ban.userId} className={styles.row}>
                <span className={styles.text}>
                  <span className={styles.name}>{ban.fullName}</span>
                  <span className={styles.date}>
                    Expulsado el <LocalDateTime iso={ban.bannedAt} format="day" />
                  </span>
                </span>
                <Button
                  size="s"
                  variant="secondary"
                  disabled={isPending}
                  onClick={() =>
                    run(() => unbanMember(groupId, ban.userId), {
                      success: `${ban.fullName} puede volver a unirse`,
                      onSuccess: () => onUnbanned(ban.userId),
                    })
                  }
                >
                  Desbloquear
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}
    </BottomSheet>
  );
}
