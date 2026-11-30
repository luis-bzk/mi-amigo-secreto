'use client';

import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/dates';
import { publicEnv } from '@/lib/env';
import { buildShareMessage, formatCode } from '../code';
import type { GroupInvite } from '../types';

type ShareInviteOptions = {
  invite: GroupInvite;
  groupName: string;
  joinDeadline: string;
};

export function useShareInvite({ invite, groupName, joinDeadline }: ShareInviteOptions) {
  const toast = useToast();
  const site = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '');
  const link = `${site}/invite/${invite.token}`;
  const joinUrl = `${site}/join`;
  const message = buildShareMessage({
    groupName,
    link,
    joinUrl,
    code: invite.code,
    deadline: formatDate(joinDeadline, 'day'),
  });

  const copy = async (text: string, success: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ message: success, tone: 'success' });
    } catch {
      toast({ message: 'No se pudo copiar. Mantén pulsado para copiarlo a mano.', tone: 'error' });
    }
  };

  // Native share sheet on phones (WhatsApp, Telegram...); clipboard fallback on desktop.
  const share = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `Amigo secreto «${groupName}»`, text: message });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return; // user closed it
      }
    }
    await copy(message, 'Invitación copiada. Pégala en WhatsApp o donde quieras.');
  };

  return {
    link,
    formattedCode: formatCode(invite.code),
    share,
    copyCode: () => copy(formatCode(invite.code), 'Código copiado'),
    copyLink: () => copy(link, 'Enlace copiado'),
  };
}
