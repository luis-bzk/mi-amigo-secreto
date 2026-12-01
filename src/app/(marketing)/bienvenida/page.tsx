import type { Metadata } from 'next';
import { FaqList } from '@/features/landing/components/FaqList';
import { FeatureGrid } from '@/features/landing/components/FeatureGrid';
import { GuideList } from '@/features/guides/components/GuideList';
import { FinalCta } from '@/features/landing/components/FinalCta';
import { HowItWorks } from '@/features/landing/components/HowItWorks';
import { LandingHero } from '@/features/landing/components/LandingHero';
import { StructuredData } from '@/features/landing/components/StructuredData';
import { SEO } from '@/features/landing/content';
import styles from '../marketing.module.css';

// Public home page. Visitors WITHOUT a session (and search engines) get it at "/":
// proxy.ts rewrites "/" here, so the canonical URL is "/". Signed-in users get their groups.
// Fully static: no session, no request data.
export const metadata: Metadata = {
  title: { absolute: SEO.title },
  description: SEO.description,
  keywords: [...SEO.keywords],
  alternates: { canonical: '/' },
  // Open Graph and Twitter come from the root layout (same title/description) together
  // with opengraph-image.png; redefining them here would replace them entirely.
};

export default function LandingPage() {
  return (
    <>
      <StructuredData />
      <main className={styles.main}>
        <LandingHero />
        <HowItWorks />
        <FeatureGrid />
        <GuideList title="Guías para tu amigo secreto" />
        <FaqList />
        <FinalCta />
      </main>
    </>
  );
}
