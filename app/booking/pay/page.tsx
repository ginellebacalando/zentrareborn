import type { Metadata } from 'next';
import FindPaymentPage from './_components/FindPaymentPage';
import { publicPageMetadata } from '@/lib/page-metadata';

export const metadata: Metadata = publicPageMetadata('findPayment');

/**
 * "Find my payment page": a client who lost the email gets the link to their private payment page
 * again (docs/booking-automation.md). The page itself is /booking/pay/<signed token>.
 */
export default function FindPaymentPageRoute() {
  return (
    <main id="main-content" tabIndex={-1} className="public-page">
      <FindPaymentPage />
    </main>
  );
}
