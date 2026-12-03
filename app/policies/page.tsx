import PublicSubpageShell from '@/components/client/PublicSubpageShell';
import PoliciesClient from './_components/PoliciesClient';
import { publicPageMetadata } from '@/lib/page-metadata';

export const dynamic = 'force-dynamic';
export const metadata = publicPageMetadata('policies');

export default function PoliciesPage() {
  return (
    <PublicSubpageShell heroKey="rules">
      <PoliciesClient />
    </PublicSubpageShell>
  );
}
