'use client';

import {
  Ban,
  Eye,
  Info,
  Lock,
  LockOpen,
  LogOut,
  MoreHorizontal,
  Pencil,
  Settings2,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { IconButton } from '@/components/ui/IconButton';
import { drawGroup } from '@/features/draw/actions';
import { deleteGroup, leaveGroup, setGroupOpen } from '@/features/groups/actions';
import { RevealStatusSheet } from '@/features/reveal/components/RevealStatusSheet';
import { useRevealStatus } from '@/features/reveal/hooks/useRevealStatus';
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

type Dialog =
  'close' | 'delete' | 'leave' | 'bans' | 'info' | 'reveals' | 'redraw' | 'redrawConfirm' | null;

// 1 draw + 3 redraws (same limit as public.draw_group).
const MAX_DRAWS = 4;

export function GroupMenu({ group, memberCount, isOwner, canReopen }: GroupMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const { run, isPending } = useRoomAction();
  const { bans, load: loadBans, remove: removeBan, isLoading: bansLoading } = useBans(group.id);
  const reveals = useRevealStatus(group.id);

  const beforeDraw = group.status === 'open' || group.status === 'closed';
  const redrawsLeft = MAX_DRAWS - group.drawCount;
  const canRedraw = isOwner && group.status === 'drawn' && redrawsLeft > 0;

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
        {group.status !== 'finished' && (
          <MenuItem
            icon={<Pencil />}
            href={`/groups/${group.id}/card`}
            onClick={() => setMenuOpen(false)}
          >
            Editar mi carta
          </MenuItem>
        )}
        {isOwner && !beforeDraw && (
          <MenuItem icon={<Eye />} onClick={() => reveals.load(() => openDialog('reveals'))}>
            {reveals.isLoading ? 'Cargando…' : 'Estado de las cartas'}
          </MenuItem>
        )}
        {canRedraw && (
          <MenuItem icon={<Shuffle />} onClick={() => openDialog('redraw')}>
            Repetir sorteo
          </MenuItem>
        )}
        {isOwner && beforeDraw && (
          <MenuItem
            icon={<Settings2 />}
            href={`/groups/${group.id}/edit`}
            onClick={() => setMenuOpen(false)}
          >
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
      <RevealStatusSheet
        open={dialog === 'reveals'}
        onClose={closeDialog}
        entries={reveals.entries}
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
        open={dialog === 'redraw'}
        onClose={closeDialog}
        tone="danger"
        onConfirm={() => setDialog('redrawConfirm')}
        title="¿Seguro que quieres repetir el sorteo?"
        description="Todos perderán su amigo secreto actual, incluso quienes ya lo vieron."
        confirmLabel="Continuar"
      />
      <ConfirmDialog
        open={dialog === 'redrawConfirm'}
        onClose={closeDialog}
        loading={isPending}
        tone="danger"
        requireText={group.name}
        onConfirm={() =>
          run(() => drawGroup(group.id, group.name), {
            success: 'Sorteo repetido: todos vuelven a sacar carta',
            onSuccess: closeDialog,
          })
        }
        title="Esta acción es irreversible"
        description={
          <p>
            Se hará un sorteo nuevo y todos tendrán que volver a sacar su carta. Te{' '}
            {redrawsLeft === 1 ? 'queda' : 'quedan'} <strong>{redrawsLeft}</strong>{' '}
            {redrawsLeft === 1 ? 're-sorteo' : 're-sorteos'}.
          </p>
        }
        confirmLabel="Repetir sorteo"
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
