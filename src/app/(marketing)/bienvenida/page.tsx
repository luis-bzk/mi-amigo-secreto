import type { Metadata } from 'next';
import { FaqList } from '@/features/landing/components/FaqList';
import { FeatureGrid } from '@/features/landing/components/FeatureGrid';
import { FinalCta } from '@/features/landing/components/FinalCta';
import { HowItWorks } from '@/features/landing/components/HowItWorks';
import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { LandingHeader } from '@/features/landing/components/LandingHeader';
import { LandingHero } from '@/features/landing/components/LandingHero';
import { StructuredData } from '@/features/landing/components/StructuredData';
import { SEO } from '@/features/landing/content';
import styles from './page.module.css';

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
      <LandingHeader />
      <main className={styles.main}>
        <LandingHero />
        <HowItWorks />
        <FeatureGrid />
        <FaqList />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  );
}
