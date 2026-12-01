import { getCurrentUser } from '@/features/auth/queries';
import { getUnreadCount } from '../../queries';
import { BellButton } from '../BellButton';

// Server side of the bell: initial unread count. When the server count changes (e.g. after
// opening /notifications and refreshing) the key remounts the client counter with it.
// Reads the session: render it inside <Suspense>.
export async function NotificationBell() {
  const [user, count] = await Promise.all([getCurrentUser(), getUnreadCount()]);
  return <BellButton key={count} userId={user.id} initialCount={count} />;
}
