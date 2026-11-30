'use client';

import {
  Ban,
  Info,
  Lock,
  LockOpen,
  LogOut,
  MoreHorizontal,
  Pencil,
  Settings2,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { IconButton } from '@/components/ui/IconButton';
import { deleteGroup, leaveGroup, setGroupOpen } from '@/features/groups/actions';
import { useBans } from '../../hooks/useBans';
import { useRoomAction } from '../../hooks/useRoomAction';
import type { RoomGroup } from '../../types';
import { BansSheet } from '../BansSheet';
import { GroupInfoSheet } from '../GroupInfoSheet';
import { MenuItem } from '../MenuItem';

type GroupMenuProps = {
  group: RoomGroup;
  memberCount: number;
  isOwner: boolean;
  /** Computed on the server: closed, deadline still ahead and seats left. */
  canReopen: boolean;
};

type Dialog = 'close' | 'delete' | 'leave' | 'bans' | 'info' | null;

export function GroupMenu({ group, memberCount, isOwner, canReopen }: GroupMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const { run, isPending } = useRoomAction();
  const { bans, load: loadBans, remove: removeBan, isLoading: bansLoading } = useBans(group.id);

  const beforeDraw = group.status === 'open' || group.status === 'closed';

  const openDialog = (next: Dialog) => {
    setMenuOpen(false);
    setDialog(next);
  };
  const closeDialog = () => setDialog(null);

  return (
    <>
      <IconButton
        icon={<MoreHorizontal aria-hidden="true" />}
        label="Opciones del grupo"
        onClick={() => setMenuOpen(true)}
      />

      <BottomSheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Opciones del grupo">
        <MenuItem icon={<Info />} onClick={() => openDialog('info')}>
          Información del grupo
        </MenuItem>
        {beforeDraw && (
          <MenuItem icon={<Pencil />} href={`/groups/${group.id}/card`}>
            Editar mi carta
          </MenuItem>
        )}
        {isOwner && beforeDraw && (
          <MenuItem icon={<Settings2 />} href={`/groups/${group.id}/edit`}>
            Editar grupo
          </MenuItem>
        )}
        {isOwner && group.status === 'open' && (
          <MenuItem icon={<Lock />} onClick={() => openDialog('close')}>
            Cerrar inscripciones
          </MenuItem>
        )}
        {isOwner && canReopen && (
          <MenuItem
            icon={<LockOpen />}
            onClick={() => {
              setMenuOpen(false);
              run(() => setGroupOpen(group.id, true), { success: 'Inscripciones reabiertas' });
            }}
          >
            Reabrir inscripciones
          </MenuItem>
        )}
        {isOwner && (
          <MenuItem icon={<Ban />} onClick={() => loadBans(() => openDialog('bans'))}>
            {bansLoading ? 'Cargando bloqueados…' : 'Bloqueados'}
          </MenuItem>
        )}
        {!isOwner && beforeDraw && (
          <MenuItem icon={<LogOut />} onClick={() => openDialog('leave')}>
            Salir del grupo
          </MenuItem>
        )}
        {isOwner && (
          <MenuItem icon={<Trash2 />} tone="danger" onClick={() => openDialog('delete')}>
            Eliminar grupo
          </MenuItem>
        )}
      </BottomSheet>

      <GroupInfoSheet
        open={dialog === 'info'}
        onClose={closeDialog}
        group={group}
        memberCount={memberCount}
      />
      <BansSheet
        open={dialog === 'bans'}
        onClose={closeDialog}
        groupId={group.id}
        bans={bans}
        onUnbanned={removeBan}
      />
      <ConfirmDialog
        open={dialog === 'close'}
        onClose={closeDialog}
        loading={isPending}
        onConfirm={() =>
          run(() => setGroupOpen(group.id, false), {
            success: 'Inscripciones cerradas',
            onSuccess: closeDialog,
          })
        }
        title="¿Cerrar inscripciones?"
        description="Nadie más podrá unirse con el enlace ni con el código. Podrás reabrirlas mientras no haya pasado la fecha límite."
        confirmLabel="Cerrar inscripciones"
      />
      <ConfirmDialog
        open={dialog === 'leave'}
        onClose={closeDialog}
        loading={isPending}
        onConfirm={() =>
          run(() => leaveGroup(group.id), {
            success: `Saliste de «${group.name}»`,
            redirectTo: '/',
          })
        }
        title={`¿Salir de «${group.name}»?`}
        description="Podrás volver a unirte con la invitación mientras las inscripciones sigan abiertas."
        confirmLabel="Salir del grupo"
      />
      <ConfirmDialog
        open={dialog === 'delete'}
        onClose={closeDialog}
        loading={isPending}
        tone="danger"
        requireText={group.name}
        onConfirm={() =>
          run(() => deleteGroup(group.id, group.name), {
            success: 'Grupo eliminado',
            redirectTo: '/',
          })
        }
        title="¿Eliminar el grupo?"
        description={
          <p>
            Se borrarán el grupo y todas sus cartas. Avisaremos a los participantes.{' '}
            <strong>Esta acción no se puede deshacer.</strong>
          </p>
        }
        confirmLabel="Eliminar grupo"
      />
    </>
  );
}
