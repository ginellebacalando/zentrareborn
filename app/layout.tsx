import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { existsSync } from 'node:fs';
import path from 'node:path';
import './globals.css';
import '@/styles/primitives.css';

import GlobalBackground from '@/components/layout/GlobalBackground';
import GlobalHeader from '@/components/layout/GlobalHeader';
import Footer from '@/components/layout/Footer';
import { BRAND } from '@/config/brand';
import { siteUrl } from '@/lib/page-metadata';
import { ThemeProvider } from './_providers/ThemeProvider';
import ThemeScript from './_providers/ThemeScript';
import PanelChrome from '@/components/layout/PanelChrome';
import SkipLink from '@/components/layout/SkipLink';
import RouteTransition from '@/components/layout/RouteTransition';
import ScrollReveal from '@/components/layout/ScrollReveal';
import { archivo, archivoExtended, cinzelDecorative } from './_fonts';
import Chatbot from '@/components/chatbot/Chatbot';

/**
 * The plan's licensed fonts exist only on a team machine after `npm run fonts:licensed` (the
 * folder is ignored by Git), so deployments always use the bundled open-license fallbacks.
 */
const hasLicensedFonts = existsSync(
  path.join(process.cwd(), 'public', 'fonts', 'licensed', 'fonts.css'),
);

export const metadata: Metadata = {
  // Resolves the pages' relative preview images and canonical links (lib/page-metadata.ts).
  metadataBase: new URL(siteUrl()),
  title: BRAND.siteTitle,
  description: BRAND.tagline,
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#07140F' },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The page's nonce from proxy.ts, for the inline theme script and the motion library's styles.
  // Reading it renders every page per request, which a nonce-based policy needs.
  const nonce = (await headers()).get('x-nonce') ?? undefined;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${archivo.variable} ${archivoExtended.variable} ${cinzelDecorative.variable} antialiased`}
      // The theme script below may add the dark class before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <ThemeScript nonce={nonce} />
        {hasLicensedFonts ? (
          // Local preview of trial / personal-use fonts; deliberately outside the bundle and Git.
          // eslint-disable-next-line @next/next/no-css-tags
          <link rel="stylesheet" href="/fonts/licensed/fonts.css" />
        ) : null}
      </head>
      <body className="flex min-h-dvh w-full min-w-0 flex-col overflow-x-clip">
        <ThemeProvider nonce={nonce}>
          <SkipLink />
          <PanelChrome>
            <GlobalBackground />
            <GlobalHeader />
            <RouteTransition />
            <ScrollReveal />
          </PanelChrome>
          {children}
          <PanelChrome>
            <Footer />
            <Chatbot />
          </PanelChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
