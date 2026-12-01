import { publicEnv } from '@/lib/env';
import { FAQ, SEO, SITE_NAME } from '../../content';

// Structured data (JSON-LD) so Google understands the page: a free web app + its FAQ.
// The content is our own constant copy (no user input); `<` is still escaped as Next.js
// recommends, so the script tag can never be closed early.
export function StructuredData() {
  const url = publicEnv.NEXT_PUBLIC_SITE_URL;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${url}/#website`,
        url,
        name: SITE_NAME,
        inLanguage: 'es',
      },
      {
        '@type': 'WebApplication',
        name: SITE_NAME,
        url,
        description: SEO.description,
        applicationCategory: 'LifestyleApplication',
        operatingSystem: 'Web',
        inLanguage: 'es',
        image: `${url}/opengraph-image.png`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQ.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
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
