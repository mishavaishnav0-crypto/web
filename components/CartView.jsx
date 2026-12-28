'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import Flower from '@/components/Flower';
import { products } from '@/lib/catalog';
import { FREE_DELIVERY_FROM, promoRate, rs, totals } from '@/lib/pricing';
import { addToCart, setExtras, setQty, useStore } from '@/lib/store';

export default function CartView() {
  const store = useStore();
  const [codeInput, setCodeInput] = useState(null);
  const [msg, setMsg] = useState('');
  const [leaving, setLeaving] = useState(null);

  // Lets the row slide out before it is removed.
  const remove = (id) => {
    setLeaving(id);
    setTimeout(() => {
      setQty(id, 0);
      setLeaving((x) => (x === id ? null : x));
    }, 200);
  };

  const { extras: ex, user } = store;
  const sums = totals(store.cart, ex, 'home');
  const code = codeInput ?? ex.promo ?? '';
  const applyCode = () => {
    const c = code.trim().toUpperCase();
    if (!c) {
      setExtras({ promo: '' });
      setMsg('');
    } else if (promoRate(c)) {
      setExtras({ promo: c });
      setCodeInput(c);
      setMsg(c + ' applied — ' + Math.round(promoRate(c) * 100) + '% off ✦');
    } else setMsg('That code didn’t work. Try GLOW10.');
  };
  const onCode = (e) => {
    setCodeInput(e.target.value);
    setMsg('');
  };
  const onCodeKey = (e) => {
    if (e.key === 'Enter') applyCode();
  };
  const codeOk = !!promoRate(ex.promo) && (codeInput == null || codeInput.toUpperCase() === ex.promo);
  const codeBad = msg.startsWith('That');
  const codeMsg = msg || (codeOk ? ex.promo + ' applied ✦' : 'Try GLOW10 for 10% off your first order');
  const codeFg = codeBad ? '#C2334A' : codeOk ? '#E0177A' : '#9C6E8E';
  const codeBd = codeBad ? '#E36A7E' : '#E6D3DF';

  const net = sums.sub - sums.disc;
  const left = Math.max(0, FREE_DELIVERY_FROM - net);
  const shipMsg = left ? 'Add ' + rs(left) + ' more for free delivery' : 'You’ve unlocked free delivery ✦';
  const shipPct = Math.min(100, (net / FREE_DELIVERY_FROM) * 100).toFixed(0) + '%';
  const hasItems = sums.lines.length > 0;
  const empty = store.ready && !hasItems;
  const countLabel = sums.count ? sums.count + (sums.count === 1 ? ' piece' : ' pieces') : empty ? 'empty for now' : '';
  const lines = sums.lines.map((l) => ({ ...l, each: rs(l.price), total: rs(l.price * l.qty), inc: () => setQty(l.id, l.qty + 1), dec: () => (l.qty > 1 ? setQty(l.id, l.qty - 1) : remove(l.id)), remove: () => remove(l.id) }));
  const gift = !!ex.gift;
  const toggleGift = () => setExtras({ gift: !gift });
  const note = ex.note || '';
  const onNote = (e) => setExtras({ note: e.target.value });
  const t = { sub: rs(sums.sub), disc: rs(sums.disc), hasDisc: sums.disc > 0, promo: sums.promo, gift: rs(sums.gift), ship: sums.ship ? rs(sums.ship) : 'Free', total: rs(sums.total) };
  const guest = !user;
  const checkoutHref = user ? '/checkout' : '/account?mode=signin&next=checkout';
  const checkoutLabel = user ? 'Checkout · ' + t.total : 'Sign in to checkout';
  const inBag = new Set(lines.map((l) => l.id));
  const extras = products.filter((p) => p.price <= 150 && !inBag.has(p.id)).slice(0, 5).map((p) => ({ ...p, price: rs(p.price), onAdd: () => addToCart(p.id) }));

  return (
    <main style={{ maxWidth: "1340px", margin: "0 auto", padding: "clamp(40px,5vw,70px) 5vw 0", position: "relative" }}>
      <div style={{ position: "absolute", right: "2vw", top: "10px", width: "150px", height: "150px", pointerEvents: "none", opacity: ".8" }}>
        <Flower colors={['#E0177A', '#B7A2E3']} dot="#F2735F" />
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: "18px", flexWrap: "wrap", marginBottom: "clamp(30px,4vw,50px)", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: "var(--script)", fontSize: "clamp(52px,6vw,90px)", color: "#E0177A", lineHeight: ".9" }}>
            your
          </span>
          <h1 style={{ margin: "-.2em 0 0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(56px,6.4vw,104px)", lineHeight: "1", letterSpacing: "-.02em" }}>
            Bag
          </h1>
        </div>
        <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "20px", color: "#9C6E8E", paddingBottom: "14px" }}>
          {countLabel}
        </span>
      </div>
      {empty && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "22px", padding: "clamp(60px,8vw,110px) 24px", background: "#FBF1F5", borderRadius: "32px", position: "relative", overflow: "hidden" }}>
          <div style={{ width: "120px", height: "120px" }}>
            <Flower petals={9} colors={['#E0177A', '#B7A2E3']} dot="#F2735F" />
          </div>
          <span style={{ fontFamily: "var(--serif)", fontSize: "clamp(30px,3.4vw,46px)", lineHeight: "1.1" }}>
            Your bag is waiting
            <br />
            <em style={{ color: "#E0177A" }}>
              to sparkle
            </em>
          </span>
          <span style={{ fontSize: "16px", fontWeight: "300", color: "#5D3C54", maxWidth: "380px", lineHeight: "1.7" }}>
            Start with this week’s new arrivals — every piece carries our anti-tarnish finish.
          </span>
          <Link className="hv-dark" href="/#new" style={{ background: "#E0177A", color: "#FFFDFC", padding: "18px 34px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".26em", textTransform: "uppercase" }}>
            Shop new arrivals
          </Link>
        </div>
      )}
      {hasItems && (
        <>
        <div className="cart-grid" style={{ display: "grid", gap: "clamp(28px,4vw,56px)", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "20px 24px", background: "#F3EEFB", borderRadius: "24px" }}>
              <span style={{ fontSize: "14px", color: "#5D3C54" }}>
                <span key={shipMsg} className="mi-tick">{shipMsg}</span>
              </span>
              <div style={{ height: "6px", borderRadius: "6px", background: "#FFFDFC", overflow: "hidden" }}>
                <div style={{ height: "100%", width: shipPct, background: "linear-gradient(90deg,#B7A2E3,#E0177A)", borderRadius: "6px", transition: "width .4s" }}>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid #F0E3EB" }}>
              {lines.map((l) => (
                <div key={l.id} className={leaving === l.id ? 'mi-leave' : 'mi-rise'} style={{ display: "grid", gridTemplateColumns: "clamp(96px,12vw,130px) minmax(0,1fr)", gap: "clamp(16px,2vw,26px)", padding: "22px 0", borderBottom: "1px solid #F0E3EB", alignItems: "center" }}>
                  <Link href={l.href} style={{ display: "block", aspectRatio: "4/5", borderRadius: "20px", overflow: "hidden", background: "#F8EEF2", border: "1px solid #F0E3EB" }}>
                    <Image src={l.img} alt={l.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                  </Link>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", minWidth: "0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", alignItems: "flex-start", flexWrap: "wrap" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "5px", minWidth: "0" }}>
                        <span style={{ fontSize: "10.5px", letterSpacing: ".24em", textTransform: "uppercase", color: "#8E6FC9" }}>
                          {l.cat}
                        </span>
                        <Link className="hv-pink-text" href={l.href} style={{ fontFamily: "var(--serif)", fontSize: "clamp(18px,1.8vw,22px)", lineHeight: "1.2", color: "#2B1326" }}>
                          {l.name}
                        </Link>
                        <span style={{ fontSize: "13px", color: "#9C6E8E" }}>
                          {l.each} each
                        </span>
                      </div>
                      <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "21px", color: "#E0177A" }}>
                        <span key={l.total} className="mi-tick">{l.total}</span>
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                      <div style={{ display: "flex", alignItems: "center", border: "1px solid #E6D3DF", borderRadius: "999px", padding: "3px" }}>
                        <button className="hv-blush" onClick={l.dec} aria-label={'Decrease ' + l.name} style={{ width: "38px", height: "38px", border: "none", borderRadius: "50%", background: "transparent", color: "#2B1326", fontSize: "16px", cursor: "pointer" }}>
                          −
                        </button>
                        <span style={{ minWidth: "28px", textAlign: "center", fontFamily: "var(--serif)", fontSize: "18px" }}>
                          <span key={l.qty} className="mi-tick">{l.qty}</span>
                        </span>
                        <button className="hv-blush" onClick={l.inc} aria-label={'Increase ' + l.name} style={{ width: "38px", height: "38px", border: "none", borderRadius: "50%", background: "transparent", color: "#2B1326", fontSize: "16px", cursor: "pointer" }}>
                          +
                        </button>
                      </div>
                      <button className="hv-pink-text tap" onClick={l.remove} style={{ border: "none", background: "transparent", padding: "8px 0", fontFamily: "var(--sans)", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", color: "#9C6E8E", cursor: "pointer", borderBottom: "1px solid #E6D3DF" }}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", padding: "22px 24px", border: "1px solid #F0E3EB", borderRadius: "24px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "16px", cursor: "pointer" }}>
                <input type="checkbox" checked={gift} onChange={toggleGift} style={{ width: "20px", height: "20px", accentColor: "#E0177A", margin: "0" }} />
                <span style={{ display: "flex", flexDirection: "column", gap: "2px", flex: "1" }}>
                  <span style={{ fontFamily: "var(--serif)", fontSize: "19px" }}>
                    Make it a gift{' '}
                    <span style={{ fontFamily: "var(--script)", color: "#F2735F", fontSize: "24px" }}>
                      with love
                    </span>
                  </span>
                  <span style={{ fontSize: "13px", color: "#9C6E8E" }}>
                    Pink box, ribbon and a handwritten note · ₹ 29
                  </span>
                </span>
              </label>
              {gift && (
                <textarea aria-label="Gift note" maxLength={250} className="field mi-rise" value={note} onChange={onNote} placeholder="Write your note — we’ll handwrite it for you" rows="2" style={{ width: "100%", resize: "vertical", padding: "14px 18px", border: "1px solid #E6D3DF", borderRadius: "16px", fontFamily: "var(--sans)", fontSize: "15px", color: "#2B1326", background: "#FFFDFC", outline: "none" }}>
                </textarea>
              )}
            </div>
          </div>
          <aside className="sticky-aside" style={{ top: "110px", display: "flex", flexDirection: "column", gap: "18px", padding: "clamp(24px,3vw,36px)", background: "#FBF1F5", borderRadius: "32px" }}>
            <span style={{ fontFamily: "var(--serif)", fontSize: "28px" }}>
              Order summary
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <input className="field" value={code} onChange={onCode} onKeyDown={onCodeKey} placeholder="Promo code" aria-label="Promo code" aria-invalid={codeBad} style={{ flex: "1", minWidth: "0", padding: "14px 18px", border: `1px solid ${codeBd}`, borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "14px", letterSpacing: ".08em", textTransform: "uppercase", color: "#2B1326", background: "#FFFDFC", outline: "none" }} />
              <button className="hv-pink" onClick={applyCode} style={{ border: "none", background: "#2B1326", color: "#FFFDFC", padding: "0 22px", borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", cursor: "pointer" }}>
                Apply
              </button>
            </div>
            <span style={{ fontSize: "13px", color: codeFg, marginTop: "-6px" }}>
              <span key={codeMsg} className="mi-tick">{codeMsg}</span>
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "15px", color: "#5D3C54", paddingTop: "6px", borderTop: "1px solid #EEDDE7" }}>
              <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "12px" }}>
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
              {gift && (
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
                  Delivery
                </span>
                <span>
                  {t.ship}
                </span>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: "16px", borderTop: "1px solid #EEDDE7" }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: "22px" }}>
                Total
              </span>
              <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "32px", color: "#E0177A" }}>
                <span key={t.total} className="mi-tick">{t.total}</span>
              </span>
            </div>
            <Link className="hv-dark" href={checkoutHref} style={{ display: "block", textAlign: "center", background: "#E0177A", color: "#FFFDFC", padding: "19px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".26em", textTransform: "uppercase", boxShadow: "0 14px 30px -14px rgba(224,23,122,.7)" }}>
              {checkoutLabel}
            </Link>
            {guest && (
              <Link className="hv-pink-text" href="/checkout" style={{ textAlign: "center", fontSize: "12px", letterSpacing: ".2em", textTransform: "uppercase", color: "#5D3C54" }}>
                or continue as guest
              </Link>
            )}
            <span style={{ textAlign: "center", fontSize: "12px", color: "#9C6E8E", lineHeight: "1.6" }}>
              UPI · Cards · Cash on delivery · Pay at store
            </span>
          </aside>
        </div>
        <section style={{ marginTop: "clamp(70px,8vw,110px)" }}>
          <div style={{ display: "flex", flexDirection: "column", marginBottom: "28px" }}>
            <span style={{ fontFamily: "var(--display)", fontSize: "12px", letterSpacing: ".34em", color: "#9C6E8E" }}>
              Under ₹ 150
            </span>
            <h2 style={{ margin: "8px 0 0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(34px,3.6vw,54px)", lineHeight: "1" }}>
              A little{' '}
              <span style={{ fontFamily: "var(--script)", color: "#E0177A", fontSize: "1.2em" }}>
                something
              </span>
              {' '}extra
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,200px),1fr))", gap: "18px" }}>
            {extras.map((r, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: "12px", padding: "10px 10px 16px", border: "1px solid #F0E3EB", borderRadius: "26px" }}>
                <Link href={r.href} style={{ display: "block", aspectRatio: "1", borderRadius: "18px", overflow: "hidden", background: "#F8EEF2" }}>
                  <Image src={r.img} alt={r.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                </Link>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "center", padding: "0 6px" }}>
                  <span style={{ display: "flex", flexDirection: "column", gap: "3px", minWidth: "0" }}>
                    <span style={{ fontFamily: "var(--serif)", fontSize: "16px", lineHeight: "1.2" }}>
                      {r.name}
                    </span>
                    <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "15px", color: "#E0177A" }}>
                      {r.price}
                    </span>
                  </span>
                  <button className="hv-pink" onClick={r.onAdd} aria-label={'Add ' + r.name} style={{ flex: "0 0 auto", width: "40px", height: "40px", borderRadius: "50%", border: "1px solid #2B1326", background: "transparent", color: "#2B1326", fontSize: "18px", cursor: "pointer" }}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
        </>
      )}
    </main>
  );
}
