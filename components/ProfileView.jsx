'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Header from '@/components/Header';
import MiniFooter from '@/components/MiniFooter';
import { byId } from '@/lib/catalog';
import { POLICY_LINKS } from '@/lib/policies';
import { rs } from '@/lib/pricing';
import { DELIVERY_TIME, SHOP } from '@/lib/site';
import { addToCart, saveDetails, setUser, toggleLike, useStore } from '@/lib/store';

export const PROFILE_TABS = [['orders', 'My orders'], ['wishlist', 'Wishlist'], ['details', 'My details'], ['help', 'Help & policies']];
const STEPS = { home: [['new', 'Ordered'], ['packed', 'Packed'], ['shipped', 'Shipped'], ['completed', 'Delivered']], pickup: [['new', 'Ordered'], ['packed', 'Ready'], ['completed', 'Collected']] };
const date = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' });

function headline(o) {
  const pickup = o.delivery === 'pickup';
  return {
    awaiting_payment: ['Waiting for payment', 'We’ll start packing once your payment is confirmed.'],
    payment_failed: ['Payment failed', 'This order wasn’t placed. You can order again from your bag.'],
    new: ['Order placed', pickup ? 'We’ll message you when it’s ready to collect.' : `Usually arrives in ${DELIVERY_TIME}.`],
    packed: pickup ? ['Ready to collect', 'Pick it up from our Shaktinagar store.'] : ['Packed', 'It will be on its way soon.'],
    shipped: ['On its way', 'Your sparkle has left our store.'],
    completed: [pickup ? 'Collected' : 'Delivered', 'We hope you love it.'],
    cancelled: ['Cancelled', o.payment_method === 'online' && o.payment_status === 'paid' ? 'Your refund will go back to the way you paid.' : 'Nothing to pay for this order.'],
  }[o.status];
}

function payLine(o) {
  if (o.payment_status === 'refunded') return 'Refunded';
  if (o.payment_status === 'paid') return o.payment_method === 'online' ? 'Paid online' : 'Paid in cash';
  if (o.payment_method === 'online') return 'Not paid';
  return o.payment_method === 'store' ? 'Pay at store' : 'Cash on delivery';
}

function OrderCard({ o }) {
  const [added, setAdded] = useState(false);
  const [title, sub] = headline(o);
  const steps = STEPS[o.delivery];
  const at = steps.findIndex(([k]) => k === o.status);
  const again = () => {
    o.items.forEach((l) => byId(l.id) && addToCart(l.id, l.qty));
    setAdded(true);
  };
  return (
    <article className="pf-order">
      <header>
        <div>
          <h3>{title}</h3>
          <p>{sub}</p>
        </div>
        <strong>{rs(o.total)}</strong>
      </header>
      {at >= 0 && (
        <ol className="pf-steps">
          {steps.map(([k, label], i) => <li key={k} className={i <= at ? 'on' : ''} aria-current={i === at ? 'step' : undefined}>{label}</li>)}
        </ol>
      )}
      <ul className="pf-items">
        {o.items.map((l) => {
          const p = byId(l.id);
          return (
            <li key={l.id}>
              {p && <Image src={p.img} alt="" width={60} height={60} />}
              <span>{p ? <Link href={p.href}>{l.name}</Link> : l.name}<small>{l.qty} × {rs(l.price)}</small></span>
            </li>
          );
        })}
      </ul>
      <footer>
        <span>{o.order_no}<br />{date.format(new Date(o.created_at))} · {payLine(o)}</span>
        <span className="pf-buttons">
          <Link href="/contact">Get help</Link>
          {added ? <Link className="on" href="/cart">Added · view bag</Link> : <button type="button" onClick={again}>Buy again</button>}
        </span>
      </footer>
    </article>
  );
}

function Orders({ saved, email }) {
  const [state, setState] = useState({ busy: true, orders: [], error: '' });
  const key = saved.map((o) => o.no).join();
  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/orders/status', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orders: key ? key.split(',') : [] }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setState({ busy: false, orders: data.orders, error: '' });
    } catch {
      setState((s) => ({ ...s, busy: false, error: 'We couldn’t load the latest updates.' }));
    }
  }, [key]);
  useEffect(() => {
    load();
    const again = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', again);
    return () => document.removeEventListener('visibilitychange', again);
  }, [load]);

  if (state.busy) return <p role="status">Loading your orders…</p>;
  const live = new Set(state.orders.map((o) => o.order_no));
  const missing = saved.filter((o) => !live.has(o.no));
  if (!state.orders.length && !missing.length && !state.error) return <Empty title="No orders yet" text="Your first sparkle is a tap away." href="/#new" cta="Shop new arrivals" />;
  return (
    <div className="pf-stack">
      {state.error && <p role="alert" className="pf-error">{state.error} <button type="button" onClick={load}>Try again</button></p>}
      {state.orders.map((o) => <OrderCard key={o.order_no} o={o} />)}
      {missing.map((o) => (
        <article key={o.no} className="pf-order">
          <header><div><h3>{o.no}</h3><p>{o.date} · {o.count} {o.count === 1 ? 'piece' : 'pieces'}. For an update, please <Link href="/contact">contact us</Link>.</p></div><strong>{rs(o.total)}</strong></header>
        </article>
      ))}
      <p className="pf-note">Orders placed with {email}, or in this browser, show here. For any other order, call {SHOP.phoneText}.</p>
    </div>
  );
}

