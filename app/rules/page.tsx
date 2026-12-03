import { ContentType } from '@prisma/client';
import PublicSubpageShell from '@/components/client/PublicSubpageShell';
import StructuredContentRenderer from '@/components/public-content/StructuredContentRenderer';
import { listPublishedContent } from '@/services/public-content/content.service';
import RulesFallback from './_components/RulesFallback';
import { publicPageMetadata } from '@/lib/page-metadata';

export const dynamic = 'force-dynamic';
export const metadata = publicPageMetadata('rules');

export default async function RulesPage() {
  const items = await listPublishedContent(ContentType.RULES);
  if (!items.length) return <RulesFallback />;

  return (
    <PublicSubpageShell heroKey="rules">
      {/* Published rules render their own title as the page's h1 (PolicyBlocksRenderer); the
          built-in House Rules (RulesFallback) carry a screen-reader title instead. */}
      <section className="mx-auto w-full max-w-5xl px-6 py-16 md:py-24">
        {items.map((item) => (
          <StructuredContentRenderer
            key={item.id}
            type={item.type}
            payload={item.version?.payload}
          />
        ))}
      </section>
    </PublicSubpageShell>
  );
}
