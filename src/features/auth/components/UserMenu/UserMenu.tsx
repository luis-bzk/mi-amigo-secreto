import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { getCurrentProfile } from '../../queries';
import styles from './styles.module.css';

// Reads the session: render it inside <Suspense>.
export async function UserMenu() {
  const profile = await getCurrentProfile();
  return (
    <Link href="/account" className={styles.link} aria-label="Mi cuenta">
      <Avatar name={profile.fullName} src={profile.avatarUrl} />
    </Link>
  );
}
