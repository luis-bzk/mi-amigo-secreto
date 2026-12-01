import { SITE_NAME } from '@/features/landing/content';
import { publicEnv } from '@/lib/env';
import type { Guide } from '../../content';

// Article + breadcrumb (Inicio › Guías › title) for Google. Static copy only; `<` escaped.
export function GuideStructuredData({ guide }: { guide: Guide }) {
  const base = publicEnv.NEXT_PUBLIC_SITE_URL;
  const url = `${base}/guias/${guide.slug}`;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide.title,
        description: guide.description,
        inLanguage: 'es',
        dateModified: guide.updated,
        datePublished: guide.updated,
        mainEntityOfPage: url,
        image: `${base}/opengraph-image.png`,
        author: { '@type': 'Organization', name: SITE_NAME, url: base },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: base },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: base },
          { '@type': 'ListItem', position: 2, name: 'Guías', item: `${base}/guias` },
          { '@type': 'ListItem', position: 3, name: guide.title, item: url },
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}
