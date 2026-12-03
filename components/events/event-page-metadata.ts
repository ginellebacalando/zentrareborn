import type { Metadata } from 'next';
import type { EventPackageMediaKey } from '@/config/event-package-pages';
import { publicPageMetadata } from '@/lib/page-metadata';

/** An event page's title, description and link preview with its first header photo. */
export function eventPageMetadata(eventType: EventPackageMediaKey): Metadata {
  return publicPageMetadata(eventType);
}
