// Orders database (any Postgres). Server only: never import this from a client component.
import pg from 'pg';

let pool = null;

export const dbReady = () => !!process.env.DATABASE_URL;

function connect() {
  if (!pool) {
    if (!dbReady()) throw new Error('DATABASE_URL is not set');
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000, query_timeout: 10000 });
    // An idle connection dropped by the host must not crash the server.
    pool.on('error', (e) => console.error('[db] idle connection:', e.message));
  }
  return pool;
}

export const query = async (sql, values) => connect().query(sql, values);

// Runs work(q) so that all of it is saved or none of it is.
export async function transaction(work) {
  const client = await connect().connect();
  let broken;
  try {
    await client.query('begin');
    const result = await work((sql, values) => client.query(sql, values));
    await client.query('commit');
    return result;
  } catch (e) {
    await client.query('rollback').catch((err) => { broken = err; });
    throw e;
  } finally {
    client.release(broken);
  }
}

export async function closeDb() {
  await pool?.end();
  pool = null;
}

// Saves an order from parseOrder. Sending the same requestId again returns the first order, without `created`.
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
  if (rows[0]) return { ...rows[0], created: true };
  return (await query('select order_no, total from orders where request_id = $1', [requestId])).rows[0];
}

export async function findPayment(orderNo) {
  const { rows } = await query("select total, payment_status, payment_mode from orders where order_no = $1 and payment_method = 'online'", [orderNo]);
  return rows[0] || null;
}

// Only an unpaid order moves, so a repeated check never undoes "packed" or "shipped". Returns whether it moved.
export async function recordPayment(orderNo, paid, mode = null) {
  const { rowCount } = await query(
    paid
      ? `update orders set payment_status = 'paid', payment_mode = $2, paid_at = now(),
           status = case when status in ('awaiting_payment', 'payment_failed') then 'new' else status end
         where order_no = $1 and payment_status in ('pending', 'failed')`
      : `update orders set payment_status = 'failed', payment_mode = $2,
           status = case when status = 'awaiting_payment' then 'payment_failed' else status end
         where order_no = $1 and payment_status = 'pending'`,
    [orderNo, mode],
  );
  return rowCount === 1;
}

export const VIEWS = {
  open: "status in ('new', 'packed', 'shipped')",
  new: "status = 'new'",
  packed: "status = 'packed'",
  shipped: "status = 'shipped'",
  completed: "status = 'completed'",
  unpaid: "status in ('awaiting_payment', 'payment_failed')",
  cancelled: "status = 'cancelled'",
  all: 'true',
};
export const PAGE_SIZE = 30;

const DETAILS = `order_no, created_at, status, payment_method, payment_status, payment_mode, delivery, customer_name, phone, email, address,
       items, gift_wrap, gift_note, promo, subtotal, discount, gift_charge, shipping, total`;

export async function findOrder(orderNo) {
  return (await query(`select ${DETAILS} from orders where order_no = $1`, [orderNo])).rows[0] || null;
}

export async function listOrders({ view = 'open', search = '', page = 1 }) {
  const like = '%' + search.replace(/[\\%_]/g, '\\$&') + '%';
  const { rows } = await query(
    `select ${DETAILS}
     from orders where ${search ? "(order_no ilike $1 or customer_name ilike $1 or replace(phone, ' ', '') ilike replace($1, ' ', ''))" : `$1::text is not null and ${VIEWS[view]}`}
     order by created_at desc, order_no limit $2 offset $3`,
    [like, PAGE_SIZE + 1, (page - 1) * PAGE_SIZE],
  );
  return { orders: rows.slice(0, PAGE_SIZE), more: rows.length > PAGE_SIZE };
}

export async function orderStats() {
  const today = "created_at >= date_trunc('day', now(), 'Asia/Kolkata')";
  const month = "created_at >= date_trunc('month', now(), 'Asia/Kolkata')";
  const real = "status in ('new', 'packed', 'shipped', 'completed')";
  const { rows } = await query(
    `select ${Object.entries(VIEWS).map(([k, where]) => `count(*) filter (where ${where})::int as "${k}"`).join(', ')},
       count(*) filter (where ${today} and ${real})::int as today_count,
       coalesce(sum(total) filter (where ${today} and ${real}), 0)::int as today_total,
       count(*) filter (where ${month} and ${real})::int as month_count,
       coalesce(sum(total) filter (where ${month} and ${real}), 0)::int as month_total
     from orders`,
  );
  return rows[0];
}

export const SHOP_STATUSES = ['new', 'packed', 'shipped', 'completed', 'cancelled'];

// Unpaid online orders can only be cancelled. Completing a cash order means the cash was collected.
export async function setOrderStatus(orderNo, status) {
  if (!SHOP_STATUSES.includes(status)) return false;
  const { rowCount } = await query(
    `update orders set status = $2,
       payment_status = case when payment_method = 'online' then payment_status when $2 = 'completed' then 'paid' else 'pending' end,
       paid_at = case when payment_method = 'online' then paid_at when $2 = 'completed' then coalesce(paid_at, now()) end
     where order_no = $1 and ($2 = 'cancelled' or payment_method <> 'online' or payment_status = 'paid')`,
    [orderNo, status],
  );
  return rowCount === 1;
}

// For the customer's own order list: by order number (long and random), and by email once they have proved it's theirs.
// No name, contact or address is returned.
export async function orderProgress(orderNos, email = null) {
  const { rows } = await query(
    `select order_no, created_at, status, payment_method, payment_status, delivery, items, subtotal, discount, gift_charge, shipping, total
     from orders where order_no = any($1) or (lower(email) = $2 and status not in ('awaiting_payment', 'payment_failed'))
     order by created_at desc, order_no limit 100`,
    [orderNos, email],
  );
  return rows;
}
