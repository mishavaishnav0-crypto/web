import { after } from 'next/server';
import { alertShop } from '@/lib/alerts';
import { dbReady } from '@/lib/db';
import { syncPayment } from '@/lib/payments';
import { phonepeReady } from '@/lib/phonepe';

export async function GET(_req, { params }) {
  const { orderId } = await params;
  const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  if (!/^KP-[0-9A-F]{12}$/.test(orderId)) return reply({ error: 'Unknown order' }, 404);
  if (!phonepeReady() || !dbReady()) return reply({ error: 'Not configured' }, 503);
  try {
    // On an error the customer's page keeps checking, which tries again.
    const result = await syncPayment(orderId, (no) => after(() => alertShop(no)));
    return result ? reply(result) : reply({ error: 'Unknown order' }, 404);
  } catch (e) {
    console.error('[payments] status:', e.message);
    return reply({ error: 'Status unavailable' }, 502);
  }
}
