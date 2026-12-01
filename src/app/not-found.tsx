import type { Metadata } from 'next';
import { CardBack } from '@/components/cards/CardBack';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { EmptyState } from '@/components/ui/EmptyState';
import styles from './not-found.module.css';

export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: true },
};

// Any URL that does not exist (also unknown guides, see proxy.ts).
export default function NotFound() {
  return (
    <main className={styles.page}>
      <EmptyState
        illustration={<CardBack />}
        title="Esta carta no está en la baraja"
        description="La página que buscas no existe o cambió de sitio."
        action={<ButtonLink href="/">Volver al inicio</ButtonLink>}
      />
    </main>
  );
}
