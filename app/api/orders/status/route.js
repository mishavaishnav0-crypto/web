import { dbReady, orderProgress } from '@/lib/db';
import { fail, ownOrigin } from '@/lib/request';

// The browser sends the order numbers it was given at checkout and gets their latest progress.
export async function POST(req) {
  if (!dbReady()) return fail(503, 'Order updates aren’t available yet.');
  if (!ownOrigin(req)) return fail(403, 'Request not allowed.');
  const body = await req.json().catch(() => null);
  const nos = (Array.isArray(body?.orders) ? body.orders : []).filter((n) => /^KP-[0-9A-F]{12}$/.test(n)).slice(0, 50);
  try {
    return Response.json({ orders: nos.length ? await orderProgress(nos) : [] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[orders] status:', e.message);
    return fail(502, 'We couldn’t load the latest updates.');
  }
}
