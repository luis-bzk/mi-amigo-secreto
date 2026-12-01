import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AppHeader } from '@/components/layout/AppHeader';
import { UserMenu } from '@/features/auth/components/UserMenu';
import { NotificationBell } from '@/features/notifications/components/NotificationBell';
import styles from './layout.module.css';

// Protected area. proxy.ts redirects anonymous users to /login; every page also reads the
// user through getCurrentUser() (Data Access Layer), which redirects if the session is gone.
// The session is read only inside <Suspense> boundaries so the shell prerenders (Cache Components).

// Private area: never in search results (robots.ts also blocks crawling).
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <AppHeader
        actions={
          <>
            <Suspense fallback={<span className={styles.bellFallback} />}>
              <NotificationBell />
            </Suspense>
            <Suspense fallback={<span className={styles.avatarFallback} />}>
              <UserMenu />
            </Suspense>
          </>
        }
      />
      {children}
    </>
  );
}
