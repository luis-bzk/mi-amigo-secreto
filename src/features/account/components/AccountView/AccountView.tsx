import { LogOut } from 'lucide-react';
import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { signOut } from '@/features/auth/actions';
import { getCurrentProfile } from '@/features/auth/queries';
import { DeleteAccount } from '../DeleteAccount';
import { EmailPreference } from '../EmailPreference';
import { ProfileForm } from '../ProfileForm';
import styles from './styles.module.css';

// Reads the session: render it inside <Suspense>.
export async function AccountView() {
  const profile = await getCurrentProfile();

  return (
    <div className={styles.account}>
      <section className={styles.identity}>
        <Avatar name={profile.fullName} src={profile.avatarUrl} />
        <div className={styles.who}>
          <h1 className={styles.name}>{profile.fullName}</h1>
          <p className={styles.email}>{profile.email}</p>
          <p className={styles.note}>Tu cuenta está vinculada a Google.</p>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="profile-title">
        <h2 id="profile-title" className={styles.sectionTitle}>
          Perfil
        </h2>
        <ProfileForm fullName={profile.fullName} />
      </section>

      <section className={styles.section} aria-labelledby="prefs-title">
        <h2 id="prefs-title" className={styles.sectionTitle}>
          Preferencias
        </h2>
        <EmailPreference initial={profile.emailNotifications} />
      </section>

      <section className={styles.section}>
        <form action={signOut}>
          <Button
            type="submit"
            variant="secondary"
            fullWidth
            iconLeft={<LogOut aria-hidden="true" />}
          >
            Cerrar sesión
          </Button>
        </form>
        <p className={styles.legal}>
          <Link href="/privacidad">Privacidad</Link> · <Link href="/terminos">Términos</Link>
        </p>
      </section>

      <section className={styles.danger} aria-labelledby="danger-title">
        <h2 id="danger-title" className={styles.sectionTitle}>
          Zona peligrosa
        </h2>
        <p className={styles.dangerText}>
          Eliminar tu cuenta borra tus datos y te saca de todos tus grupos. No se puede deshacer.
        </p>
        <DeleteAccount />
      </section>
    </div>
  );
}
