import type { MetadataRoute } from 'next';
import { GUIDES } from '@/features/guides/content';
import { publicEnv } from '@/lib/env';

// Bump when the public pages change meaningfully (Google uses it as a hint).
const LAST_UPDATED = new Date('2026-12-01');

export default function sitemap(): MetadataRoute.Sitemap {
  const base = publicEnv.NEXT_PUBLIC_SITE_URL;
  return [
    { url: base, lastModified: LAST_UPDATED, changeFrequency: 'monthly', priority: 1 },
    { url: `${base}/guias`, lastModified: LAST_UPDATED, changeFrequency: 'monthly', priority: 0.8 },
    ...GUIDES.map((guide) => ({
      url: `${base}/guias/${guide.slug}`,
      lastModified: new Date(guide.updated),
      changeFrequency: 'yearly' as const,
      priority: 0.7,
    })),
    {
      url: `${base}/privacidad`,
      lastModified: LAST_UPDATED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${base}/terminos`,
      lastModified: LAST_UPDATED,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}
