import { TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { Banner } from '@/components/ui/Banner';
import { isInvitePath, safeNext } from '../../safe-next';
import { GoogleSignInButton } from '../GoogleSignInButton';
import styles from './styles.module.css';

type LoginPanelProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

// Reads the URL (runtime data), so it renders inside the page's <Suspense>.
export async function LoginPanel({ searchParams }: LoginPanelProps) {
  const params = await searchParams;
  const next = safeNext(first(params.next));
  const hasError = first(params.error) === 'auth';
  const fromInvite = isInvitePath(next);

  return (
    <div className={styles.panel}>
      {hasError && (
        <Banner tone="warning" icon={<TriangleAlert />}>
          No pudimos iniciar sesión. Inténtalo de nuevo.
        </Banner>
      )}
      {fromInvite && <p className={styles.context}>Inicia sesión para unirte al grupo.</p>}
      <GoogleSignInButton next={next} />
      <p className={styles.legal}>
        Solo usamos tu nombre y tu correo. <Link href="/privacidad">Privacidad</Link>
      </p>
    </div>
  );
}
