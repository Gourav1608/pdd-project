import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'OMNI-SYNC | Multi-Account Trade Mirroring Platform',
  description: 'Cloud-native multi-account trade mirroring platform for brokers and traders',
  keywords: ['trading', 'mirroring', 'copy trading', 'risk management', 'forex', 'crypto'],
  authors: [{ name: 'OMNI-SYNC Team' }],
  creator: 'OMNI-SYNC',
  publisher: 'OMNI-SYNC',
  robots: 'noindex, nofollow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'OMNI-SYNC',
    title: 'OMNI-SYNC | Multi-Account Trade Mirroring Platform',
    description: 'Cloud-native multi-account trade mirroring platform for brokers and traders',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OMNI-SYNC',
    description: 'Multi-Account Trade Mirroring Platform',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      {/* Extensions such as Grammarly add body attributes before hydration. */}
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
