'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Flower from '@/components/Flower';
import ProfileView from '@/components/ProfileView';
import { bagCount, setUser, useStore } from '@/lib/store';

const NEXT = { checkout: '/checkout', cart: '/cart' };
const RESEND = 60;

async function post(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  if (!res) return { error: 'Check your connection and try again.' };
  const data = await res.json().catch(() => ({}));
  return res.ok ? data : { error: data.error || 'Something went wrong. Please try again.', gone: res.status === 410 };
}

function SignIn({ toCheckout, onDone }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [wait, setWait] = useState(0);
  const codeInput = useRef(null);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  useEffect(() => {
    if (sent) codeInput.current?.focus();
  }, [sent]);

  const send = async (e) => {
    e?.preventDefault();
    if (busy) return;
    const to = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(to)) return setError('Please check your email address.');
    setBusy(true);
    setError('');
    const data = await post('/api/account/code', { email: to });
    setBusy(false);
    if (data.error) return setError(data.error);
    setCode('');
    setSent({ id: data.id, email: to });
    setWait(RESEND);
  };
  const verify = async (value) => {
    if (busy) return;
    if (value.length !== 6) return setError('Enter the 6-digit code.');
    setBusy(true);
    setError('');
    const data = await post('/api/account/session', { id: sent.id, code: value });
    if (!data.error) return onDone(data.user);
    setBusy(false);
    setError(data.error);
    setCode('');
    if (data.gone) setWait(0);
    codeInput.current?.focus();
  };
  const typeCode = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setCode(value);
    setError('');
    if (value.length === 6 && value !== code) verify(value);
  };

  return (
    <div className="otp">
      <div key={sent ? 'code' : 'email'} className="mi-rise">
        <span className="otp-script">{sent ? 'almost there,' : 'hello,'}</span>
        <h1>{sent ? 'Enter your code' : toCheckout ? 'Sign in to checkout' : 'Sign in'}</h1>
        <p>{sent ? <>We sent a 6-digit code to <b>{sent.email}</b>. It can take a minute. Please check spam too.</> : 'New or returning, just enter your email. We’ll send you a one-time code, so there’s no password.'}</p>
      </div>
      {sent ? (
        <form onSubmit={(e) => { e.preventDefault(); verify(code); }} noValidate>
          <label htmlFor="code">One-time code</label>
          <input ref={codeInput} id="code" className="field otp-code" type="text" inputMode="numeric" autoComplete="one-time-code" placeholder="000000" value={code} onChange={typeCode} readOnly={busy} aria-invalid={!!error} aria-describedby="otp-error" />
          <p id="otp-error" role="alert" className="otp-error">{error}</p>
          <button className="otp-main hv-dark" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
          <div className="otp-links">
            <button type="button" disabled={busy || wait > 0} onClick={send}>{wait ? `Send again in ${wait}s` : 'Send a new code'}</button>
            <button type="button" disabled={busy} onClick={() => { setSent(null); setError(''); setWait(0); }}>Change email</button>
          </div>
        </form>
      ) : (
        <form onSubmit={send} noValidate>
          <label htmlFor="email">Email</label>
          <input id="email" className="field" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} aria-invalid={!!error} aria-describedby="otp-error" />
          <p id="otp-error" role="alert" className="otp-error">{error}</p>
          <button className="otp-main hv-dark" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
        </form>
      )}
      <div className="otp-or">or</div>
      <Link className="otp-guest hv-outline" href={toCheckout ? '/checkout' : '/'}>{toCheckout ? 'Continue as guest' : 'Browse as guest'}</Link>
    </div>
  );
}

export default function AccountView({ next, tab }) {
  const store = useStore();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const nextUrl = Object.hasOwn(NEXT, next ?? '') ? NEXT[next] : null;
  const bag = bagCount(store);
  const done = (user) => {
    if (nextUrl) {
      setLeaving(true);
      router.push(nextUrl);
    }
    setUser(user);
  };

  if (store.user && !leaving) return <ProfileView tab={tab} />;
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
            welcome
          </span>
          <span style={{ fontFamily: "var(--serif)", fontSize: "clamp(30px,3vw,46px)", lineHeight: "1.08", maxWidth: "460px" }}>
            Gold that stays golden — and a shop that remembers you.
          </span>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "8px" }}>
            <span style={{ border: "1px solid rgba(255,253,252,.5)", borderRadius: "999px", padding: "9px 16px", fontSize: "11px", letterSpacing: ".2em", textTransform: "uppercase", background: "rgba(255,253,252,.12)", backdropFilter: "blur(6px)" }}>
              ✦ No password to remember
            </span>
            <span style={{ border: "1px solid rgba(255,253,252,.5)", borderRadius: "999px", padding: "9px 16px", fontSize: "11px", letterSpacing: ".2em", textTransform: "uppercase", background: "rgba(255,253,252,.12)", backdropFilter: "blur(6px)" }}>
              ✦ Order tracking
            </span>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", padding: "clamp(20px,3vw,40px) clamp(16px,4vw,60px)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
          <Link className="hv-pink-text tap" href="/" style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", color: "#5D3C54" }}>
            ← Back to shop
          </Link>
          <Link className="hv-outline" href="/cart" style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", border: "1px solid #E6D3DF", borderRadius: "999px", padding: "10px 16px", color: "#2B1326" }}>
            Bag · {bag}
          </Link>
        </div>
        <div style={{ flex: "1", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(36px,5vw,60px) 0" }}>
          <div style={{ width: "100%", maxWidth: "460px", display: "flex", flexDirection: "column", gap: "26px" }}>
            <SignIn toCheckout={next === 'checkout'} onDone={done} />
          </div>
        </div>
      </div>
    </div>
  );
}
