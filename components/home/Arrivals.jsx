'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Flower from '@/components/Flower';
import ProductCard from '@/components/ProductCard';
import Toast from '@/components/Toast';
import { CATEGORIES, products as catalog } from '@/lib/catalog';
import { useToast } from '@/lib/useToast';

export default function Arrivals() {
  const trackRef = useRef(null);
  const [tab, setTab] = useState('All');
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

  const products = catalog.filter((p) => tab === 'All' || p.cat === tab);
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
          {products.map((p) => (
            <ProductCard key={tab + p.id} product={p} onAdded={showToast} style={{ flex: "0 0 clamp(240px,24vw,330px)", scrollSnapAlign: "start" }} />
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
