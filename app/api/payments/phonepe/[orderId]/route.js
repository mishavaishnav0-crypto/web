import { paymentStatus, phonepeReady } from '@/lib/phonepe';

export async function GET(_req, { params }) {
  const { orderId } = await params;
  const headers = { 'Cache-Control': 'no-store' };
  if (!/^KP-[0-9A-F]{12}$/.test(orderId)) return Response.json({ error: 'Unknown order' }, { status: 404, headers });
  if (!phonepeReady()) return Response.json({ error: 'Not configured' }, { status: 503, headers });
  try {
    return Response.json(await paymentStatus(orderId), { headers });
  } catch (e) {
    if (e.code === 'INVALID_MERCHANT_ORDER_ID') return Response.json({ error: 'Unknown order' }, { status: 404, headers });
    console.error('[payments] status:', e.message);
    return Response.json({ error: 'Status unavailable' }, { status: 502, headers });
  }
}
