import { LogIn, Plus } from 'lucide-react';
import { ButtonLink } from '@/components/ui/ButtonLink';
import styles from './styles.module.css';

// Fixed bottom actions on Home: always reachable with the thumb.
export function HomeActions() {
  return (
    <div className={styles.bar}>
      <div className={styles.inner}>
        <ButtonLink href="/groups/new" fullWidth iconLeft={<Plus aria-hidden="true" />}>
          Crear grupo
        </ButtonLink>
        <ButtonLink
          href="/join"
          variant="secondary"
          fullWidth
          iconLeft={<LogIn aria-hidden="true" />}
        >
          Unirme con código
        </ButtonLink>
      </div>
    </div>
  );
}
