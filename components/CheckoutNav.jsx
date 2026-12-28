import Link from 'next/link';

export default function CheckoutNav() {
  return (
    <nav style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "16px", padding: "20px clamp(20px,4vw,48px)", borderBottom: "1px solid #F0E3EB" }}>
      <Link className="hv-pink-text tap" href="/cart" style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", color: "#5D3C54" }}>
        ← Bag
      </Link>
      <Link href="/" style={{ display: "flex", flexDirection: "column", alignItems: "center", color: "#2B1326", lineHeight: "1" }}>
        <span style={{ fontFamily: "var(--display)", fontWeight: "700", fontSize: "22px", letterSpacing: ".12em" }}>
          K·POP
        </span>
        <span style={{ fontFamily: "var(--script)", fontSize: "19px", marginTop: "-3px", color: "#E0177A" }}>
          & Trendy
        </span>
      </Link>
      <span style={{ justifySelf: "end", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", color: "#7A5BC4", background: "#F3EEFB", padding: "9px 14px", borderRadius: "999px" }}>
        ✦ Secure checkout
      </span>
    </nav>
  );
}
