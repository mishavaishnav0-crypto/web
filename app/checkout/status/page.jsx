import PaymentStatus from '@/components/PaymentStatus';

export const metadata = { title: 'Payment', robots: { index: false } };

export default async function PaymentStatusPage({ searchParams }) {
  const { order } = await searchParams;
  return <PaymentStatus orderId={typeof order === 'string' ? order : ''} />;
}
