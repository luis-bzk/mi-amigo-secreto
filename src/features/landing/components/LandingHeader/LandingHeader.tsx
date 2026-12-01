import Link from 'next/link';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { SITE_NAME } from '../../content';
import styles from './styles.module.css';

export function LandingHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}>
          {SITE_NAME}
        </Link>
        <ButtonLink href="/login" size="s" variant="secondary">
          Entrar
        </ButtonLink>
      </div>
    </header>
  );
}
