import { LogOut } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { signOut } from '../../actions';
import { getCurrentProfile } from '../../queries';
import styles from './styles.module.css';

// Minimal account block (phase 05). Phase 12 adds preferences and account deletion.
// Reads the session: render it inside <Suspense>.
export async function AccountSummary() {
  const profile = await getCurrentProfile();
  return (
    <section className={styles.summary}>
      <div className={styles.identity}>
        <Avatar name={profile.fullName} src={profile.avatarUrl} />
        <div className={styles.text}>
          <h1 className={styles.name}>{profile.fullName}</h1>
          <p className={styles.email}>{profile.email}</p>
        </div>
      </div>
      <p className={styles.note}>Tu cuenta está vinculada a Google.</p>
      <form action={signOut}>
        <Button type="submit" variant="ghost" fullWidth iconLeft={<LogOut aria-hidden="true" />}>
          Cerrar sesión
        </Button>
      </form>
    </section>
  );
}
