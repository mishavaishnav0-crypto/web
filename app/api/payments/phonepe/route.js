import { dbReady, recordPayment, saveOrder } from '@/lib/db';
import { OrderError, orderMeta, parseOrder } from '@/lib/order';
import { createPayment, phonepeReady } from '@/lib/phonepe';
import { fail, newOrderNo, ownOrigin } from '@/lib/request';

export async function POST(req) {
  if (!phonepeReady() || !dbReady()) return fail(503, 'Online payment isn’t available yet.');
  const origin = ownOrigin(req);
  if (!origin) return fail(403, 'Request not allowed.');

  let order;
  try {
    order = parseOrder(await req.json());
  } catch (e) {
    return fail(400, e instanceof OrderError ? e.message : 'We couldn’t read your order.');
  }
  const orderId = newOrderNo();
  let saved = false;
  try {
    // Saved before the customer can pay, so a payment always has an order behind it.
    await saveOrder({ orderNo: orderId, order, payment: 'online' });
    saved = true;
    const redirectUrl = await createPayment({ orderId, rupees: order.sums.total, redirectUrl: `${origin}/checkout/status?order=${orderId}`, metaInfo: orderMeta(order) });
    return Response.json({ orderId, redirectUrl, total: order.sums.total });
  } catch (e) {
    console.error('[payments] create:', e.message);
    if (saved) await recordPayment(orderId, false).catch((err) => console.error('[payments] mark failed:', err.message));
    return fail(502, 'We couldn’t start the payment. You haven’t been charged — please try again.');
  }
}
