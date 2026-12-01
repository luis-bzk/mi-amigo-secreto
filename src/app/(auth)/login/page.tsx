import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginHero } from '@/features/auth/components/LoginHero';
import { LoginPanel } from '@/features/auth/components/LoginPanel';
import styles from './styles.module.css';

export const metadata: Metadata = {
  title: 'Iniciar sesión',
  // The public home page (/) is the one to rank; the login adds nothing for search.
  robots: { index: false, follow: true },
};

export default function LoginPage({ searchParams }: PageProps<'/login'>) {
  return (
    <main className={styles.page}>
      <LoginHero />
      <div className={styles.copy}>
        <h1 className={styles.title}>Amigo Secreto</h1>
        <p className={styles.subtitle}>
          Crea tu grupo, reparte las cartas y descubre a quién te toca regalar.
        </p>
      </div>
      <Suspense fallback={<div className={styles.panelFallback} />}>
        <LoginPanel searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
