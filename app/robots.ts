import type { MetadataRoute } from 'next';
import { CRAWLER_PRIVATE_PATHS } from '@/config/public-pages';
import { siteUrl } from '@/lib/page-metadata';

/**
 * Crawlers may read the public site; the panels, the API and the private pages opened from
 * emailed links stay out of search (CRAWLER_PRIVATE_PATHS).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [...CRAWLER_PRIVATE_PATHS],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
