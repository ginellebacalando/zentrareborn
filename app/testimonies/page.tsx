import type { Metadata } from 'next';
import { connection } from 'next/server';
import ClientFeatureUnavailable from '@/components/client/ClientFeatureUnavailable';
import { getClientFeatureAvailability } from '@/lib/system-settings';
import TestimoniesClient from './_components/TestimoniesClient';
import { publicPageMetadata } from '@/lib/page-metadata';

export const metadata: Metadata = publicPageMetadata('testimonies');

export default async function TestimoniesPage() {
  await connection();
  const testimonyAvailability = await getClientFeatureAvailability('publicTestimonies');
  const submissionAvailability = await getClientFeatureAvailability('testimonySubmissions');

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="public-page responsive-page relative flex min-h-screen flex-col bg-transparent pt-20"
    >
      {testimonyAvailability.enabled ? (
        <TestimoniesClient
          allowSubmissions={submissionAvailability.enabled}
          disabledMessage={submissionAvailability.message}
        />
      ) : (
        <ClientFeatureUnavailable
          title="Testimonies Are Paused"
          message={testimonyAvailability.message}
        />
      )}
    </main>
  );
}
