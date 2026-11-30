import { redirect } from 'next/navigation';
import { getCurrentProfile } from '@/features/auth/queries';
import { getInvitePreviewByToken } from '../../queries';
import { InviteJoin } from '../InviteJoin';
import { InviteStatusScreen } from '../InviteStatusScreen';

type InviteLandingProps = {
  params: Promise<{ token: string }>;
};

// Reads the session: render inside <Suspense>.
export async function InviteLanding({ params }: InviteLandingProps) {
  const { token } = await params;
  const [preview, profile] = await Promise.all([
    getInvitePreviewByToken(token),
    getCurrentProfile(),
  ]);

  if (preview.reason === 'already_member') redirect(`/groups/${preview.group.id}`);
  if (preview.reason !== 'ok') return <InviteStatusScreen preview={preview} />;

  return (
    <InviteJoin
      group={preview.group}
      target={{ token }}
      defaultDisplayName={profile.fullName.split(' ')[0]}
    />
  );
}
