import assert from 'node:assert/strict';
import test from 'node:test';
import { orderMeta, parseOrder } from '../lib/order.js';
import { products } from '../lib/catalog.js';
import { createPayment, paymentStatus, phonepeReady } from '../lib/phonepe.js';

const customer = { name: 'Test Buyer', phone: '9876543210', email: 't@example.com', addr: 'Flat 4', area: 'Shaktinagar', city: 'Udaipur', pin: '313001' };
const body = (o = {}) => ({ cart: [{ id: 'pendant-05', qty: 2 }], customer, method: 'home', ...o });

test('prices come from the catalog, not the request', () => {
  const o = parseOrder(body({ cart: [{ id: 'pendant-05', qty: 2, price: 1 }], total: 1 }));
  assert.equal(o.sums.total, 489);
});

test('bad carts and addresses are rejected', () => {
  for (const cart of [undefined, [], [{ id: 'x', qty: 1 }], [{ id: 'pendant-05', qty: -1 }], [{ id: 'pendant-05', qty: 0.5 }], [{ id: 'pendant-05', qty: 100 }]]) assert.throws(() => parseOrder(body({ cart })));
  assert.throws(() => parseOrder(body({ customer: { ...customer, pin: '12' } })));
  assert.throws(() => parseOrder(null));
  assert.equal(parseOrder(body({ method: 'pickup', customer: { ...customer, addr: '' } })).sums.total, 440);
});

test('every item fits in the PhonePe order details', () => {
  const m = orderMeta(parseOrder(body({ cart: products.map((p) => ({ id: p.id, qty: 99 })), extras: { gift: true, note: 'n'.repeat(400) } })));
  assert.ok(Object.values(m).every((v) => v.length <= 256));
  const all = Object.values(m).join(' ');
  for (const p of products) assert.ok(all.includes(p.id + ' x99'), p.id);
});

test('PhonePe calls use paisa, the right hosts and one cached token', async (t) => {
  assert.equal(phonepeReady(), false);
  Object.assign(process.env, { PHONEPE_CLIENT_ID: 'id', PHONEPE_CLIENT_SECRET: 's', PHONEPE_CLIENT_VERSION: '1', PHONEPE_ENV: 'production' });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push([url, init]);
    if (url.endsWith('/token')) return Response.json({ access_token: 'tok', expires_at: Date.now() / 1000 + 3600 });
    if (url.endsWith('/pay')) return Response.json({ redirectUrl: 'https://pay.example/x' });
    return Response.json({ state: 'SOMETHING_NEW', amount: 48900 });
  });
  assert.equal(await createPayment({ orderId: 'KP-1', rupees: 489, redirectUrl: 'https://shop.example/r', metaInfo: {} }), 'https://pay.example/x');
  assert.deepEqual(await paymentStatus('KP-1'), { state: 'PENDING', rupees: 489, mode: null });
  assert.deepEqual(calls.map((c) => c[0]), [
    'https://api.phonepe.com/apis/identity-manager/v1/oauth/token',
    'https://api.phonepe.com/apis/pg/checkout/v2/pay',
    'https://api.phonepe.com/apis/pg/checkout/v2/order/KP-1/status?details=false',
  ]);
  assert.equal(JSON.parse(calls[1][1].body).amount, 48900);
  assert.equal(calls[1][1].headers.Authorization, 'O-Bearer tok');
});
