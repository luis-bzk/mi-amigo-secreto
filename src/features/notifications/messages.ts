import {
  CalendarClock,
  Gift,
  Lock,
  Shuffle,
  Trash2,
  TriangleAlert,
  UserMinus,
  UserPlus,
  UserX,
  type LucideIcon,
} from 'lucide-react';
import type { Database } from '@/types/database';

export type NotificationType = Database['public']['Enums']['notification_type'];

export type NotificationText = {
  title: string;
  /** Where tapping it goes; null when there is nothing to open (kicked, deleted). */
  href: string | null;
  icon: LucideIcon;
};

type Payload = Record<string, unknown>;

const text = (payload: Payload, key: string, fallback: string) => {
  const value = payload[key];
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
};

const CLOSED_REASON: Record<string, string> = {
  manual: 'El organizador cerró las inscripciones',
  deadline: 'Pasó la fecha límite',
  full: 'La mesa está completa',
};

// One place for every notification text (bell toasts, /notifications, emails).
export function describeNotification(
  type: NotificationType,
  rawPayload: unknown,
  groupId: string | null,
): NotificationText {
  const payload: Payload =
    rawPayload && typeof rawPayload === 'object' ? (rawPayload as Payload) : {};
  const group = `«${text(payload, 'group_name', 'tu grupo')}»`;
  const member = text(payload, 'member_name', 'Alguien');
  const href = groupId ? `/groups/${groupId}` : null;

  switch (type) {
    case 'joined_group':
      return { title: `Te uniste a ${group}`, href, icon: UserPlus };
    case 'member_joined':
      return { title: `${member} se unió a ${group}`, href, icon: UserPlus };
    case 'member_left':
      return { title: `${member} salió de ${group}`, href, icon: UserMinus };
    case 'kicked':
      return { title: `Te sacaron de ${group}`, href: null, icon: UserX };
    case 'group_closed': {
      const reason = CLOSED_REASON[text(payload, 'reason', 'manual')] ?? CLOSED_REASON.manual;
      return { title: `Inscripciones cerradas en ${group}. ${reason}.`, href, icon: Lock };
    }
    case 'draw_done':
      return {
        title: `¡Ya se hizo el sorteo en ${group}! Descubre a tu amigo secreto`,
        href,
        icon: Gift,
      };
    case 'redraw_done':
      return {
        title: `El sorteo de ${group} se repitió. Vuelve a sacar tu carta`,
        href,
        icon: Shuffle,
      };
    case 'draw_undone':
      return {
        title: `${member} dejó la app y el sorteo de ${group} se deshizo`,
        href,
        icon: TriangleAlert,
      };
    case 'group_deleted':
      return { title: `${group} fue eliminado`, href: null, icon: Trash2 };
    case 'event_reminder':
      return {
        title: `¡Faltan 2 días para ${group}! ¿Ya tienes el regalo?`,
        href,
        icon: CalendarClock,
      };
  }
}
