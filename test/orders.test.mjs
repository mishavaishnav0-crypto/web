// Needs a throwaway Postgres: TEST_DATABASE_URL=postgres://... npm test
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import pg from 'pg';
import { closeDb, findPayment, listOrders, orderProgress, orderStats, recordPayment, saveOrder, setOrderStatus } from '../lib/db.js';
import { parseOrder } from '../lib/order.js';
import { newOrderNo } from '../lib/request.js';

const url = process.env.TEST_DATABASE_URL;

test('orders are saved once and payments only move forward', { skip: !url && 'TEST_DATABASE_URL is not set' }, async (t) => {
  process.env.DATABASE_URL = url;
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  t.after(async () => { await closeDb(); await db.end(); });
  const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
  await db.query(schema);
  await db.query(schema);
  const row = async (no) => (await db.query('select * from orders where order_no = $1', [no])).rows[0];

  const customer = { name: "O'Test; drop table orders", phone: '9876543210', email: 't@example.com', addr: 'Flat 4', area: 'Shaktinagar', city: 'Udaipur', pin: '313001' };
  const order = parseOrder({ cart: [{ id: 'pendant-05', qty: 2 }], customer, method: 'home', extras: { promo: 'GLOW10', gift: true, note: 'Happy birthday' } });

  const requestId = randomUUID();
  const both = await Promise.all([1, 2].map(() => saveOrder({ orderNo: newOrderNo(), order, payment: 'cod', requestId })));
  assert.equal(both[0].order_no, both[1].order_no);
  // Only one of them alerts the shop.
  assert.equal(both.filter((o) => o.created).length, 1);
  const cod = await row(both[0].order_no);
  assert.equal(cod.status, 'new');
  assert.equal(cod.customer_name, customer.name);
  assert.deepEqual(cod.items, [{ id: 'pendant-05', qty: 2, name: 'Emerald Oval Halo Pendant', price: 220 }]);
  assert.equal(cod.subtotal - cod.discount + cod.gift_charge + cod.shipping, cod.total);
  assert.equal(await findPayment(cod.order_no), null);

  const no = newOrderNo();
  await saveOrder({ orderNo: no, order, payment: 'online' });
  assert.equal((await row(no)).status, 'awaiting_payment');
  await recordPayment(no, false);
  assert.equal((await row(no)).status, 'payment_failed');
  assert.deepEqual(await Promise.all([1, 2].map(() => recordPayment(no, true, 'UPI_QR'))).then((r) => r.sort()), [false, true]);
  assert.equal((await row(no)).status, 'new');
  await db.query("update orders set status = 'packed' where order_no = $1", [no]);
  await recordPayment(no, true, 'UPI_QR');
  await recordPayment(no, false);
  const paid = await row(no);
  assert.deepEqual([paid.status, paid.payment_status, paid.payment_mode], ['packed', 'paid', 'UPI_QR']);

  // Dashboard
  await db.query('truncate orders');
  const cash = newOrderNo();
  const unpaid = newOrderNo();
  await saveOrder({ orderNo: cash, order, payment: 'cod' });
  await saveOrder({ orderNo: unpaid, order, payment: 'online' });
  assert.deepEqual((await listOrders({})).orders.map((o) => o.order_no), [cash]);
  assert.equal((await listOrders({ search: '98765 43210' })).orders.length, 2);
  assert.equal((await listOrders({ search: '%' })).orders.length, 0);
  assert.equal(await setOrderStatus(unpaid, 'packed'), false);
  assert.equal(await setOrderStatus(cash, 'awaiting_payment'), false);
  assert.equal(await setOrderStatus(cash, 'completed'), true);
  assert.equal((await row(cash)).payment_status, 'paid');
  assert.equal(await setOrderStatus(cash, 'shipped'), true);
  assert.deepEqual([(await row(cash)).payment_status, (await row(cash)).paid_at], ['pending', null]);
  const stats = await orderStats();
  assert.deepEqual([stats.all, stats.shipped, stats.unpaid, stats.today_count, stats.today_total], [2, 1, 1, 1, order.sums.total]);
  assert.equal(await setOrderStatus(unpaid, 'cancelled'), true);

  // The customer's list never includes personal details.
  const [seen] = await orderProgress([cash, 'KP-000000000000']);
  assert.equal(seen.status, 'shipped');
  assert.deepEqual((await orderProgress([], 't@example.com')).map((o) => o.order_no).sort(), [cash, unpaid].sort());
  assert.deepEqual(await orderProgress([], 'other@example.com'), []);
  assert.deepEqual(await orderProgress([]), []);
  for (const k of ['customer_name', 'phone', 'email', 'address', 'gift_note']) assert.ok(!(k in seen), k);
});
