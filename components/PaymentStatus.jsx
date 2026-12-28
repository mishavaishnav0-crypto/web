'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import CheckoutNav from '@/components/CheckoutNav';
import Flower from '@/components/Flower';
import OrderDone from '@/components/OrderDone';
import { rs } from '@/lib/pricing';
import { completePending, useStore } from '@/lib/store';

const TRIES = 40;
const EVERY = 3000;
const COPY = {
  CHECKING: ['one moment,', 'We’re confirming your payment', 'Please keep this page open.'],
  PENDING: ['almost there,', 'Your payment is still processing', 'Please don’t pay again yet. If money left your account, your bank or PhonePe will confirm it or return it.'],
  FAILED: ['oh no,', 'Your payment didn’t go through', 'Your bag is saved, so you can try again. If money left your account, your bank will return it.'],
  UNKNOWN: ['hmm,', 'We can’t find that payment', 'Check the link, or go back to your bag and try again.'],
};
const button = { background: '#E0177A', color: '#FFFDFC', border: 'none', cursor: 'pointer', fontFamily: 'var(--sans)', padding: '18px 32px', borderRadius: '999px', fontSize: '12px', letterSpacing: '.24em', textTransform: 'uppercase' };

export default function PaymentStatus({ orderId }) {
  const { pending, ready } = useStore();
  const [result, setResult] = useState({ state: 'CHECKING' });
  const [round, setRound] = useState(0);

  useEffect(() => {
    let live = true;
    let timer;
    const check = async (n) => {
      let next = { state: 'PENDING' };
      try {
        const res = await fetch('/api/payments/phonepe/' + encodeURIComponent(orderId), { cache: 'no-store' });
        if (res.ok) next = await res.json();
        else if (res.status === 404) next = { state: 'UNKNOWN' };
      } catch {
        // Offline for a moment: keep checking.
      }
      if (!live) return;
      if (next.state === 'COMPLETED') completePending(orderId);
      if (next.state !== 'PENDING') setResult(next);
      else if (n >= TRIES) setResult(next);
      else timer = setTimeout(() => check(n + 1), EVERY);
    };
    check(1);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [orderId, round]);

  const { state } = result;
  if (state === 'COMPLETED' && ready) {
    // Opened in another browser, the order details aren't here, but the payment is still confirmed.
    const view = pending?.no === orderId ? pending.view : { headline: 'your payment is confirmed', sub: 'Please keep your order number.', pay: 'PhonePe', where: 'Paid online', lines: [], accountHref: '/account', accountLabel: 'My account' };
    return (
      <>
        <CheckoutNav />
        <OrderDone order={{ ...view, no: orderId, total: rs(result.rupees) }} />
      </>
    );
  }
  const [script, title, sub] = COPY[state] || COPY.CHECKING;
  return (
    <>
      <CheckoutNav />
      <main aria-live="polite" style={{ maxWidth: '700px', margin: '0 auto', padding: 'clamp(70px,9vw,130px) 5vw', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '22px' }}>
        {state === 'CHECKING' && <div style={{ width: '90px', height: '90px' }}><Flower animation="spin 4s linear infinite" /></div>}
        <span style={{ fontFamily: 'var(--script)', fontSize: '64px', color: '#E0177A', lineHeight: 1 }}>{script}</span>
        <h1 style={{ margin: 0, fontFamily: 'var(--serif)', fontWeight: 400, fontSize: 'clamp(30px,3.4vw,44px)' }}>{title}</h1>
        <p style={{ margin: 0, maxWidth: '460px', fontSize: '16px', lineHeight: 1.7, fontWeight: 300, color: '#5D3C54' }}>{sub}</p>
        {state !== 'UNKNOWN' && <span style={{ fontSize: '13px', color: '#9C6E8E' }}>Order {orderId}</span>}
        {state === 'PENDING' && <button className="hv-dark" style={button} onClick={() => { setResult({ state: 'CHECKING' }); setRound(round + 1); }}>Check again</button>}
        {state === 'FAILED' && <Link className="hv-dark" href="/checkout" style={button}>Try again</Link>}
        {state === 'UNKNOWN' && <Link className="hv-dark" href="/cart" style={button}>Back to bag</Link>}
      </main>
    </>
  );
}
