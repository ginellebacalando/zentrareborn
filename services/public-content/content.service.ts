import 'server-only';

import { ContentType, Prisma, PublicationStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ContentValidationError } from './content-schema';
export class CommandCenterError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'CommandCenterError';
    this.status = status;
  }
}
/**
 * The public view of a published version: what the pages show and nothing from the review
 * workflow (internal notes, change summaries, schedules or who drafted, approved or published it).
 */
const PUBLIC_VERSION_FIELDS = {
  id: true,
  versionNumber: true,
  payload: true,
  publishedAt: true,
} as const satisfies Prisma.ContentVersionSelect;

function versionDto(version: {
  id: string;
  versionNumber: number;
  payload: Prisma.JsonValue;
  publishedAt: Date | null;
}) {
  return {
    id: version.id,
    versionNumber: version.versionNumber,
    payload: version.payload,
    publishedAt: version.publishedAt?.toISOString() ?? null,
  };
}
export async function listPublishedContent(type: ContentType) {
  const now = new Date();
  const items = await prisma.contentItem.findMany({
    where: {
      type,
      versions: {
        some: {
          status: PublicationStatus.PUBLISHED,
          publishedAt: { lte: now },
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
      },
    },
    include: {
      collection: { select: { id: true, name: true, slug: true } },
      versions: {
        where: {
          status: PublicationStatus.PUBLISHED,
          publishedAt: { lte: now },
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: { versionNumber: 'desc' },
        take: 1,
        select: PUBLIC_VERSION_FIELDS,
      },
    },
    orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
  });
  return items.map((item) => ({
    id: item.id,
    type: item.type,
    slug: item.slug,
    title: item.title,
    collection: item.collection,
    eventCategoryId: item.eventCategoryId,
    displayOrder: item.displayOrder,
    version: item.versions[0] ? versionDto(item.versions[0]) : null,
  }));
}
export function handlePublicContentError(error: unknown) {
  if (error instanceof CommandCenterError || error instanceof ContentValidationError) {
    const status = error instanceof CommandCenterError ? error.status : 422;
    return Response.json({ success: false, error: error.message }, { status });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return Response.json(
      { success: false, error: 'A conflicting record already exists.' },
      { status: 409 },
    );
  }
  console.error('Public content request failed:', error);
  return Response.json(
    { success: false, error: 'Public content request failed.' },
    { status: 500 },
  );
}
