import { notFound } from 'next/navigation';
import { LoginHero } from '@/features/auth/components/LoginHero';
import styles from './styles.module.css';

// Source of src/app/opengraph-image.png (1200×630). Development only: open /dev/og and
// screenshot the frame (see docs/brand/README.md) whenever the brand changes.
export default function OgSourcePage() {
  if (process.env.NODE_ENV === 'production') notFound();

  return (
    <div className={styles.frame} data-testid="og-frame">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Gratis · Sin instalar nada</p>
        <p className={styles.title}>Tu amigo secreto, sorteado en un minuto</p>
        <p className={styles.lead}>
          Crea el grupo, invita por WhatsApp y descubre a quién regalar.
        </p>
        <p className={styles.brand}>Amigo Secreto</p>
      </div>
      <div className={styles.visual}>
        <LoginHero />
      </div>
    </div>
  );
}
