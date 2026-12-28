import { randomBytes } from 'node:crypto';
import { OrderError, orderMeta, parseOrder } from '@/lib/order';
import { createPayment, phonepeReady } from '@/lib/phonepe';

const fail = (status, error) => Response.json({ error }, { status });

export async function POST(req) {
  if (!phonepeReady()) return fail(503, 'Online payment isn’t available yet.');

  // Browsers always send Origin here. Matching it to our host blocks other sites and gives the return address.
  const origin = req.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get('host')) return fail(403, 'Request not allowed.');

  let order;
  try {
    order = parseOrder(await req.json());
  } catch (e) {
    return fail(400, e instanceof OrderError ? e.message : 'We couldn’t read your order.');
  }
  try {
    const orderId = 'KP-' + randomBytes(6).toString('hex').toUpperCase();
    const redirectUrl = await createPayment({ orderId, rupees: order.sums.total, redirectUrl: `${origin}/checkout/status?order=${orderId}`, metaInfo: orderMeta(order) });
    return Response.json({ orderId, redirectUrl, total: order.sums.total });
  } catch (e) {
    console.error('[payments] create:', e.message);
    return fail(502, 'We couldn’t start the payment. You haven’t been charged — please try again.');
  }
}
