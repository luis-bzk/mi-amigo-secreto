import { ArrowDown, Gift } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { LoginHero } from '@/features/auth/components/LoginHero';
import styles from './styles.module.css';

// The only <h1> of the page: the main search phrase, written for people first.
export function LandingHero() {
  return (
    <section className={styles.hero} aria-labelledby="landing-title">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Gratis · Sin instalar nada · En español</p>
        <h1 id="landing-title" className={styles.title}>
          Tu amigo secreto, sorteado en un minuto
        </h1>
        <p className={styles.lead}>
          Crea el grupo, invita por WhatsApp y deja que las cartas decidan. Cada uno descubre a
          quién regalar, con pistas para acertar, y nadie puede hacer trampa.
        </p>
        <div className={styles.actions}>
          <ButtonLink href="/login" iconLeft={<Gift aria-hidden="true" />}>
            Crear mi grupo gratis
          </ButtonLink>
          <ButtonLink
            href="#como-funciona"
            variant="ghost"
            iconLeft={<ArrowDown aria-hidden="true" />}
          >
            Cómo funciona
          </ButtonLink>
        </div>
      </div>
      <div className={styles.visual}>
        <LoginHero />
      </div>
    </section>
  );
}
