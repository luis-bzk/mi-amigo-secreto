import { getCurrentProfile } from '@/features/auth/queries';
import { CreateGroupWizard } from '../CreateGroupWizard';

// Prefills "Tu nombre" with the Google name. Reads the session: render inside <Suspense>.
export async function NewGroupForm() {
  const profile = await getCurrentProfile();
  return <CreateGroupWizard defaultDisplayName={profile.fullName.split(' ')[0]} />;
}
