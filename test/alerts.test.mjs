import assert from 'node:assert/strict';
import test from 'node:test';
import { orderEmail, orderWhatsapp } from '../lib/alerts.js';

const order = {
  order_no: 'KP-0123456789AB', status: 'new', payment_method: 'cod', payment_status: 'pending', delivery: 'home',
  customer_name: 'A <b>\r\nBcc: x@example.com', phone: '98765 43210', email: 't@example.com', address: '<script>alert(1)</script>',
  items: [{ name: 'Pendant', qty: 2, price: 220 }, { name: 'Hoops', qty: 1, price: 150 }], gift_wrap: true, gift_note: 'a\n\nb', total: 590,
};

test('customer text can’t break the email or the WhatsApp template', () => {
  const mail = orderEmail(order);
  assert.ok(!/[\r\n]/.test(mail.subject));
  assert.ok(!mail.html.includes('<script>') && !mail.html.includes('<b>'));
  const values = orderWhatsapp({ ...order, items: Array(80).fill(order.items[0]) });
  assert.equal(values.length, 5);
  for (const v of values) assert.ok(v && v.length <= 300 && !/[\r\n\t]| {2}/.test(v));
});

test('alerts say how the order is paid', () => {
  assert.match(orderEmail(order).subject, /collect cash on delivery/);
  assert.match(orderWhatsapp({ ...order, payment_method: 'online', payment_status: 'paid' })[3], /paid online/);
  assert.match(orderEmail({ ...order, status: 'cancelled', payment_method: 'online', payment_status: 'paid' }).text, /Refund the customer/);
});
