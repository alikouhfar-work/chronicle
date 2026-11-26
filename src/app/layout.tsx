import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';
import type { ReactNode } from 'react';
import { ServiceWorkerRegistration } from '@/shared/ui/ServiceWorkerRegistration';
import { publicEnv } from '@/shared/lib/publicEnv';

const plusJakartaSans = Plus_Jakarta_Sans({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-plus-jakarta-sans',
  weight: ['300', '400', '500', '600', '700'],
});

const spaceGrotesk = Space_Grotesk({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  weight: ['400', '500', '600', '700'],
});

const jetBrainsMono = JetBrains_Mono({
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: {
    template: 'Chronicle - %s',
    default: 'Chronicle',
  },
  applicationName: 'Chronicle',
  description:
    'Your ultimate personal movie and TV show tracker. Track watched episodes, movies, and log statistics.',
  // Without this, a relative `openGraph.images` path is a build error and a
  // missing `og:image` falls back to `localhost` in the emitted tag. Set once
  // here so every segment inherits a real origin.
  metadataBase: new URL(publicEnv.appUrl),
  openGraph: {
    type: 'website',
    siteName: 'Chronicle',
    title: 'Chronicle',
    description:
      'Your ultimate personal movie and TV show tracker. Track watched episodes, movies, and log statistics.',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chronicle',
    description:
      'Your ultimate personal movie and TV show tracker. Track watched episodes, movies, and log statistics.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#09090b',
};

const RootLayout = ({
  children,
}: Readonly<{
  children: ReactNode;
}>) => {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable} bg-canvas h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
};

export default RootLayout;
