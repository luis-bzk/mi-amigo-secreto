import { NextResponse, type NextRequest } from 'next/server';
import { safeNext } from '@/features/auth/safe-next';
import { createClient } from '@/lib/supabase/server';

// Google -> Supabase -> here with ?code=...&next=...
// Exchanges the PKCE code for a session cookie and sends the user to a SAFE internal path.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const next = safeNext(searchParams.get('next'));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Cancelled at Google, expired code, etc. Keep `next` so a retry lands in the same place.
  const retry = new URL('/login', origin);
  retry.searchParams.set('error', 'auth');
  if (next !== '/') retry.searchParams.set('next', next);
  return NextResponse.redirect(retry);
}
