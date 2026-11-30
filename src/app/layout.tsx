import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Inter } from 'next/font/google';
import { ToastProvider } from '@/components/ui/Toast';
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

export const metadata: Metadata = {
  title: 'Amigo Secreto',
  description:
    'Organiza tu amigo secreto: crea un grupo, reparte las cartas y descubre a quién regalar.',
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
