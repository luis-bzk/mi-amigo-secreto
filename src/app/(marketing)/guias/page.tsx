import type { Metadata } from 'next';
import { GuideList } from '@/features/guides/components/GuideList';
import { FinalCta } from '@/features/landing/components/FinalCta';
import styles from '../marketing.module.css';

export const metadata: Metadata = {
  title: 'Guías de amigo secreto: reglas, regalos y sorteo online',
  description:
    'Guías prácticas para tu amigo secreto: cómo organizarlo, ideas de regalos por presupuesto, cómo hacerlo a distancia y el sorteo del amigo invisible online.',
  alternates: { canonical: '/guias' },
};

export default function GuidesPage() {
  return (
    <main className={styles.main}>
      <GuideList as="h1" title="Guías para tu amigo secreto" />
      <FinalCta />
    </main>
  );
}
