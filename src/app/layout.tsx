import type { Metadata, Viewport } from 'next';
import './globals.css';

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
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
