'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Flower from '@/components/Flower';
import Toast from '@/components/Toast';
import { CATEGORIES, byId, inCat, products } from '@/lib/catalog';
import { DELIVERY_TIME } from '@/lib/site';
import { FREE_DELIVERY_FROM, rs } from '@/lib/pricing';
import { addToCart, toggleLike, useStore } from '@/lib/store';
import { useToast } from '@/lib/useToast';

const VIEWS = [{ label: 'Full view', s: 1, o: '50% 50%' }, { label: 'Close-up', s: 1.7, o: '50% 45%' }, { label: 'Detail', s: 2.5, o: '50% 62%' }];
const NUMS = ['I', 'II', 'III', 'IV', 'V'];
const card = (x) => ({ ...x, price: rs(x.price) });

export default function ProductView({ id }) {
  const store = useStore();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [viewIndex, setViewIndex] = useState(0);
  const [zoom, setZoom] = useState(null);
  const [open, setOpen] = useState(0);
  const [toast, showToast] = useToast(3200);

  const p = byId(id);
  const sib = inCat(p.ci);
  const si = sib.findIndex((x) => x.id === p.id);
  const view = VIEWS[viewIndex];
  const pos = String(si + 1).padStart(2, '0') + ' of ' + String(sib.length).padStart(2, '0');
  const price = rs(p.price);
  const lineTotal = rs(p.price * qty);
  const catLower = p.cat.toLowerCase();
  const shipNote = p.price * qty >= FREE_DELIVERY_FROM ? 'Free on this order' : 'Free over ₹499';
  const heart = store.liked[p.id] ? '♥' : '♡';
  const zs = zoom ? 2.2 : view.s;
  const zo = zoom || view.o;
  const onZoom = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom(((e.clientX - r.left) / r.width * 100).toFixed(1) + '% ' + ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  };
  const offZoom = () => setZoom(null);
  const views = VIEWS.map((v, i) => ({ ...v, bd: i === viewIndex ? '#E0177A' : '#F0E3EB', fg: i === viewIndex ? '#E0177A' : '#9C6E8E', onClick: () => setViewIndex(i) }));
  const dec = () => setQty((q) => Math.max(1, q - 1));
  const inc = () => setQty((q) => Math.min(9, q + 1));
  const add = () => {
    addToCart(p.id, qty);
    showToast(qty + ' × ' + p.name + ' added');
  };
  const buy = () => {
    addToCart(p.id, qty);
    router.push('/checkout');
  };
  const like = () => toggleLike(p.id);
  const acc = [
    ['Details', p.details + '. Each piece is hand-picked in Udaipur and checked before it leaves the store.'],
    ['Anti-tarnish care', 'Keep it away from perfume, sanitiser and water to keep the glow longer. Wipe gently with a soft dry cloth and store it in its pouch.'],
    ['Delivery & returns', 'Free delivery on bags of ₹499 or more, otherwise ₹49. Pick up free from our Shaktinagar store. No returns or exchanges for a change of mind. If your piece arrives damaged or wrong, tell us within 48 hours for a free replacement or refund.'],
  ].map(([title, body], i) => ({ title, body, open: open === i, onClick: () => setOpen(open === i ? -1 : i) }));
  const look = CATEGORIES.map((_, c) => c).filter((c) => c !== p.ci).map((c) => {
    const l = inCat(c);
    return card(l[(p.i * 3 + c) % l.length]);
  });
  const more = sib.filter((x) => x.id !== p.id).map(card);
  const browse = CATEGORIES.map((c, ci) => {
    const here = ci === p.ci;
    const cover = byId(c.cover);
    return { label: c.name, num: NUMS[ci], img: cover.img, href: here ? sib[(si + 1) % sib.length].href : cover.href, meta: here ? 'You’re here · next →' : inCat(ci).length + ' styles →', bd: here ? '#E0177A' : '#F0E3EB', bg: here ? '#FBF1F5' : '#FFFDFC' };
  });
  const prev = products[(p.i - 1 + products.length) % products.length];
  const next = products[(p.i + 1) % products.length];

  return (
    <>
      <main style={{ maxWidth: "1340px", margin: "0 auto", padding: "28px 5vw 0" }}>
        <div className="crumbs" style={{ display: "flex", gap: "10px", flexWrap: "wrap", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", color: "#9C6E8E", marginBottom: "28px" }}>
          <Link href="/" style={{ color: "#9C6E8E" }}>
            Home
          </Link>
          <span>
            /
          </span>
          <Link href="/#collections" style={{ color: "#9C6E8E" }}>
            {p.cat}
          </Link>
          <span>
            /
          </span>
          <span style={{ color: "#2B1326" }}>
            {p.name}
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", gap: "clamp(32px,5vw,80px)", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", position: "relative" }}>
            <div style={{ position: "absolute", left: "-70px", top: "-50px", width: "190px", height: "190px", pointerEvents: "none", opacity: ".8" }}>
              <Flower />
            </div>
            <div style={{ position: "relative", padding: "10px", border: "1px solid #E6D3DF", borderRadius: "36px", background: "#FFFDFC" }}>
              <div onMouseMove={onZoom} onMouseLeave={offZoom} style={{ position: "relative", aspectRatio: "4/5", borderRadius: "28px", overflow: "hidden", background: "#F8EEF2", cursor: "zoom-in", outline: "1px solid #F3E4EC", outlineOffset: "-8px" }}>
                <Image src={p.img} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transform: `scale(${zs})`, transformOrigin: zo, transition: "transform .35s ease" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                <span style={{ position: "absolute", left: "18px", top: "18px", fontSize: "10px", letterSpacing: ".24em", textTransform: "uppercase", color: "#FFFDFC", background: "#E0177A", padding: "8px 13px", borderRadius: "999px", pointerEvents: "none" }}>
                  Anti-tarnish
                </span>
                <span style={{ position: "absolute", right: "18px", bottom: "18px", fontSize: "10px", letterSpacing: ".2em", textTransform: "uppercase", color: "#2B1326", background: "rgba(255,253,252,.85)", backdropFilter: "blur(6px)", padding: "8px 13px", borderRadius: "999px", pointerEvents: "none" }}>
                  Hover to zoom
                </span>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: "12px" }}>
              {views.map((v, i) => (
                <button className="mi-option" key={i} onClick={v.onClick} style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "center", padding: "6px 6px 10px", border: `1px solid ${v.bd}`, borderRadius: "22px", background: "#FFFDFC", cursor: "pointer", fontFamily: "var(--sans)" }}>
                  <span style={{ display: "block", width: "100%", aspectRatio: "1", borderRadius: "16px", overflow: "hidden", background: "#F8EEF2" }}>
                    <Image src={p.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transform: `scale(${v.s})`, transformOrigin: v.o }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                  </span>
                  <span style={{ fontSize: "10px", letterSpacing: ".22em", textTransform: "uppercase", color: v.fg }}>
                    {v.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "24px", paddingTop: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
              <span style={{ fontSize: "11px", letterSpacing: ".28em", textTransform: "uppercase", color: "#8E6FC9" }}>
                {p.cat}
              </span>
              <span style={{ width: "30px", height: "1px", background: "#D9C7E8" }}>
              </span>
              <span style={{ fontFamily: "var(--display)", fontSize: "11px", letterSpacing: ".2em", color: "#9C6E8E" }}>
                No. {pos}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "var(--script)", fontSize: "clamp(34px,3.4vw,48px)", color: "#F2735F", lineHeight: "1" }}>
                {p.note}
              </span>
              <h1 style={{ margin: "4px 0 0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(38px,4.2vw,62px)", lineHeight: "1.02", letterSpacing: "-.02em", textWrap: "balance" }}>
                {p.name}
              </h1>
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "14px", flexWrap: "wrap" }}>
              <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "34px", color: "#E0177A" }}>
                {price}
              </span>
              <span style={{ fontSize: "12px", letterSpacing: ".14em", textTransform: "uppercase", color: "#9C6E8E" }}>
                Inclusive of all taxes
              </span>
            </div>
            <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.8", fontWeight: "300", color: "#5D3C54", maxWidth: "480px", textWrap: "pretty" }}>
              {p.desc}
            </p>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "stretch" }}>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid #E6D3DF", borderRadius: "999px", padding: "4px" }}>
                <button className="hv-blush" onClick={dec} aria-label="Decrease" style={{ width: "44px", height: "44px", border: "none", borderRadius: "50%", background: "transparent", color: "#2B1326", fontSize: "18px", cursor: "pointer" }}>
                  −
                </button>
                <span style={{ minWidth: "34px", textAlign: "center", fontFamily: "var(--serif)", fontSize: "20px" }}>
                  <span key={qty} className="mi-tick">{qty}</span>
                </span>
                <button className="hv-blush" onClick={inc} aria-label="Increase" style={{ width: "44px", height: "44px", border: "none", borderRadius: "50%", background: "transparent", color: "#2B1326", fontSize: "18px", cursor: "pointer" }}>
                  +
                </button>
              </div>
              <button className="hv-dark" onClick={add} style={{ flex: "1 1 200px", border: "none", background: "#E0177A", color: "#FFFDFC", padding: "18px 28px", borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "12px", letterSpacing: ".26em", textTransform: "uppercase", cursor: "pointer", boxShadow: "0 14px 30px -14px rgba(224,23,122,.7)" }}>
                <span key={toast + lineTotal} className="mi-tick">{toast ? 'Added ✦' : 'Add to bag · ' + lineTotal}</span>
              </button>
              <button className="hv-outline" onClick={like} aria-label="Wishlist" aria-pressed={!!store.liked[p.id]} style={{ width: "54px", height: "54px", borderRadius: "50%", border: "1px solid #E6D3DF", background: "#FFFDFC", color: "#E0177A", fontSize: "20px", cursor: "pointer" }}>
                <span key={heart} className="mi-heart">{heart}</span>
              </button>
            </div>
            <button className="hv-dark" onClick={buy} style={{ border: "1px solid #2B1326", background: "transparent", color: "#2B1326", padding: "17px 28px", borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "12px", letterSpacing: ".26em", textTransform: "uppercase", cursor: "pointer" }}>
              Buy it now
            </button>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,200px),1fr))", gap: "12px" }}>
              <div style={{ display: "flex", gap: "14px", alignItems: "center", padding: "16px 18px", background: "#FBF1F5", borderRadius: "20px" }}>
                <span style={{ flex: "0 0 auto", width: "40px", height: "40px", borderRadius: "50%", background: "#FFFDFC", color: "#E0177A", display: "grid", placeItems: "center", fontFamily: "var(--display)", fontSize: "12px" }}>
                  I
                </span>
                <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#5D3C54" }}>
                  <strong style={{ fontWeight: "500", color: "#2B1326" }}>
                    Pick up today
                  </strong>
                  <br />
                  Shaktinagar, Udaipur
                </span>
              </div>
              <div style={{ display: "flex", gap: "14px", alignItems: "center", padding: "16px 18px", background: "#F3EEFB", borderRadius: "20px" }}>
                <span style={{ flex: "0 0 auto", width: "40px", height: "40px", borderRadius: "50%", background: "#FFFDFC", color: "#7A5BC4", display: "grid", placeItems: "center", fontFamily: "var(--display)", fontSize: "12px" }}>
                  II
                </span>
                <span style={{ fontSize: "14px", lineHeight: "1.5", color: "#5D3C54" }}>
                  <strong style={{ fontWeight: "500", color: "#2B1326" }}>
                    Delivered in {DELIVERY_TIME}
                  </strong>
                  <br />
                  {shipNote}
                </span>
              </div>
            </div>
            <div style={{ borderTop: "1px solid #F0E3EB" }}>
              {acc.map((a, i) => (
                <div key={i} style={{ borderBottom: "1px solid #F0E3EB" }}>
                  <button aria-expanded={a.open} onClick={a.onClick} style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 0", border: "none", background: "transparent", cursor: "pointer", fontFamily: "var(--serif)", fontSize: "20px", color: "#2B1326", textAlign: "left" }}>
                    {a.title}
                    <span aria-hidden="true" className="mi-sign" style={{ fontFamily: "var(--sans)", fontSize: "20px", color: "#E0177A" }}>
                      +
                    </span>
                  </button>
                  {a.open && (
                    <p className="mi-rise" style={{ margin: "0 0 22px", fontSize: "15px", lineHeight: "1.8", fontWeight: "300", color: "#5D3C54", textWrap: "pretty" }}>
                      {a.body}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <section className="reveal" style={{ marginTop: "clamp(80px,9vw,130px)", padding: "clamp(48px,6vw,80px) clamp(20px,4vw,60px)", background: "#FBF1F5", borderRadius: "32px", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", right: "-50px", top: "-50px", width: "200px", height: "200px", pointerEvents: "none" }}>
            <Flower petals={9} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: "40px", position: "relative" }}>
            <span style={{ fontFamily: "var(--display)", fontSize: "12px", letterSpacing: ".34em", color: "#9C6E8E" }}>
              Styled together
            </span>
            <span style={{ fontFamily: "var(--script)", fontSize: "clamp(48px,5.4vw,80px)", color: "#E0177A", lineHeight: ".95", marginTop: "10px" }}>
              complete
            </span>
            <h2 style={{ margin: "-.18em 0 0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(40px,4.6vw,72px)", lineHeight: "1", letterSpacing: "-.02em" }}>
              the look
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,220px),1fr))", gap: "20px", position: "relative" }}>
            {look.map((r, i) => (
              <Link className="hv-lift" key={i} href={r.href} style={{ display: "flex", flexDirection: "column", gap: "14px", background: "#FFFDFC", borderRadius: "26px", padding: "10px 10px 20px", color: "#2B1326", transition: "transform .4s,box-shadow .4s" }}>
                <span style={{ display: "block", aspectRatio: "1", borderRadius: "18px", overflow: "hidden", background: "#F8EEF2" }}>
                  <Image src={r.img} alt={r.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: "5px", textAlign: "center", padding: "0 6px" }}>
                  <span style={{ fontSize: "10px", letterSpacing: ".24em", textTransform: "uppercase", color: "#8E6FC9" }}>
                    {r.cat}
                  </span>
                  <span style={{ fontFamily: "var(--serif)", fontSize: "18px", lineHeight: "1.2" }}>
                    {r.name}
                  </span>
                  <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "17px", color: "#E0177A" }}>
                    {r.price}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section style={{ marginTop: "clamp(70px,8vw,110px)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "20px", flexWrap: "wrap", marginBottom: "28px" }}>
            <h2 style={{ margin: "0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(34px,3.6vw,54px)", lineHeight: "1" }}>
              More{' '}
              <em style={{ color: "#E0177A" }}>
                {catLower}
              </em>
            </h2>
            <Link className="tap" href="/#new" style={{ fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase", color: "#2B1326", borderBottom: "1px solid #E0177A", paddingBottom: "4px" }}>
              View all
            </Link>
          </div>
          <div style={{ display: "flex", gap: "20px", overflowX: "auto", scrollbarWidth: "none", padding: "6px 2px 20px", scrollSnapType: "x mandatory" }}>
            {more.map((r, i) => (
              <Link className="hv-pink-text" key={i} href={r.href} style={{ flex: "0 0 clamp(200px,20vw,260px)", scrollSnapAlign: "start", display: "flex", flexDirection: "column", gap: "12px", color: "#2B1326" }}>
                <span style={{ display: "block", aspectRatio: "4/5", borderRadius: "24px", overflow: "hidden", background: "#F8EEF2", border: "1px solid #F0E3EB" }}>
                  <Image className="hv-zoom" src={r.img} alt={r.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 1s" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                </span>
                <span style={{ display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "baseline", padding: "0 4px" }}>
                  <span style={{ fontFamily: "var(--serif)", fontSize: "17px", lineHeight: "1.25" }}>
                    {r.name}
                  </span>
                  <span style={{ flex: "0 0 auto", fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "16px", color: "#E0177A" }}>
                    {r.price}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
        <section style={{ marginTop: "clamp(70px,8vw,110px)" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: "28px" }}>
            <span style={{ fontFamily: "var(--display)", fontSize: "12px", letterSpacing: ".34em", color: "#9C6E8E" }}>
              Keep exploring
            </span>
            <h2 style={{ margin: "10px 0 0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(36px,4vw,60px)", lineHeight: "1", letterSpacing: "-.02em" }}>
              The full{' '}
              <span style={{ fontFamily: "var(--script)", color: "#E0177A", fontSize: "1.2em" }}>
                collection
              </span>
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,190px),1fr))", gap: "18px" }}>
            {browse.map((c, i) => (
              <Link className="hv-lift" key={i} href={c.href} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "12px 12px 22px", border: `1px solid ${c.bd}`, borderRadius: "999px 999px 28px 28px", background: c.bg, color: "#2B1326", textAlign: "center", transition: "transform .4s,box-shadow .4s" }}>
                <span style={{ display: "block", width: "100%", aspectRatio: "1", borderRadius: "999px", overflow: "hidden", background: "#F8EEF2", outline: "1px solid #F0E3EB", outlineOffset: "4px" }}>
                  <Image src={c.img} alt={c.label} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                </span>
                <span style={{ fontFamily: "var(--display)", fontSize: "11px", letterSpacing: ".24em", color: "#9C6E8E" }}>
                  {c.num}
                </span>
                <span style={{ fontFamily: "var(--serif)", fontSize: "20px", lineHeight: "1.15", marginTop: "-8px" }}>
                  {c.label}
                </span>
                <span style={{ fontSize: "11px", letterSpacing: ".2em", textTransform: "uppercase", color: "#E0177A" }}>
                  {c.meta}
                </span>
              </Link>
            ))}
          </div>
        </section>
        <div style={{ margin: "clamp(50px,6vw,80px) 0 0", padding: "28px 0", borderTop: "1px solid #F0E3EB", borderBottom: "1px solid #F0E3EB", display: "flex", justifyContent: "space-between", gap: "20px", flexWrap: "wrap" }}>
          <Link className="hv-pink-text" href={prev.href} style={{ display: "flex", flexDirection: "column", gap: "4px", color: "#2B1326" }}>
            <span style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", color: "#9C6E8E" }}>
              ← Previous piece
            </span>
            <span style={{ fontFamily: "var(--serif)", fontSize: "20px" }}>
              {prev.name}
            </span>
          </Link>
          <Link className="hv-pink-text" href={next.href} style={{ display: "flex", flexDirection: "column", gap: "4px", textAlign: "right", color: "#2B1326" }}>
            <span style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", color: "#9C6E8E" }}>
              Next piece →
            </span>
            <span style={{ fontFamily: "var(--serif)", fontSize: "20px" }}>
              {next.name}
            </span>
          </Link>
        </div>
      </main>
      <Toast message={toast} />
    </>
  );
}
