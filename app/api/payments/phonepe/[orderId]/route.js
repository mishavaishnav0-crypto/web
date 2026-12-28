import { dbReady, findPayment, recordPayment } from '@/lib/db';
import { paymentStatus, phonepeReady } from '@/lib/phonepe';

export async function GET(_req, { params }) {
  const { orderId } = await params;
  const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  if (!/^KP-[0-9A-F]{12}$/.test(orderId)) return reply({ error: 'Unknown order' }, 404);
  if (!phonepeReady() || !dbReady()) return reply({ error: 'Not configured' }, 503);
  try {
    const order = await findPayment(orderId);
    if (!order) return reply({ error: 'Unknown order' }, 404);
    if (order.payment_status === 'paid') return reply({ state: 'COMPLETED', rupees: order.total, mode: order.payment_mode });

    const result = await paymentStatus(orderId);
    if (result.state === 'COMPLETED' && result.rupees !== order.total) throw new Error(`${orderId} paid ${result.rupees}, expected ${order.total}`);
    // If saving fails the customer's page keeps checking, which tries again.
    if (result.state !== 'PENDING') await recordPayment(orderId, result.state === 'COMPLETED', result.mode);
    return reply(result);
  } catch (e) {
    if (e.code === 'INVALID_MERCHANT_ORDER_ID') return reply({ error: 'Unknown order' }, 404);
    console.error('[payments] status:', e.message);
    return reply({ error: 'Status unavailable' }, 502);
  }
}
