import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { GUIDES } from '@/features/guides/content';
import { publicEnv } from '@/lib/env';
import type { Database } from '@/types/database';

// Routes reachable without a session.
const PUBLIC_PREFIXES = [
  '/login',
  '/auth/',
  '/privacidad',
  '/terminos',
  '/bienvenida',
  '/guias',
  '/api/cron/',
  '/dev/',
  // Metadata routes (served without a file extension, so the matcher lets them through).
  '/manifest.webmanifest',
  '/opengraph-image',
  '/twitter-image',
];

// Public home page shown at "/" to visitors without a session (and to search engines).
const LANDING_PATH = '/bienvenida';

// Guides are static pages. An unknown slug must answer a real 404 (with Cache Components the
// page would already be streaming with status 200): rewrite it to a path no route matches.
const GUIDE_SLUGS = new Set(GUIDES.map((guide) => guide.slug));
const NOT_FOUND_PATH = '/__no-encontrado';

function isUnknownGuide(pathname: string) {
  const match = /^\/guias\/([^/]+)\/?$/.exec(pathname);
  return match !== null && !GUIDE_SLUGS.has(match[1]);
}

function isPublicPath(pathname: string) {
  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix.replace(/\/$/, '') || pathname.startsWith(prefix),
  );
}

// Refreshes the Supabase session cookies on every request and applies optimistic
// auth redirects. Real authorization still happens in the data layer and in the RPCs.
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // Do not run code between createServerClient and getClaims(): it refreshes the session.
  // getClaims() verifies the JWT signature (asymmetric keys) without a network round trip.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone();
    const [targetPath, targetQuery = ''] = path.split('?');
    url.pathname = targetPath;
    url.search = targetQuery ? `?${targetQuery}` : '';
    const redirect = NextResponse.redirect(url);
    // Keep refreshed session cookies and their no-cache headers on the redirect.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() !== 'location') redirect.headers.set(key, value);
    });
    return redirect;
  };

  if (isUnknownGuide(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = NOT_FOUND_PATH;
    return NextResponse.rewrite(url, { request });
  }

  // "/" is the landing page for anonymous visitors and the app for signed-in users.
  // A rewrite (not a redirect) keeps the URL at "/", which is what Google indexes.
  if (!isSignedIn && pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = LANDING_PATH;
    const rewrite = NextResponse.rewrite(url, { request });
    response.cookies.getAll().forEach((cookie) => rewrite.cookies.set(cookie));
    return rewrite;
  }

  if (!isSignedIn && !isPublicPath(pathname)) {
    return redirectTo(`/login?next=${encodeURIComponent(`${pathname}${search}`)}`);
  }

  if (isSignedIn && pathname === '/login') {
    return redirectTo('/');
  }

  return response;
}
