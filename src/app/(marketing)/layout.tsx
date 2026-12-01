import { LandingFooter } from '@/features/landing/components/LandingFooter';
import { LandingHeader } from '@/features/landing/components/LandingHeader';

// Public, static pages (landing and guides): same header and footer, no session.
export default function MarketingLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <LandingHeader />
      {children}
      <LandingFooter />
    </>
  );
}
