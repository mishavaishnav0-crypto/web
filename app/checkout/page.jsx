import CheckoutView from '@/components/CheckoutView';
import { dbReady } from '@/lib/db';
import { phonepeReady } from '@/lib/phonepe';

export const metadata = { title: 'Checkout', robots: { index: false } };
// Reads the payment keys on each request, so adding them takes effect without stale pages.
export const dynamic = 'force-dynamic';

export default function CheckoutPage() {
  return <CheckoutView onlinePay={phonepeReady() && dbReady()} />;
}
