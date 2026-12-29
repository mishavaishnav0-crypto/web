'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import CheckoutNav from '@/components/CheckoutNav';
import Flower from '@/components/Flower';
import OrderDone from '@/components/OrderDone';
import { FREE_DELIVERY_FROM, SHIPPING, rs, totals } from '@/lib/pricing';
import { DELIVERY_TIME } from '@/lib/site';
import { finishOrder, saveDetails, setPending, useStore } from '@/lib/store';

const BLANK = { addr: '', area: '', city: 'Udaipur', pin: '' };
const NUMS = ['I', 'II', 'III'];
const FORMAT = {
  pin: (v) => v.replace(/\D/g, '').slice(0, 6),
};
const opt = (on, o) => ({ ...o, bd: on ? '#E0177A' : '#F0E3EB', bg: on ? '#FFF5F9' : '#FFFDFC', dot: on ? '#E0177A' : '#D9C7E8', fill: on ? '#E0177A' : 'transparent' });

export default function CheckoutView({ onlinePay }) {
  const store = useStore();
  const { user, extras } = store;
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState(BLANK);
  const [err, setErr] = useState({});
  const [method, setMethod] = useState('home');
  const [pay, setPay] = useState(onlinePay ? 'online' : 'cod');
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [payErr, setPayErr] = useState('');
  const attempt = useRef(null);

  // Coming back from PhonePe with the Back button can restore this page mid-payment.
  useEffect(() => {
    const reset = (e) => e.persisted && setBusy(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  // Details the customer hasn't typed fall back to their account.
  const F = { name: user?.name || '', phone: user?.phone || '', email: user?.email || '', ...typed };
  const E = err;
  const sums = totals(store.cart, extras, method);
  const done = !!order;
  const empty = !done && store.ready && !sums.lines.length;
  const active = !done && sums.lines.length > 0;
  const guest = !user;

  const set = (k) => (e) => {
    const v = FORMAT[k] ? FORMAT[k](e.target.value) : e.target.value;
    setTyped((f) => ({ ...f, [k]: v }));
    setErr((x) => ({ ...x, [k]: '' }));
  };
  const fld = (k, label, ph, o = {}) => ({ label, ph, value: F[k], onChange: set(k), err: E[k] || '', bd: E[k] ? '#E36A7E' : '#E6D3DF', type: o.type || 'text', im: o.im || 'text', ac: o.ac || 'off', span: o.full ? '1 / -1' : 'auto' });
  const rules = {
    name: v => v.trim().length >= 2 || 'Required', phone: v => v.replace(/\D/g, '').length >= 10 || '10 digits', email: v => /^\S+@\S+\.\S+$/.test(v) || 'Check email',
    addr: v => v.trim().length >= 5 || 'Required', area: v => v.trim().length >= 2 || 'Required', city: v => v.trim().length >= 2 || 'Required', pin: v => v.length === 6 || '6 digits',
  };
  const check = (keys) => {
    const bad = {};
    keys.forEach((k) => {
      const r = rules[k](F[k]);
      if (r !== true) bad[k] = r;
    });
    setErr(bad);
    return !Object.keys(bad).length;
  };
  const delKeys = method === 'home' ? ['addr', 'area', 'city', 'pin'] : [];
  const pickup = method === 'pickup';
  const place = async () => {
    if (busy) return;
    setPayErr('');
    const first = F.name.trim().split(' ')[0];
    const view = {
      headline: pickup ? first + ', your order is being polished' : first + ', your sparkle is on its way',
      sub: pickup ? 'We’ll message you on ' + F.phone + ' when it’s ready — usually within 2 hours. Pick it up from our Shaktinagar store.' : 'Expect it at your door in ' + DELIVERY_TIME + '. Please keep your order number.',
      pay: pay === 'online' ? 'PhonePe' : pickup ? 'Pay at store' : 'Cash on delivery',
      where: pickup ? 'Store pickup · Shaktinagar' : 'To ' + F.area + ', ' + F.city,
      lines: sums.lines.map((l) => ({ img: l.img, name: l.name, qty: l.qty })),
      accountHref: '/account',
      accountLabel: user ? 'View my orders' : 'Sign in to track it',
    };
    const record = { date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), count: sums.count, total: sums.total, method };
    const online = pay === 'online';
    const { name, phone, email, addr, area, city, pin } = F;
    const details = { cart: store.cart, extras, method, customer: { name, phone, email, addr, area, city, pin } };
    // The same order keeps its id across retries, so a lost reply can't place it twice.
    const key = JSON.stringify(details);
    if (attempt.current?.key !== key) attempt.current = { key, id: crypto.randomUUID() };
    setBusy(true);
    try {
      const res = await fetch(online ? '/api/payments/phonepe' : '/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...details, requestId: attempt.current.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      // First order: remember the name and phone for next time.
      if (user && !user.name) saveDetails({ name, phone }).catch(() => {});
      const saved = { ...record, no: data.orderId, total: data.total };
      if (online) {
        setPending({ no: data.orderId, view, record: saved });
        window.location.assign(data.redirectUrl);
        return;
      }
      setOrder({ ...view, no: data.orderId, total: rs(data.total) });
      finishOrder(saved);
      window.scrollTo(0, 0);
    } catch (e) {
      setPayErr(e instanceof TypeError || !e.message ? 'We couldn’t reach the shop. Check your connection and try again.' : e.message);
    }
    setBusy(false);
  };
  const go = (i) => () => {
    setStep(i);
    setErr({});
  };
  const pick = (setter, v) => () => {
    setter(v);
    setErr({});
  };
  const defs = [
    { title: 'Your details', summary: F.name ? [F.name, F.phone, F.email].filter(Boolean).join(' · ') : 'Who’s this sparkle for?',
      fields: [fld('name', 'Full name', 'Aditi Sharma', { full: true, ac: 'name' }), fld('phone', 'Mobile', '+91 98765 43210', { type: 'tel', im: 'tel', ac: 'tel' }), fld('email', 'Email', 'you@example.com', { type: 'email', ac: 'email' })],
      cta: 'Continue to delivery', next: () => { if (check(['name', 'phone', 'email'])) setStep(1); } },
    { title: 'Delivery', isDelivery: true, summary: method === 'pickup' ? 'Store pickup · Shaktinagar, Udaipur' : (F.addr ? F.addr + ', ' + F.area + ', ' + F.city + ' ' + F.pin : 'Home delivery or store pickup'),
      fields: method === 'home' ? [fld('addr', 'House / street', 'Flat 4, Lake View Apartments', { full: true, ac: 'address-line1' }), fld('area', 'Area', 'Shaktinagar', { ac: 'address-line2' }), fld('city', 'City', 'Udaipur', { ac: 'address-level2' }), fld('pin', 'PIN code', '313001', { im: 'numeric', ac: 'postal-code' })] : [],
      cta: 'Continue to payment', next: () => { if (check(delKeys)) setStep(2); } },
    { title: 'Payment', isPayment: true, summary: onlinePay ? 'UPI, card, net banking or cash' : pickup ? 'Pay at store' : 'Cash on delivery', fields: [],
      cta: busy ? (pay === 'online' ? 'Opening PhonePe…' : 'Placing order…') : (pay === 'online' ? 'Pay ' : 'Place order · ') + rs(sums.total), next: place },
  ];
  const steps = defs.map((d, i) => ({
    ...d, num: NUMS[i], open: step === i, canEdit: i < step, onEdit: go(i), onNext: d.next, hasFields: d.fields.length > 0,
    bd: step === i ? '#E0177A' : '#F0E3EB', sh: step === i ? '0 24px 50px -34px rgba(196,18,104,.55)' : 'none',
    nbg: step === i ? '#E0177A' : i < step ? '#F3EEFB' : '#FBF1F5', nfg: step === i ? '#FFFDFC' : i < step ? '#7A5BC4' : '#9C6E8E',
    tfg: i > step ? '#9C6E8E' : '#2B1326', summary: i > step ? '' : d.summary, btnBg: i === 2 ? '#E0177A' : '#2B1326',
  }));
  const homeShip = sums.sub - sums.disc >= FREE_DELIVERY_FROM ? 'Free' : rs(SHIPPING);
  const methods = [
    opt(!pickup, { title: 'Home delivery', price: homeShip, sub: 'Delivered in ' + DELIVERY_TIME + ' anywhere in India', onClick: pick(setMethod, 'home') }),
    opt(pickup, { title: 'Store pickup', price: 'Free', sub: 'Ready in ~2 hours at Shaktinagar, Udaipur', onClick: pick(setMethod, 'pickup') }),
  ];
  const pays = [
    ...(onlinePay ? [opt(pay === 'online', { title: 'Pay online', sub: 'PhonePe, Paytm, GPay or any UPI app, cards and net banking', onClick: pick(setPay, 'online') })] : []),
    opt(pay === 'cod', { title: pickup ? 'Pay at store' : 'Cash on delivery', sub: pickup ? 'Cash or UPI when you collect' : 'Pay when your order arrives', onClick: pick(setPay, 'cod') }),
  ];
  const lines = sums.lines.map((l) => ({ ...l, total: rs(l.price * l.qty) }));
  const t = { sub: rs(sums.sub), disc: rs(sums.disc), hasDisc: sums.disc > 0, promo: sums.promo, gift: rs(sums.gift), hasGift: sums.gift > 0, shipLabel: pickup ? 'Store pickup' : 'Delivery', ship: sums.ship ? rs(sums.ship) : 'Free', total: rs(sums.total) };

  return (
    <>
      <CheckoutNav />
      {done && <OrderDone order={order} />}
      {empty && (
        <main style={{ maxWidth: "700px", margin: "0 auto", padding: "clamp(70px,9vw,130px) 5vw", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "22px" }}>
          <span style={{ fontFamily: "var(--script)", fontSize: "64px", color: "#E0177A", lineHeight: "1" }}>
            oh no,
          </span>
          <span style={{ fontFamily: "var(--serif)", fontSize: "clamp(30px,3.4vw,44px)" }}>
            There’s nothing to check out yet
          </span>
          <Link className="hv-dark" href="/#new" style={{ background: "#E0177A", color: "#FFFDFC", padding: "18px 32px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase" }}>
            Shop new arrivals
          </Link>
        </main>
      )}
      {active && (
        <main className="checkout-grid" style={{ maxWidth: "1300px", margin: "0 auto", padding: "clamp(36px,5vw,64px) 5vw clamp(60px,7vw,100px)", display: "grid", gap: "clamp(28px,4vw,60px)", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "16px", flexWrap: "wrap", marginBottom: "10px" }}>
              <h1 style={{ margin: "0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(44px,5vw,72px)", lineHeight: "1", letterSpacing: "-.02em" }}>
                Checkout
              </h1>
              {guest && (
                <span style={{ fontSize: "14px", color: "#5D3C54" }}>
                  Have an account?{' '}
                  <Link href="/account?next=checkout" style={{ borderBottom: "1px solid #E0177A" }}>
                    Sign in
                  </Link>
                </span>
              )}
            </div>
            {steps.map((s, i) => (
              <section key={i} style={{ border: `1px solid ${s.bd}`, borderRadius: "28px", padding: "clamp(20px,2.6vw,30px)", background: "#FFFDFC", boxShadow: s.sh, transition: "box-shadow .3s,border-color .3s" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <span style={{ flex: "0 0 auto", width: "46px", height: "46px", borderRadius: "50%", display: "grid", placeItems: "center", background: s.nbg, color: s.nfg, fontFamily: "var(--display)", fontSize: "13px" }}>
                    {s.num}
                  </span>
                  <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "3px", minWidth: "0" }}>
                    <span style={{ fontFamily: "var(--serif)", fontSize: "23px", color: s.tfg }}>
                      {s.title}
                    </span>
                    <span style={{ fontSize: "13px", color: "#9C6E8E", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {s.summary}
                    </span>
                  </span>
                  {s.canEdit && (
                    <button className="tap" onClick={s.onEdit} style={{ border: "none", background: "transparent", padding: "8px 0", fontFamily: "var(--sans)", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", color: "#E0177A", cursor: "pointer", borderBottom: "1px solid #E0177A" }}>
                      Edit
                    </button>
                  )}
                </div>
                {s.open && (
                  <div className="mi-rise" style={{ display: "flex", flexDirection: "column", gap: "18px", marginTop: "24px" }}>
                    {s.isDelivery && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,220px),1fr))", gap: "12px" }}>
                        {methods.map((m, i) => (
                          <button className="mi-option" key={i} onClick={m.onClick} style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "left", padding: "18px 20px", border: `1.5px solid ${m.bd}`, borderRadius: "22px", background: m.bg, cursor: "pointer", fontFamily: "var(--sans)", color: "#2B1326" }}>
                            <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                              <span style={{ fontFamily: "var(--serif)", fontSize: "19px" }}>
                                {m.title}
                              </span>
                              <span style={{ fontSize: "13px", color: "#E0177A" }}>
                                {m.price}
                              </span>
                            </span>
                            <span style={{ fontSize: "13px", color: "#5D3C54", lineHeight: "1.5" }}>
                              {m.sub}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {s.isPayment && (
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        {pays.map((m, i) => (
                          <button className="mi-option" key={i} onClick={m.onClick} style={{ display: "flex", alignItems: "center", gap: "14px", textAlign: "left", padding: "16px 20px", border: `1.5px solid ${m.bd}`, borderRadius: "20px", background: m.bg, cursor: "pointer", fontFamily: "var(--sans)", color: "#2B1326" }}>
                            <span style={{ flex: "0 0 auto", width: "20px", height: "20px", borderRadius: "50%", border: `1.5px solid ${m.dot}`, display: "grid", placeItems: "center" }}>
                              <span className="mi-dot" style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#E0177A", scale: m.fill === "transparent" ? "0" : "1" }}>
                              </span>
                            </span>
                            <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                              <span style={{ fontSize: "16px" }}>
                                {m.title}
                              </span>
                              <span style={{ fontSize: "13px", color: "#9C6E8E" }}>
                                {m.sub}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {s.hasFields && (
                      <div className="form-pair" style={{ display: "grid", gap: "14px" }}>
                        {s.fields.map((f, i) => (
                          <label key={i} style={{ gridColumn: f.span, display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                            <span style={{ display: "flex", justifyContent: "space-between", gap: "8px", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", color: "#5D3C54" }}>
                              {f.label}
                              <span style={{ letterSpacing: ".04em", textTransform: "none", color: "#C2334A" }}>
                                {f.err}
                              </span>
                            </span>
                            <input className="field" aria-invalid={!!f.err} type={f.type} inputMode={f.im} value={f.value} onChange={f.onChange} placeholder={f.ph} autoComplete={f.ac} style={{ width: "100%", padding: "15px 18px", border: `1px solid ${f.bd}`, borderRadius: "16px", background: "#FFFDFC", fontFamily: "var(--sans)", fontSize: "15px", color: "#2B1326", outline: "none" }} />
                          </label>
                        ))}
                      </div>
                    )}
                    <button className="hv-pink" disabled={busy} onClick={s.onNext} style={{ alignSelf: "flex-start", border: "none", background: s.btnBg, color: "#FFFDFC", padding: "17px 34px", borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase", cursor: "pointer", boxShadow: "0 14px 30px -14px rgba(224,23,122,.6)" }}>
                      {s.cta}
                    </button>
                    {s.isPayment && payErr && <span role="alert" style={{ fontSize: '14px', color: '#C2334A' }}>{payErr}</span>}
                  </div>
                )}
              </section>
            ))}
          </div>
          <aside className="checkout-aside" style={{ top: "24px", display: "flex", flexDirection: "column", gap: "16px", padding: "clamp(22px,3vw,34px)", background: "#FBF1F5", borderRadius: "32px", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: "-60px", bottom: "-60px", width: "180px", height: "180px", pointerEvents: "none", opacity: ".6" }}>
              <Flower dot="#B7A2E3" />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", position: "relative" }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: "26px" }}>
                Your bag
              </span>
              <Link className="tap" href="/cart" style={{ fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", color: "#E0177A" }}>
                Edit
              </Link>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", position: "relative" }}>
              {lines.map((l, i) => (
                <div key={i} style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                  <span style={{ position: "relative", flex: "0 0 auto", width: "64px", height: "78px", borderRadius: "14px", overflow: "visible" }}>
                    <Image src={l.img} alt={l.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", borderRadius: "14px", border: "1px solid #F0E3EB" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                    <span style={{ position: "absolute", right: "-7px", top: "-7px", minWidth: "22px", height: "22px", padding: "0 6px", borderRadius: "999px", background: "#E0177A", color: "#FFFDFC", fontSize: "11px", display: "grid", placeItems: "center" }}>
                      {l.qty}
                    </span>
                  </span>
                  <span style={{ flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "3px" }}>
                    <span style={{ fontFamily: "var(--serif)", fontSize: "16px", lineHeight: "1.25" }}>
                      {l.name}
                    </span>
                    <span style={{ fontSize: "12px", color: "#9C6E8E" }}>
                      {l.cat}
                    </span>
                  </span>
                  <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "16px", color: "#2B1326" }}>
                    {l.total}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "11px", fontSize: "15px", color: "#5D3C54", paddingTop: "16px", borderTop: "1px solid #EEDDE7", position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  Subtotal
                </span>
                <span>
                  {t.sub}
                </span>
              </div>
              {t.hasDisc && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#E0177A" }}>
                  <span>
                    Promo · {t.promo}
                  </span>
                  <span>
                    − {t.disc}
                  </span>
                </div>
              )}
              {t.hasGift && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>
                    Gift wrap
                  </span>
                  <span>
                    {t.gift}
                  </span>
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  {t.shipLabel}
                </span>
                <span>
                  {t.ship}
                </span>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: "14px", borderTop: "1px solid #EEDDE7", position: "relative" }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: "22px" }}>
                Total
              </span>
              <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "32px", color: "#E0177A" }}>
                <span key={t.total} className="mi-tick">{t.total}</span>
              </span>
            </div>
            <span style={{ fontSize: "12px", color: "#9C6E8E", lineHeight: "1.6", position: "relative" }}>
              Every piece is anti-tarnish finished and checked by hand before it’s packed.
            </span>
          </aside>
        </main>
      )}
    </>
  );
}
