// Server only. Asks PhonePe about an online order and saves the answer.
import { findPayment, recordPayment } from './db.js';
import { paymentStatus } from './phonepe.js';

// Returns null for an unknown order. Throws if PhonePe or the database can't be reached, so callers can retry.
// onPaid runs once, for the check that first finds the payment.
export async function syncPayment(orderNo, onPaid) {
  const order = await findPayment(orderNo);
  if (!order) return null;
  if (order.payment_status === 'paid') return { state: 'COMPLETED', rupees: order.total, mode: order.payment_mode };
  let result;
  try {
    result = await paymentStatus(orderNo);
  } catch (e) {
    if (e.code === 'INVALID_MERCHANT_ORDER_ID') return null;
    throw e;
  }
  if (result.state === 'COMPLETED' && result.rupees !== order.total) throw new Error(`${orderNo} paid ${result.rupees}, expected ${order.total}`);
  const paid = result.state === 'COMPLETED';
  if (result.state !== 'PENDING' && (await recordPayment(orderNo, paid, result.mode)) && paid) onPaid?.(orderNo);
  return result;
}
