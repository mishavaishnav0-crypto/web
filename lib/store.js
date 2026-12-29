'use client';
import { useSyncExternalStore } from 'react';

// Bag, wishlist, account and orders are kept in this browser's localStorage.
const DEFAULTS = { cart: [], extras: { promo: '', gift: false, note: '' }, liked: {}, user: null, orders: [], pending: null };
// Used for server rendering and hydration, before localStorage can be read.
const SERVER = { ...DEFAULTS, ready: false };

let state = null;
const subs = new Set();

function load() {
  const next = { ready: true };
  for (const k of Object.keys(DEFAULTS)) {
    try {
      next[k] = JSON.parse(localStorage.getItem('kpop-' + k)) ?? DEFAULTS[k];
    } catch {
      next[k] = DEFAULTS[k];
    }
  }
  return next;
}

const get = () => (state ??= load());

function write(k, v) {
  state = { ...get(), [k]: v };
  try {
    localStorage.setItem('kpop-' + k, JSON.stringify(v));
  } catch {
    // Storage is full or blocked: the change still applies to this visit.
  }
  subs.forEach((f) => f());
}

function onStorage() {
  state = load();
  subs.forEach((f) => f());
}

function subscribe(f) {
  if (!subs.size) window.addEventListener('storage', onStorage);
  subs.add(f);
  return () => {
    subs.delete(f);
    if (!subs.size) window.removeEventListener('storage', onStorage);
  };
}

export const useStore = () => useSyncExternalStore(subscribe, get, () => SERVER);

export const setCart = (c) => write('cart', c.filter((l) => l.qty > 0));
export function addToCart(id, q = 1) {
  const c = get().cart;
  const has = c.some((l) => l.id === id);
  setCart(has ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + q } : l)) : [...c, { id, qty: q }]);
}
export const setQty = (id, q) => setCart(get().cart.map((l) => (l.id === id ? { ...l, qty: Math.max(0, Math.min(9, q)) } : l)));
export const setExtras = (e) => write('extras', { ...get().extras, ...e });
export const toggleLike = (id) => write('liked', { ...get().liked, [id]: !get().liked[id] });
export const setUser = (u) => write('user', u);
export async function saveDetails(details) {
  const res = await fetch('/api/account', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(details), keepalive: true });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) setUser(null);
  if (!res.ok) throw new Error(data.error);
  setUser(data.user);
}
export const addOrder = (o) => write('orders', [o, ...get().orders]);
export function finishOrder(o) {
  addOrder(o);
  setCart([]);
  setExtras(DEFAULTS.extras);
}
// The order being paid for on PhonePe. It only becomes a real order once the server confirms payment.
export const setPending = (p) => write('pending', p);
export function completePending(no) {
  const { pending, orders } = get();
  // Reloading the confirmation page must not add the order twice or empty a newer bag.
  if (pending?.no === no && !orders.some((o) => o.no === no)) finishOrder(pending.record);
}
export const bagCount = (s) => s.cart.reduce((a, l) => a + l.qty, 0);
