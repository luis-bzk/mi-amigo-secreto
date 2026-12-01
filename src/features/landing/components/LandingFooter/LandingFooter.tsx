import Link from 'next/link';
import { SITE_NAME } from '../../content';
import styles from './styles.module.css';

export function LandingFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <p className={styles.brand}>{SITE_NAME}</p>
        <nav aria-label="Enlaces" className={styles.links}>
          <Link href="/guias">Guías</Link>
          <Link href="/privacidad">Privacidad</Link>
          <Link href="/terminos">Términos</Link>
          <Link href="/login">Entrar</Link>
        </nav>
      </div>
    </footer>
  );
}
