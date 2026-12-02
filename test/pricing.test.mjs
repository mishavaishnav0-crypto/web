import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync } from 'node:fs';
import { products } from '../lib/catalog.js';
import { totals } from '../lib/pricing.js';

const ex = { promo: '', gift: false };

test('catalog has 40 products with unique slugs and real images', () => {
  assert.equal(products.length, 40);
  assert.equal(new Set(products.map((p) => p.slug)).size, 40);
  for (const p of products) assert.ok(existsSync('public' + p.img), p.img);
});

test('delivery is ₹49 below ₹499 and free for pickup', () => {
  const cart = [{ id: 'pendant-05', qty: 2 }];
  assert.equal(totals(cart, ex, 'home').total, 489);
  assert.equal(totals(cart, ex, 'pickup').total, 440);
});

test('free delivery is judged after the discount', () => {
  const t = totals([{ id: 'pendant-05', qty: 2 }, { id: 'earring-03', qty: 1 }], { promo: 'glow10', gift: true }, 'home');
  assert.deepEqual([t.sub, t.disc, t.gift, t.ship, t.total], [540, 54, 29, 49, 564]);
});

test('unknown promo codes and products are ignored', () => {
  assert.equal(totals([{ id: 'nope', qty: 1 }, { id: 'earring-03', qty: 1 }], { promo: 'constructor' }, 'pickup').total, 100);
});
