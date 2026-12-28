import { after } from 'next/server';
import { alertShop } from '@/lib/alerts';
import { dbReady, saveOrder } from '@/lib/db';
import { OrderError, parseOrder } from '@/lib/order';
import { fail, newOrderNo, ownOrigin } from '@/lib/request';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Cash on delivery and pay at store. Online orders go through /api/payments/phonepe.
export async function POST(req) {
  if (!dbReady()) return fail(503, 'Online ordering isn’t open yet. Please message us on Instagram to order.');
  if (!ownOrigin(req)) return fail(403, 'Request not allowed.');

  let order;
  let requestId;
  try {
    const body = await req.json();
    order = parseOrder(body);
    requestId = UUID.test(body.requestId) ? body.requestId : null;
  } catch (e) {
    return fail(400, e instanceof OrderError ? e.message : 'We couldn’t read your order.');
  }
  try {
    const saved = await saveOrder({ orderNo: newOrderNo(), order, payment: order.method === 'pickup' ? 'store' : 'cod', requestId });
    // Runs once the customer has their answer, so a slow alert never holds up checkout.
    if (saved.created) after(() => alertShop(saved.order_no));
    return Response.json({ orderId: saved.order_no, total: saved.total });
  } catch (e) {
    console.error('[orders] save:', e.message);
    return fail(502, 'We couldn’t save your order. Please try again.');
  }
}
