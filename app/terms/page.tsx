import PublicSubpageShell from '@/components/client/PublicSubpageShell';
import TermsClient from './_components/TermsClient';
import { publicPageMetadata } from '@/lib/page-metadata';

export const dynamic = 'force-dynamic';
export const metadata = publicPageMetadata('terms');

export default function TermsPage() {
  return (
    <PublicSubpageShell heroKey="terms">
      <TermsClient />
    </PublicSubpageShell>
  );
}
