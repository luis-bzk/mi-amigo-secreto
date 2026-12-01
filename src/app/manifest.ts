import type { MetadataRoute } from 'next';
import { SEO, SITE_NAME } from '@/features/landing/content';

// "Add to home screen": opens like an app, with the felt green of the table.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: SEO.description,
    lang: 'es',
    start_url: '/',
    display: 'standalone',
    background_color: '#12291f',
    theme_color: '#12291f',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
