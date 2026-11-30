import { Suspense } from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { getCurrentProfile } from '@/features/auth/queries';
import styles from './page.module.css';

// Placeholder Home: the real one (groups list, banners) is built in phase 06.
export default function HomePage() {
  return (
    <PageContainer>
      <Suspense fallback={<p className={styles.muted}>Cargando…</p>}>
        <Greeting />
      </Suspense>
    </PageContainer>
  );
}

async function Greeting() {
  const profile = await getCurrentProfile();
  return (
    <section className={styles.greeting}>
      <span className={styles.muted}>Hola,</span>
      <h1 className={styles.name}>{profile.fullName}</h1>
    </section>
  );
}
