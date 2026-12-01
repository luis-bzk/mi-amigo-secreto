import type { NotificationType } from './messages';

// A notification as stored (serializable). Texts and icons come from describeNotification().
export type AppNotification = {
  id: string;
  type: NotificationType;
  payload: unknown;
  groupId: string | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationPage = {
  items: AppNotification[];
  hasMore: boolean;
};

export const NOTIFICATIONS_PAGE_SIZE = 20;
