'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { rs } from '@/lib/pricing';
import { addToCart, toggleLike, useStore } from '@/lib/store';

export default function ProductCard({ product: p, onAdded, style }) {
  const heart = useStore().liked[p.id] ? '♥' : '♡';
  const [added, setAdded] = useState(false);
  const cta = added ? 'Added ✦' : 'Add to bag';
  const add = () => {
    addToCart(p.id);
    setAdded(true);
    onAdded(p.name + ' added to your bag');
  };
  return (
    <article className="hv-lift" style={{ ...style, display: "flex", flexDirection: "column", gap: "16px", background: "#FFFDFC", border: "1px solid #F0E3EB", borderRadius: "28px", padding: "12px 12px 22px", boxShadow: "0 18px 40px -28px rgba(160,30,100,.35)" }}>
      <div style={{ position: "relative", aspectRatio: "4/5", borderRadius: "20px", overflow: "hidden", background: "#F8EEF2" }}>
        <Link href={p.href} style={{ display: "block", width: "100%", height: "100%" }}>
          <Image className="hv-zoom" src={p.img} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 1s ease" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
        </Link>
        <span style={{ position: "absolute", left: "14px", top: "14px", fontSize: "10px", letterSpacing: ".24em", textTransform: "uppercase", color: "#FFFDFC", background: "#E0177A", padding: "7px 12px", borderRadius: "999px", pointerEvents: "none" }}>
          New
        </span>
        <button onClick={() => toggleLike(p.id)} aria-label={'Add ' + p.name + ' to wishlist'} aria-pressed={heart === '♥'} style={{ position: "absolute", right: "12px", top: "12px", width: "42px", height: "42px", borderRadius: "50%", border: "none", background: "#FFFDFC", color: "#E0177A", fontSize: "18px", cursor: "pointer", display: "grid", placeItems: "center", boxShadow: "0 6px 16px rgba(43,19,38,.12)" }}>
          <span key={heart} className="mi-heart">{heart}</span>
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
      <button className="hv-pink" onClick={add} style={{ margin: "0 8px", border: "1px solid #2B1326", background: "transparent", color: "#2B1326", padding: "13px", borderRadius: "999px", fontFamily: "var(--sans)", fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", cursor: "pointer" }}>
        <span key={cta} className="mi-tick">{cta}</span>
      </button>
    </article>
  );
}
