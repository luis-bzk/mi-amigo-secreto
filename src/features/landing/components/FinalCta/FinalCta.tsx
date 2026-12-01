import { Gift } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import styles from './styles.module.css';

export function FinalCta() {
  return (
    <section className={styles.cta} data-surface="paper" aria-labelledby="cta-title">
      <h2 id="cta-title" className={styles.title}>
        ¿Listos para repartir las cartas?
      </h2>
      <p className={styles.text}>Crea tu grupo ahora y comparte el enlace. Es gratis.</p>
      <ButtonLink href="/login" iconLeft={<Gift aria-hidden="true" />}>
        Empezar mi amigo secreto
      </ButtonLink>
    </section>
  );
}
