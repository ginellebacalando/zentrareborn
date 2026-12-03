import { ContentType } from '@prisma/client';
import PublishedPolicyPage from '@/components/public-content/PublishedPolicyPage';
import { publicPageMetadata } from '@/lib/page-metadata';

export const dynamic = 'force-dynamic';
export const metadata = publicPageMetadata('privacy');

export default function PrivacyPage() {
  return (
    <PublishedPolicyPage
      type={ContentType.PRIVACY}
      title="Privacy Policy"
      subtitle="How we protect your data."
    />
  );
}
