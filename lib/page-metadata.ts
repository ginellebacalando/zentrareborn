import type { Metadata } from 'next';
import { BRAND } from '@/config/brand';
import {
  DEFAULT_SHARE_IMAGE,
  PUBLIC_PAGES,
  type PublicPage,
  type PublicPageKey,
} from '@/config/public-pages';
import { applicationUrl } from '@/lib/automation/config';

/** The site's public address for absolute links in previews and the sitemap. */
export function siteUrl() {
  return applicationUrl() ?? 'http://localhost:3000';
}

/**
 * A public page's own title, description, canonical address and Open Graph / X preview (with the
 * page's photo, or the venue's pool at sunset). Next.js replaces a parent's `openGraph` instead of
 * merging it, so every page carries the whole preview.
 */
export function publicPageMetadata(key: PublicPageKey): Metadata {
  const page: PublicPage = PUBLIC_PAGES[key];
  const title = page.title ? `${page.title} | ${BRAND.legalName}` : BRAND.siteTitle;
  const image = page.image ?? DEFAULT_SHARE_IMAGE;
  return {
    title: { absolute: title },
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: {
      type: 'website',
      siteName: BRAND.legalName,
      locale: 'en_PH',
      url: page.path,
      title,
      description: page.description,
      images: [{ url: image.url, alt: image.alt }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: page.description,
      images: [image.url],
    },
  };
}
