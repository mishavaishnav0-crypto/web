import { currentCustomer } from '@/lib/customer-session';
import { dbReady, orderProgress } from '@/lib/db';
import { fail, ownOrigin } from '@/lib/request';

// A signed-in customer's orders, plus any order numbers this browser was given at checkout.
export async function POST(req) {
  if (!dbReady()) return fail(503, 'Order updates aren’t available yet.');
  if (!ownOrigin(req)) return fail(403, 'Request not allowed.');
  const body = await req.json().catch(() => null);
  const nos = (Array.isArray(body?.orders) ? body.orders : []).filter((n) => /^KP-[0-9A-F]{12}$/.test(n)).slice(0, 50);
  try {
    const customer = await currentCustomer();
    return Response.json({ orders: nos.length || customer ? await orderProgress(nos, customer?.email) : [] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[orders] status:', e.message);
    return fail(502, 'We couldn’t load the latest updates.');
  }
}
