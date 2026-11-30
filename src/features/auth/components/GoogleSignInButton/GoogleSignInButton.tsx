'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';
import { GoogleLogo } from '../GoogleLogo';
import styles from './styles.module.css';

type GoogleSignInButtonProps = {
  /** Already sanitized internal path to return to after login. */
  next: string;
};

export function GoogleSignInButton({ next }: GoogleSignInButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  const signIn = async () => {
    setPending(true);
    const supabase = createClient();
    const callback = new URL('/auth/callback', window.location.origin);
    if (next !== '/') callback.searchParams.set('next', next);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: callback.toString(),
        queryParams: { prompt: 'select_account' },
      },
    });
    // On success the browser navigates away; only an error brings us back here.
    if (error) {
      setPending(false);
      router.replace('/login?error=auth');
    }
  };

  return (
    <Button
      variant="secondary"
      fullWidth
      loading={pending}
      onClick={signIn}
      iconLeft={<GoogleLogo className={styles.logo} />}
    >
      Continuar con Google
    </Button>
  );
}
