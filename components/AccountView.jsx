'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Flower from '@/components/Flower';
import { rs } from '@/lib/pricing';
import { bagCount, setUser, useStore } from '@/lib/store';

const NEXT = { checkout: '/checkout', cart: '/cart' };
const tab = (on) => ({ bg: on ? '#E0177A' : 'transparent', fg: on ? '#FFFDFC' : '#5D3C54', sh: on ? '0 8px 20px -8px rgba(224,23,122,.6)' : 'none' });

export default function AccountView({ initialMode, next }) {
  const store = useStore();
  const router = useRouter();
  const timer = useRef(null);
  const [mode, setMode] = useState(initialMode);
  const [F, setF] = useState({ name: '', phone: '', email: '', pass: '' });
  const [E, setE] = useState({});
  const [show, setShow] = useState(false);
  const [wa, setWa] = useState(true);
  const [msg, setMsg] = useState('');
  useEffect(() => () => clearTimeout(timer.current), []);

  const up = mode === 'signup';
  const isUp = up;
  const isIn = !up;
  const nextUrl = Object.hasOwn(NEXT, next ?? '') ? NEXT[next] : null;
  const user = store.user || {};
  const bag = bagCount(store);
  const set = (k) => (e) => {
    const v = e.target.value;
    setF((f) => ({ ...f, [k]: v }));
    setE((x) => ({ ...x, [k]: '' }));
  };
  const defs = up
    ? [['name', 'Full name', 'text', 'Aditi Sharma', 'name'], ['phone', 'Mobile number', 'tel', '+91 98765 43210', 'tel'], ['email', 'Email', 'email', 'you@example.com', 'email'], ['pass', 'Password', 'password', 'At least 8 characters', 'new-password']]
    : [['email', 'Email or mobile', 'text', 'you@example.com', 'username'], ['pass', 'Password', 'password', 'Your password', 'current-password']];
  const fields = defs.map(([k, label, type, ph, ac]) => ({
    label, ph, ac, value: F[k], onChange: set(k), err: E[k] || '', bd: E[k] ? '#E36A7E' : '#E6D3DF',
    isPass: k === 'pass', type: k === 'pass' && show ? 'text' : type, pr: k === 'pass' ? '76px' : '20px',
  }));
  const p = F.pass;
  const score = [p.length >= 8, /[a-z]/.test(p) && /[A-Z]/.test(p), /[\d\W_]/.test(p)].filter(Boolean).length;
  const barColor = ['#E36A7E', '#F2735F', '#E0177A'][Math.max(0, score - 1)];
  const strength = {
    bars: [0, 1, 2].map((i) => (i < score ? barColor : '#F0E3EB')),
    label: p ? ['Too short', 'Getting there', 'Good', 'Strong ✦'][score] : 'Use 8+ characters with a mix of letters and numbers',
  };

  const submit = (e) => {
    e.preventDefault();
    const bad = {};
    const phone = F.phone.replace(/\D/g, '').slice(-10);
    const isEmail = /^\S+@\S+\.\S+$/.test(F.email);
    if (up) {
      if (F.name.trim().length < 2) bad.name = 'Add your name';
      if (phone.length !== 10) bad.phone = '10-digit number';
      if (!isEmail) bad.email = 'Check your email';
      if (p.length < 8) bad.pass = 'Min 8 characters';
    } else {
      if (!isEmail && F.email.replace(/\D/g, '').length < 10) bad.email = 'Email or 10-digit mobile';
      if (p.length < 6) bad.pass = 'Check your password';
    }
    if (Object.keys(bad).length) {
      setE(bad);
      setMsg('');
      return;
    }
    const name = up ? F.name.trim() : (F.email.split('@')[0].replace(/[._\d]+/g, ' ').trim() || 'Friend').replace(/\b\w/g, (c) => c.toUpperCase());
    const byMail = F.email.includes('@');
    setUser({ name, email: byMail ? F.email : '', phone: up ? '+91 ' + phone : byMail ? '' : '+91 ' + F.email.replace(/\D/g, '').slice(-10) });
    if (nextUrl) {
      setMsg((up ? 'Welcome, ' : 'Welcome back, ') + name.split(' ')[0] + ' ✦ taking you onward…');
      timer.current = setTimeout(() => router.push(nextUrl), 900);
    } else setMsg('');
  };

  const go = (m) => () => {
    setMode(m);
    setE({});
    setMsg('');
  };
  const toSignin = go('signin');
  const toSignup = go('signup');
  const switchMode = go(up ? 'signin' : 'signup');
  const tabIn = tab(!up);
  const tabUp = tab(up);
  const signOut = () => setUser(null);
  const togglePass = () => setShow((s) => !s);
  const passLabel = show ? 'Hide' : 'Show';
  const toggleWa = () => setWa((w) => !w);
  const forgot = () => setMsg(F.email ? 'A reset link is on its way to ' + F.email : 'Enter your email above and we’ll send a reset link');
  const showProfile = !!store.user && !msg;
  const showForm = !showProfile;
  const orders = store.orders.map((o) => ({ no: o.no, meta: o.date + ' · ' + o.count + (o.count === 1 ? ' piece' : ' pieces') + ' · ' + (o.method === 'pickup' ? 'Store pickup' : 'Home delivery'), total: rs(o.total), status: o.method === 'pickup' ? 'Ready for pickup' : 'Packed' }));
  const noOrders = !orders.length;
  const toCheckout = next === 'checkout';
  const art = up ? { script: 'join the glow', title: 'Members hear about new drops first.' } : { script: 'welcome back', title: 'Gold that stays golden — and a bag that remembers you.' };
  const head = up
    ? { script: 'hello,', title: 'Create your account', sub: 'Save your bag, track orders and get first look at every new drop.' }
    : toCheckout
      ? { script: 'almost there,', title: 'Sign in to checkout', sub: 'Your bag is saved. Sign in for faster checkout and order tracking.' }
      : { script: 'welcome back,', title: 'Sign in', sub: 'Good to see you again. Your bag and wishlist are right where you left them.' };
  const cta = up ? 'Create account' : 'Sign in';
  const guestHref = toCheckout ? '/checkout' : '/';
  const guestLabel = toCheckout ? 'Continue as guest' : 'Browse as guest';
  const switchText = up ? 'Already have an account?' : 'New to K·POP?';
  const switchLink = up ? 'Sign in' : 'Create an account';

  return (
    <div className="auth-grid" style={{ minHeight: "100vh", display: "grid", padding: "12px", gap: "12px" }}>
      <div className="auth-art" style={{ position: "relative", borderRadius: "32px", overflow: "hidden", minHeight: "calc(100vh - 24px)" }}>
        <Image src="/media/petal-studs.jpg" alt="Floral earrings among anthuriums" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", objectFit: "cover" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
        <div style={{ position: "absolute", inset: "0", background: "linear-gradient(180deg,rgba(196,18,104,.15) 30%,rgba(140,10,80,.78) 100%)" }}>
        </div>
        <div style={{ position: "absolute", right: "-70px", top: "-70px", width: "260px", height: "260px", pointerEvents: "none", opacity: ".8" }}>
          <Flower petals={9} colors={['#FFFDFC', '#FFD3CA']} />
        </div>
        <Link href="/" style={{ position: "absolute", left: "36px", top: "32px", display: "flex", flexDirection: "column", alignItems: "flex-start", color: "#FFFDFC", lineHeight: "1" }}>
          <span style={{ fontFamily: "var(--display)", fontWeight: "700", fontSize: "24px", letterSpacing: ".12em" }}>
            K·POP
          </span>
          <span style={{ fontFamily: "var(--script)", fontSize: "21px", marginTop: "-3px", color: "#FFE1DA" }}>
            & Trendy
          </span>
        </Link>
        <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", padding: "clamp(30px,4vw,56px)", color: "#FFFDFC", display: "flex", flexDirection: "column", gap: "14px" }}>
          <span style={{ fontFamily: "var(--script)", fontSize: "clamp(44px,4.6vw,72px)", lineHeight: "1", color: "#FFE1DA" }}>
            {art.script}
          </span>
          <span style={{ fontFamily: "var(--serif)", fontSize: "clamp(30px,3vw,46px)", lineHeight: "1.08", maxWidth: "460px" }}>
            {art.title}
          </span>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "8px" }}>
            <span style={{ border: "1px solid rgba(255,253,252,.5)", borderRadius: "999px", padding: "9px 16px", fontSize: "11px", letterSpacing: ".2em", textTransform: "uppercase", background: "rgba(255,253,252,.12)", backdropFilter: "blur(6px)" }}>
              ✦ Early access to drops
            </span>
            <span style={{ border: "1px solid rgba(255,253,252,.5)", borderRadius: "999px", padding: "9px 16px", fontSize: "11px", letterSpacing: ".2em", textTransform: "uppercase", background: "rgba(255,253,252,.12)", backdropFilter: "blur(6px)" }}>
              ✦ Order tracking
            </span>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", padding: "clamp(20px,3vw,40px) clamp(16px,4vw,60px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <Link className="hv-pink-text" href="/" style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", color: "#5D3C54" }}>
            ← Back to shop
          </Link>
          <Link className="hv-outline" href="/cart" style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", border: "1px solid #E6D3DF", borderRadius: "999px", padding: "10px 16px", color: "#2B1326" }}>
            Bag · {bag}
          </Link>
        </div>
        <div style={{ flex: "1", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(36px,5vw,60px) 0" }}>
          <div style={{ width: "100%", maxWidth: "460px", display: "flex", flexDirection: "column", gap: "26px" }}>
            {showProfile && (
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontFamily: "var(--script)", fontSize: "56px", color: "#E0177A", lineHeight: ".95" }}>
                    hello again,
                  </span>
                  <h1 style={{ margin: "0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(42px,4.6vw,60px)", lineHeight: "1.02", letterSpacing: "-.02em" }}>
                    {user.name}
                  </h1>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "20px 24px", background: "#FBF1F5", borderRadius: "24px", fontSize: "15px", color: "#5D3C54" }}>
                  <span>
                    {user.email}
                  </span>
                  <span>
                    {user.phone}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <span style={{ fontFamily: "var(--display)", fontSize: "11px", letterSpacing: ".3em", color: "#9C6E8E" }}>
                    Your orders
                  </span>
                  {noOrders && (
                    <span style={{ fontSize: "15px", fontWeight: "300", color: "#5D3C54" }}>
                      No orders yet — your first sparkle is a tap away.
                    </span>
                  )}
                  {orders.map((o, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "14px", padding: "16px 20px", border: "1px solid #F0E3EB", borderRadius: "20px" }}>
                      <span style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                        <span style={{ fontFamily: "var(--serif)", fontSize: "18px" }}>
                          {o.no}
                        </span>
                        <span style={{ fontSize: "12px", color: "#9C6E8E" }}>
                          {o.meta}
                        </span>
                      </span>
                      <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "5px" }}>
                        <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "18px", color: "#E0177A" }}>
                          {o.total}
                        </span>
                        <span style={{ fontSize: "10px", letterSpacing: ".2em", textTransform: "uppercase", background: "#F3EEFB", color: "#7A5BC4", padding: "5px 10px", borderRadius: "999px" }}>
                          {o.status}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                  <Link className="hv-dark" href="/#new" style={{ flex: "1", textAlign: "center", background: "#E0177A", color: "#FFFDFC", padding: "17px 24px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase" }}>
                    Continue shopping
                  </Link>
                  <button className="hv-dark" onClick={signOut} style={{ border: "1px solid #2B1326", background: "transparent", color: "#2B1326", padding: "16px 24px", borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase", cursor: "pointer" }}>
                    Sign out
                  </button>
                </div>
              </div>
            )}
            {showForm && (
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", padding: "6px", background: "#FBF1F5", borderRadius: "999px" }}>
                  <button onClick={toSignin} style={{ border: "none", padding: "13px", borderRadius: "999px", background: tabIn.bg, color: tabIn.fg, boxShadow: tabIn.sh, fontFamily: "var(--sans)", fontSize: "12px", letterSpacing: ".2em", textTransform: "uppercase", cursor: "pointer" }}>
                    Sign in
                  </button>
                  <button onClick={toSignup} style={{ border: "none", padding: "13px", borderRadius: "999px", background: tabUp.bg, color: tabUp.fg, boxShadow: tabUp.sh, fontFamily: "var(--sans)", fontSize: "12px", letterSpacing: ".2em", textTransform: "uppercase", cursor: "pointer" }}>
                    Create account
                  </button>
                </div>
                <div key={head.title} className="mi-rise" style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontFamily: "var(--script)", fontSize: "clamp(46px,5vw,60px)", color: "#E0177A", lineHeight: ".95" }}>
                    {head.script}
                  </span>
                  <h1 style={{ margin: "0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(38px,4.2vw,54px)", lineHeight: "1.02", letterSpacing: "-.02em" }}>
                    {head.title}
                  </h1>
                  <p style={{ margin: "14px 0 0", fontSize: "15px", lineHeight: "1.7", fontWeight: "300", color: "#5D3C54", textWrap: "pretty" }}>
                    {head.sub}
                  </p>
                </div>
                <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "16px" }} noValidate>
                  {fields.map((f, i) => (
                    <label key={i} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <span style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", color: "#5D3C54" }}>
                        {f.label}
                        <span style={{ letterSpacing: ".04em", textTransform: "none", color: "#C2334A" }}>
                          {f.err}
                        </span>
                      </span>
                      <span style={{ position: "relative", display: "block" }}>
                        <input className="field" aria-invalid={!!f.err} type={f.type} value={f.value} onChange={f.onChange} placeholder={f.ph} autoComplete={f.ac} style={{ width: "100%", padding: "16px 20px", paddingRight: f.pr, border: `1px solid ${f.bd}`, borderRadius: "16px", background: "#FFFDFC", fontFamily: "var(--sans)", fontSize: "15px", color: "#2B1326", outline: "none" }} />
                        {f.isPass && (
                          <button type="button" onClick={togglePass} style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", border: "none", background: "transparent", padding: "10px 12px", fontFamily: "var(--sans)", fontSize: "11px", letterSpacing: ".18em", textTransform: "uppercase", color: "#E0177A", cursor: "pointer" }}>
                            {passLabel}
                          </button>
                        )}
                      </span>
                    </label>
                  ))}
                  {isUp && (
                    <>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "6px" }}>
                        {strength.bars.map((b, i) => (
                          <span key={i} style={{ height: "4px", borderRadius: "4px", background: b, transition: "background .3s" }}>
                          </span>
                        ))}
                      </div>
                      <span style={{ fontSize: "12px", color: "#9C6E8E" }}>
                        {strength.label}
                      </span>
                    </div>
                    <label style={{ display: "flex", gap: "12px", alignItems: "flex-start", cursor: "pointer", fontSize: "14px", lineHeight: "1.5", color: "#5D3C54" }}>
                      <input type="checkbox" checked={wa} onChange={toggleWa} style={{ width: "18px", height: "18px", margin: "2px 0 0", accentColor: "#E0177A" }} />
                      <span>
                        Send me new arrivals and offers on WhatsApp
                      </span>
                    </label>
                    </>
                  )}
                  {isIn && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", fontSize: "14px", color: "#5D3C54" }}>
                      <label style={{ display: "flex", gap: "10px", alignItems: "center", cursor: "pointer" }}>
                        <input type="checkbox" defaultChecked style={{ width: "18px", height: "18px", margin: "0", accentColor: "#E0177A" }} />
                        Remember me
                      </label>
                      <button type="button" onClick={forgot} style={{ border: "none", background: "transparent", padding: "0", fontFamily: "var(--sans)", fontSize: "14px", color: "#E0177A", cursor: "pointer" }}>
                        Forgot password?
                      </button>
                    </div>
                  )}
                  <button className="hv-dark" type="submit" style={{ marginTop: "8px", border: "none", background: "#E0177A", color: "#FFFDFC", padding: "19px", borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "12px", letterSpacing: ".26em", textTransform: "uppercase", cursor: "pointer", boxShadow: "0 14px 30px -14px rgba(224,23,122,.7)" }}>
                    {cta}
                  </button>
                  {msg && (
                    <span key={msg} className="mi-rise" style={{ textAlign: "center", fontSize: "14px", color: "#7A5BC4", background: "#F3EEFB", borderRadius: "14px", padding: "12px 16px" }}>
                      {msg}
                    </span>
                  )}
                </form>
                <div style={{ display: "flex", alignItems: "center", gap: "14px", fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", color: "#9C6E8E" }}>
                  <span style={{ flex: "1", height: "1px", background: "#F0E3EB" }}>
                  </span>
                  or
                  <span style={{ flex: "1", height: "1px", background: "#F0E3EB" }}>
                  </span>
                </div>
                <Link className="hv-outline" href={guestHref} style={{ textAlign: "center", border: "1px solid #E6D3DF", borderRadius: "999px", padding: "16px", fontSize: "12px", letterSpacing: ".22em", textTransform: "uppercase", color: "#2B1326" }}>
                  {guestLabel}
                </Link>
                <span style={{ textAlign: "center", fontSize: "14px", color: "#5D3C54" }}>
                  {switchText}{' '}
                  <button onClick={switchMode} style={{ border: "none", background: "transparent", padding: "0", fontFamily: "var(--sans)", fontSize: "14px", color: "#E0177A", cursor: "pointer", borderBottom: "1px solid #E0177A" }}>
                    {switchLink}
                  </button>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
