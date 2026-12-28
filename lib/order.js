import { byId } from './catalog.js';
import { totals } from './pricing.js';

const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

export class OrderError extends Error {}

// Rebuilds the order from what the browser sent. Prices always come from the catalog, never from the request.
export function parseOrder(body) {
  const b = body && typeof body === 'object' ? body : {};
  const c = b.customer && typeof b.customer === 'object' ? b.customer : {};
  const method = b.method === 'pickup' ? 'pickup' : 'home';

  const qty = new Map();
  for (const l of Array.isArray(b.cart) ? b.cart.slice(0, 100) : []) {
    if (!byId(l?.id) || !Number.isInteger(l.qty) || l.qty < 1) throw new OrderError('Your bag has changed. Please review it and try again.');
    qty.set(l.id, (qty.get(l.id) || 0) + l.qty);
  }
  if (!qty.size) throw new OrderError('Your bag is empty.');
  if ([...qty.values()].some((q) => q > 99)) throw new OrderError('Please contact us for orders this large.');
  const cart = [...qty].map(([id, q]) => ({ id, qty: q }));

  const customer = { name: text(c.name, 80), phone: text(c.phone, 20), email: text(c.email, 120) };
  if (customer.name.length < 2 || customer.phone.replace(/\D/g, '').length < 10 || !/^\S+@\S+\.\S+$/.test(customer.email)) {
    throw new OrderError('Please check your name, mobile and email.');
  }
  let address = 'Store pickup';
  if (method === 'home') {
    const a = { addr: text(c.addr, 120), area: text(c.area, 60), city: text(c.city, 50), pin: text(c.pin, 6) };
    if (a.addr.length < 5 || a.area.length < 2 || a.city.length < 2 || !/^\d{6}$/.test(a.pin)) throw new OrderError('Please check your delivery address.');
    address = [a.addr, a.area, a.city, a.pin].join(', ');
  }

  const extras = { promo: text(b.extras?.promo, 20).toUpperCase(), gift: b.extras?.gift === true, note: text(b.extras?.note, 250) };
  return { cart, customer, method, address, extras, sums: totals(cart, extras, method) };
}

// PhonePe keeps these with the payment (udf1-udf10, 256 characters each), so the shop can see what to pack.
export function orderMeta({ cart, customer, method, address, extras, sums }) {
  const items = cart.map((l) => l.id + ' x' + l.qty);
  const chunks = [''];
  for (const it of items) {
    const last = chunks.length - 1;
    const joined = chunks[last] ? chunks[last] + ', ' + it : it;
    if (joined.length <= 256) chunks[last] = joined;
    else chunks.push(it);
  }
  const meta = {
    udf1: customer.name + ' | ' + customer.phone,
    udf2: customer.email,
    udf3: address,
    udf4: [method, sums.disc && 'promo ' + extras.promo, extras.gift && 'gift wrap'].filter(Boolean).join(' | '),
  };
  if (extras.gift && extras.note) meta.udf5 = extras.note;
  chunks.slice(0, 5).forEach((c, i) => { meta['udf' + (6 + i)] = c; });
  return meta;
}
