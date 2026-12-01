import type { MetadataRoute } from 'next';
import { publicEnv } from '@/lib/env';

// Only the public pages (landing, guides, legal) are crawlable. Everything else needs a session (and invite links
// carry secret tokens), so it is blocked here AND marked noindex in its layout.
export default function robots(): MetadataRoute.Robots {
  const base = publicEnv.NEXT_PUBLIC_SITE_URL;
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/guias', '/privacidad', '/terminos'],
        disallow: [
          '/groups/',
          '/invite/',
          '/join',
          '/account',
          '/notifications',
          '/login',
          '/auth/',
          '/api/',
          '/dev/',
          '/bienvenida',
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
