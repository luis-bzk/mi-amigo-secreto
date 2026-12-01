import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Inter } from 'next/font/google';
import { ToastProvider } from '@/components/ui/Toast';
import { SEO, SITE_NAME } from '@/features/landing/content';
import { publicEnv } from '@/lib/env';
import './globals.css';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display-loaded',
});

const body = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body-loaded',
});

// Defaults for every page. Pages set only their short title ("Mi carta"); the template adds
// the brand. The share image (opengraph-image.png) is picked up automatically by Next.js.
export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: { default: SEO.title, template: `%s · ${SITE_NAME}` },
  description: SEO.description,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    siteName: SITE_NAME,
    title: SEO.title,
    description: SEO.description,
  },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#12291F',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