function Wishlist({ liked }) {
  const items = Object.keys(liked).filter((id) => liked[id]).map(byId).filter(Boolean);
  const [added, setAdded] = useState('');
  if (!items.length) return <Empty title="Your wishlist is empty" text="Tap the heart on anything you love." href="/#new" cta="Find something pretty" />;
  return (
    <ul className="pf-wish">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={p.href}><Image src={p.img} alt={p.name} width={400} height={400} sizes="(max-width: 699px) 45vw, 220px" /></Link>
          <Link href={p.href} className="pf-name">{p.name}</Link>
          <span>{rs(p.price)}</span>
          <span className="pf-buttons">
            <button type="button" className="on" onClick={() => { addToCart(p.id); setAdded(p.id); }}>{added === p.id ? 'Added ✓' : 'Add to bag'}</button>
            <button type="button" aria-label={'Remove ' + p.name + ' from wishlist'} onClick={() => toggleLike(p.id)}>Remove</button>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Details({ user }) {
  const [F, setF] = useState({ name: user.name, phone: user.phone });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveDetails(F);
      setMsg({ ok: 'Saved. We’ll fill these in at checkout.' });
    } catch (err) {
      setMsg({ error: err instanceof TypeError || !err.message ? 'We couldn’t save. Please try again.' : err.message });
    }
    setBusy(false);
  };
  const field = (k, label, type, ac) => (
    <label>{label}<input className="field" type={type} autoComplete={ac} value={F[k]} onChange={(e) => { setF({ ...F, [k]: e.target.value }); setMsg(null); }} /></label>
  );
  return (
    <form className="pf-form" onSubmit={save} noValidate>
      {field('name', 'Full name', 'text', 'name')}
      {field('phone', 'Mobile number', 'tel', 'tel')}
      <div className="pf-email"><span>Email</span><strong>{user.email}</strong><small>You sign in with this email.</small></div>
      <button className="pf-main" disabled={busy}>{busy ? 'Saving…' : 'Save details'}</button>
      <p role="status" className={msg?.error ? 'pf-error' : ''}>{msg?.error || msg?.ok}</p>
    </form>
  );
}

function Help() {
  return (
    <div className="pf-stack">
      <div className="pf-help">
        <a href={'tel:+91' + SHOP.phone}><strong>Call us</strong><span>{SHOP.phoneText}</span></a>
        <a href={'mailto:' + SHOP.email}><strong>Email us</strong><span>{SHOP.email}</span></a>
      </div>
      <nav className="pf-links" aria-label="Policies">
        {POLICY_LINKS.map(([label, href]) => <Link key={href} href={href}>{label}<span className="mi-arrow" aria-hidden="true">→</span></Link>)}
      </nav>
    </div>
  );
}

function Empty({ title, text, href, cta }) {
  return <div className="pf-empty"><h3>{title}</h3><p>{text}</p><Link className="pf-main" href={href}>{cta}</Link></div>;
}

export default function ProfileView({ tab }) {
  const { user, orders, liked } = useStore();
  const [active, label] = PROFILE_TABS.find(([k]) => k === tab) || PROFILE_TABS[0];
  const [outError, setOutError] = useState('');
  // The server decides who is signed in; this browser only remembers what to show.
  useEffect(() => {
    let gone = false;
    fetch('/api/account').then((r) => (r.ok ? r.json() : null)).then((d) => d && !gone && setUser(d.user)).catch(() => {});
    return () => { gone = true; };
  }, []);
  const signOut = async () => {
    const res = await fetch('/api/account/session', { method: 'DELETE' }).catch(() => null);
    if (res?.ok) setUser(null);
    else setOutError('We couldn’t sign you out. Please try again.');
  };
  const counts = { wishlist: Object.values(liked).filter(Boolean).length };
  return (
    <>
      <Header />
      <main className="pf">
        <aside>
          <div className="pf-hello">
            <span>hello,</span>
            <h1>{user.name || 'lovely'}</h1>
          </div>
          <nav aria-label="Your account">
            {PROFILE_TABS.map(([k, l]) => <Link key={k} href={'/account?tab=' + k} scroll={false} aria-current={k === active ? 'page' : undefined}>{l}{counts[k] > 0 && <span>{counts[k]}</span>}</Link>)}
            <button type="button" onClick={signOut}>Sign out</button>
          </nav>
          {outError && <p role="alert" className="pf-error">{outError}</p>}
        </aside>
        <section>
          <h2>{label}</h2>
          {active === 'orders' && <Orders saved={orders} email={user.email} />}
          {active === 'wishlist' && <Wishlist liked={liked} />}
          {active === 'details' && <Details user={user} />}
          {active === 'help' && <Help />}
        </section>
      </main>
      <MiniFooter />
    </>
  );
}
