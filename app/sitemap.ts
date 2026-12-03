import type { MetadataRoute } from 'next';
import { PUBLIC_PAGES } from '@/config/public-pages';
import { siteUrl } from '@/lib/page-metadata';

/** The public pages only (config/public-pages.ts); private links and the panels are never listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const site = siteUrl();
  return Object.values(PUBLIC_PAGES).map((page) => ({
    url: `${site}${page.path === '/' ? '' : page.path}`,
    changeFrequency: 'monthly',
    priority: page.path === '/' ? 1 : 0.7,
  }));
}
