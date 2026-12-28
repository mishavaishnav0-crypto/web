import Image from 'next/image';
import Link from 'next/link';
import Flower from '@/components/Flower';

export default function OrderDone({ order }) {
  return (
    <main className="mi-stagger" style={{ maxWidth: "880px", margin: "0 auto", padding: "clamp(50px,7vw,100px) 5vw", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "26px", position: "relative" }}>
      <div className="mi-bloom" style={{ width: "150px", height: "150px" }}>
        <Flower petals={9} dot="#B7A2E3" />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: "var(--script)", fontSize: "clamp(64px,8vw,110px)", color: "#E0177A", lineHeight: ".9" }}>
          thank you
        </span>
        <h1 style={{ margin: "-.1em 0 0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(36px,4.4vw,60px)", lineHeight: "1.05", letterSpacing: "-.02em" }}>
          {order.headline}
        </h1>
      </div>
      <p style={{ margin: "0", maxWidth: "520px", fontSize: "16px", lineHeight: "1.8", fontWeight: "300", color: "#5D3C54", textWrap: "pretty" }}>
        {order.sub}
      </p>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "16px", padding: "clamp(22px,3vw,34px)", background: "#FBF1F5", borderRadius: "32px", textAlign: "left" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", paddingBottom: "16px", borderBottom: "1px solid #EEDDE7" }}>
          <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", color: "#9C6E8E" }}>
              Order
            </span>
            <span style={{ fontFamily: "var(--serif)", fontSize: "24px" }}>
              {order.no}
            </span>
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: "4px", textAlign: "right" }}>
            <span style={{ fontSize: "11px", letterSpacing: ".24em", textTransform: "uppercase", color: "#9C6E8E" }}>
              Paid via
            </span>
            <span style={{ fontFamily: "var(--serif)", fontSize: "20px" }}>
              {order.pay}
            </span>
          </span>
        </div>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          {order.lines.map((l, i) => (
            <span key={i} style={{ position: "relative", width: "72px", height: "88px", borderRadius: "16px", overflow: "hidden", background: "#F8EEF2", border: "1px solid #F0E3EB" }}>
              <Image src={l.img} alt={l.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
              <span style={{ position: "absolute", right: "4px", top: "4px", minWidth: "22px", height: "22px", borderRadius: "999px", background: "#2B1326", color: "#FFFDFC", fontSize: "11px", display: "grid", placeItems: "center" }}>
                {l.qty}
              </span>
            </span>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: "14px", borderTop: "1px solid #EEDDE7" }}>
          <span style={{ fontSize: "15px", color: "#5D3C54" }}>
            {order.where}
          </span>
          <span style={{ fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "30px", color: "#E0177A" }}>
            {order.total}
          </span>
        </div>
      </div>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
        <Link className="hv-dark" href="/#new" style={{ background: "#E0177A", color: "#FFFDFC", padding: "18px 32px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase" }}>
          Keep shopping
        </Link>
        <Link className="hv-dark" href={order.accountHref} style={{ border: "1px solid #2B1326", color: "#2B1326", padding: "17px 32px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase" }}>
          {order.accountLabel}
        </Link>
      </div>
    </main>
  );
}
