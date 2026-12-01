import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GuideArticle } from '@/features/guides/components/GuideArticle';
import { GuideList } from '@/features/guides/components/GuideList';
import { GuideStructuredData } from '@/features/guides/components/GuideStructuredData';
import { findGuide, GUIDES } from '@/features/guides/content';
import { FinalCta } from '@/features/landing/components/FinalCta';
import styles from '../../marketing.module.css';

// Every guide is prerendered at build time (static HTML, ideal for SEO). An unknown slug
// must be a real 404, not a "soft 404" with status 200 (Google penalizes those): notFound()
// in generateMetadata runs before the page starts streaming, so the status can still be 404.
export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: PageProps<'/guias/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();
  return {
    title: guide.metaTitle,
    description: guide.description,
    alternates: { canonical: `/guias/${guide.slug}` },
    openGraph: {
      type: 'article',
      url: `/guias/${guide.slug}`,
      title: guide.metaTitle,
      description: guide.description,
      locale: 'es_ES',
      siteName: 'Amigo Secreto',
      // Redefining openGraph drops the inherited share image: add it back.
      images: [{ url: '/opengraph-image.png', width: 1200, height: 630 }],
    },
  };
}

export default async function GuidePage({ params }: PageProps<'/guias/[slug]'>) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();

  return (
    <main className={styles.main}>
      <GuideStructuredData guide={guide} />
      <GuideArticle guide={guide} />
      <FinalCta />
      <GuideList title="Más guías" excludeSlug={guide.slug} />
    </main>
  );
}
