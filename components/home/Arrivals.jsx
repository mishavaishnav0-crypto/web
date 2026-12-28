'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import Flower from '@/components/Flower';
import Toast from '@/components/Toast';
import { CATEGORIES, products as catalog } from '@/lib/catalog';
import { rs } from '@/lib/pricing';
import { addToCart, toggleLike, useStore } from '@/lib/store';
import { useToast } from '@/lib/useToast';

export default function Arrivals() {
  const store = useStore();
  const trackRef = useRef(null);
  const [tab, setTab] = useState('All');
  const [added, setAdded] = useState({});
  const [prog, setProg] = useState(0);
  const [toast, showToast] = useToast(2200);

  const onScroll = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProg(max > 0 ? el.scrollLeft / max : 1);
  }, []);
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0, behavior: 'instant' });
    onScroll();
  }, [tab, onScroll]);
  const scroll = (dir) => {
    const el = trackRef.current;
    const card = el?.querySelector('article');
    el?.scrollBy({ left: dir * (card ? card.offsetWidth + 24 : 320) });
  };
  const prev = () => scroll(-1);
  const next = () => scroll(1);

  const products = catalog.filter((p) => tab === 'All' || p.cat === tab).map((p) => ({
    ...p,
    heart: store.liked[p.id] ? '♥' : '♡',
    cta: added[p.id] ? 'Added ✦' : 'Add to bag',
    onLike: () => toggleLike(p.id),
    onAdd: () => {
      addToCart(p.id);
      setAdded((a) => ({ ...a, [p.id]: true }));
      showToast(p.name + ' added to your bag');
    },
  }));
  const tabs = ['All', ...CATEGORIES.map((c) => c.name)].map((label) => {
    const on = label === tab;
    return { label, bg: on ? '#E0177A' : 'transparent', fg: on ? '#FFFDFC' : '#5D3C54', sh: on ? '0 8px 20px -8px rgba(224,23,122,.6)' : 'none', onClick: () => setTab(label) };
  });
  const progress = (Math.max(0.12, prog) * 100).toFixed(1) + '%';
  const countLabel = products.length + ' pieces';

  return (
    <>
      <section id="new" style={{ position: "relative", padding: "clamp(50px,6vw,90px) 0 clamp(80px,9vw,130px)", overflow: "clip" }}>
        <div style={{ position: "absolute", right: "4vw", top: "20px", width: "150px", height: "150px", pointerEvents: "none" }}>
          <Flower veins petals={7} />
        </div>
        <div style={{ maxWidth: "1440px", margin: "0 auto", padding: "0 5vw" }}>
          <div className="reveal" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: "36px" }}>
            <span style={{ fontFamily: "var(--display)", fontSize: "12px", letterSpacing: ".34em", color: "#9C6E8E" }}>
              Just Landed
            </span>
            <span style={{ fontFamily: "var(--script)", fontSize: "clamp(60px,7vw,108px)", color: "#E0177A", lineHeight: ".9", marginTop: "14px" }}>
              New
            </span>
            <h2 style={{ margin: "-.22em 0 0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(52px,6.4vw,104px)", lineHeight: "1", letterSpacing: "-.02em" }}>
              Arrivals
            </h2>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "20px", flexWrap: "wrap", marginBottom: "32px" }}>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", padding: "6px", background: "#FBF1F5", borderRadius: "999px" }}>
              {tabs.map((t, i) => (
                <button key={i} onClick={t.onClick} style={{ fontFamily: "var(--sans)", fontSize: "12px", letterSpacing: ".16em", textTransform: "uppercase", padding: "11px 20px", border: "none", background: t.bg, color: t.fg, cursor: "pointer", borderRadius: "999px", boxShadow: t.sh }}>
                  {t.label}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="hv-pink" onClick={prev} aria-label="Previous" style={{ width: "54px", height: "54px", borderRadius: "50%", border: "1px solid #E6D3DF", background: "#FFFDFC", color: "#2B1326", fontSize: "20px", cursor: "pointer" }}>
                <span className="mi-arrow back">←</span>
              </button>
              <button className="hv-pink" onClick={next} aria-label="Next" style={{ width: "54px", height: "54px", borderRadius: "50%", border: "none", background: "#2B1326", color: "#FFFDFC", fontSize: "20px", cursor: "pointer" }}>
                <span className="mi-arrow">→</span>
              </button>
            </div>
          </div>
        </div>
        <div ref={trackRef} className="track mi-stagger" onScroll={onScroll} style={{ display: "flex", gap: "24px", overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", padding: "8px 5vw 24px", scrollPaddingLeft: "5vw" }}>
          {products.map((p, i) => (
            <article key={tab + p.id} className="hv-lift" style={{ flex: "0 0 clamp(240px,24vw,330px)", scrollSnapAlign: "start", display: "flex", flexDirection: "column", gap: "16px", background: "#FFFDFC", border: "1px solid #F0E3EB", borderRadius: "28px", padding: "12px 12px 22px", boxShadow: "0 18px 40px -28px rgba(160,30,100,.35)" }}>
              <div style={{ position: "relative", aspectRatio: "4/5", borderRadius: "20px", overflow: "hidden", background: "#F8EEF2" }}>
                <Link href={p.href} style={{ display: "block", width: "100%", height: "100%" }}>
                  <Image className="hv-zoom" src={p.img} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 1s ease" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
                </Link>
                <span style={{ position: "absolute", left: "14px", top: "14px", fontSize: "10px", letterSpacing: ".24em", textTransform: "uppercase", color: "#FFFDFC", background: "#E0177A", padding: "7px 12px", borderRadius: "999px", pointerEvents: "none" }}>
                  New
                </span>
                <button onClick={p.onLike} aria-label="Wishlist" aria-pressed={p.heart === '♥'} style={{ position: "absolute", right: "12px", top: "12px", width: "42px", height: "42px", borderRadius: "50%", border: "none", background: "#FFFDFC", color: "#E0177A", fontSize: "18px", cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 6px 16px rgba(43,19,38,.12)" }}>
                  <span key={p.heart} className="mi-heart">{p.heart}</span>
                </button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", textAlign: "center", padding: "0 8px" }}>
                <span style={{ fontSize: "10.5px", letterSpacing: ".26em", textTransform: "uppercase", color: "#8E6FC9" }}>
                  {p.cat}
                </span>
                <Link className="hv-pink-text" href={p.href} style={{ fontFamily: "var(--serif)", fontSize: "21px", lineHeight: "1.2", color: "#2B1326" }}>
                  {p.name}
                </Link>
                <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "18px", color: "#E0177A" }}>
                  {rs(p.price)}
                </span>
              </div>
              <button className="hv-pink" onClick={p.onAdd} style={{ margin: "0 8px", border: "1px solid #2B1326", background: "transparent", color: "#2B1326", padding: "13px", borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", cursor: "pointer" }}>
                <span key={p.cta} className="mi-tick">{p.cta}</span>
              </button>
            </article>
          ))}
        </div>
        <div style={{ maxWidth: "1440px", margin: "20px auto 0", padding: "0 5vw", display: "flex", alignItems: "center", gap: "18px" }}>
          <div style={{ flex: "1", height: "3px", borderRadius: "3px", background: "#F3E4EC", overflow: "hidden" }}>
            <div style={{ height: "100%", width: progress, background: "#E0177A", borderRadius: "3px", transition: "width .2s" }}>
            </div>
          </div>
          <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "16px", color: "#9C6E8E" }}>
            <span key={countLabel} className="mi-tick">{countLabel}</span>
          </span>
        </div>
      </section>
      <Toast message={toast} />
    </>
  );
}
