import { getCurrentProfile } from '@/features/auth/queries';
import { JoinByCode } from '../JoinByCode';

// Prefills "Tu nombre". Reads the session: render inside <Suspense>.
export async function JoinByCodeLoader() {
  const profile = await getCurrentProfile();
  return <JoinByCode defaultDisplayName={profile.fullName.split(' ')[0]} />;
}
