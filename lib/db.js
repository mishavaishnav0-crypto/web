// Orders database (any Postgres). Server only: never import this from a client component.
import pg from 'pg';

let pool = null;

export const dbReady = () => !!process.env.DATABASE_URL;

function query(sql, values) {
  if (!pool) {
    if (!dbReady()) throw new Error('DATABASE_URL is not set');
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000, query_timeout: 10000 });
    // An idle connection dropped by the host must not crash the server.
    pool.on('error', (e) => console.error('[db] idle connection:', e.message));
  }
  return pool.query(sql, values);
}

export async function closeDb() {
  await pool?.end();
  pool = null;
}

// Saves an order from parseOrder. Sending the same requestId again returns the first order.
export async function saveOrder({ orderNo, order, payment, requestId = null }) {
  const { customer, method, address, extras, sums } = order;
  const row = {
    order_no: orderNo,
    status: payment === 'online' ? 'awaiting_payment' : 'new',
    payment_method: payment,
    delivery: method,
    customer_name: customer.name,
    phone: customer.phone,
    email: customer.email,
    address,
    items: JSON.stringify(sums.lines.map((l) => ({ id: l.id, name: l.name, qty: l.qty, price: l.price }))),
    gift_wrap: extras.gift,
    gift_note: extras.gift && extras.note ? extras.note : null,
    promo: sums.disc ? extras.promo : null,
    subtotal: sums.sub,
    discount: sums.disc,
    gift_charge: sums.gift,
    shipping: sums.ship,
    total: sums.total,
    request_id: requestId,
  };
  const cols = Object.keys(row);
  const { rows } = await query(
    `insert into orders (${cols.join(', ')}) values (${cols.map((_, i) => '$' + (i + 1)).join(', ')})
     on conflict (request_id) do nothing returning order_no, total`,
    Object.values(row),
  );
  if (rows[0]) return rows[0];
  return (await query('select order_no, total from orders where request_id = $1', [requestId])).rows[0];
}

export async function findPayment(orderNo) {
  const { rows } = await query("select total, payment_status, payment_mode from orders where order_no = $1 and payment_method = 'online'", [orderNo]);
  return rows[0] || null;
}

// Only an unpaid order moves, so a repeated check never undoes "packed" or "shipped".
export async function recordPayment(orderNo, paid, mode = null) {
  await query(
    paid
      ? `update orders set payment_status = 'paid', payment_mode = $2, paid_at = now(),
           status = case when status in ('awaiting_payment', 'payment_failed') then 'new' else status end
         where order_no = $1 and payment_status in ('pending', 'failed')`
      : `update orders set payment_status = 'failed', payment_mode = $2,
           status = case when status = 'awaiting_payment' then 'payment_failed' else status end
         where order_no = $1 and payment_status = 'pending'`,
    [orderNo, mode],
  );
}
