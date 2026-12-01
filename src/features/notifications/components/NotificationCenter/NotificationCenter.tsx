import { ClientOnly } from '@/components/ui/ClientOnly';
import { Spinner } from '@/components/ui/Spinner';
import { getFirstNotificationPage } from '../../queries';
import { NotificationList } from '../NotificationList';

// Reads the session: render it inside <Suspense>.
export async function NotificationCenter() {
  const page = await getFirstNotificationPage();
  return (
    <ClientOnly fallback={<Spinner />}>
      <NotificationList initial={page} />
    </ClientOnly>
  );
}
