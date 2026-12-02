import { byId } from './catalog.js';

export const FREE_DELIVERY_FROM = 499;
export const SHIPPING = 49;
export const GIFT_WRAP = 29;
const PROMOS = { GLOW10: 0.1, KPOP15: 0.15 };

export const rs = (n) => '₹ ' + Math.round(n).toLocaleString('en-IN');
export const promoRate = (code) => {
  const c = (code || '').toUpperCase();
  return Object.hasOwn(PROMOS, c) ? PROMOS[c] : 0;
};

export function totals(cart, extras, method) {
  const lines = cart.map((l) => ({ ...byId(l.id), qty: l.qty })).filter((l) => l.name);
  const sub = lines.reduce((a, l) => a + l.price * l.qty, 0);
  const disc = Math.round(sub * promoRate(extras.promo));
  const gift = extras.gift && lines.length ? GIFT_WRAP : 0;
  const ship = !lines.length || method === 'pickup' || sub - disc >= FREE_DELIVERY_FROM ? 0 : SHIPPING;
  return { lines, sub, disc, gift, ship, total: sub - disc + gift + ship, count: lines.reduce((a, l) => a + l.qty, 0), promo: extras.promo };
}
