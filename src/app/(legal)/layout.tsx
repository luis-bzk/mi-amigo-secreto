import { AppHeader } from '@/components/layout/AppHeader';
import { PageContainer } from '@/components/layout/PageContainer';
import styles from './legal.module.css';

// Public pages (no session needed: see PUBLIC_PREFIXES in lib/supabase/proxy.ts). Static.
export default function LegalLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <AppHeader />
      <PageContainer>
        <article className={styles.prose}>{children}</article>
      </PageContainer>
    </>
  );
}
