// Needs a throwaway Postgres: TEST_DATABASE_URL=postgres://... npm test
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import pg from 'pg';
import { closeDb, findPayment, recordPayment, saveOrder } from '../lib/db.js';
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
  await recordPayment(no, true, 'UPI_QR');
  assert.equal((await row(no)).status, 'new');
  await db.query("update orders set status = 'packed' where order_no = $1", [no]);
  await recordPayment(no, true, 'UPI_QR');
  await recordPayment(no, false);
  const paid = await row(no);
  assert.deepEqual([paid.status, paid.payment_status, paid.payment_mode], ['packed', 'paid', 'UPI_QR']);
});
