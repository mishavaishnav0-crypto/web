import Flower from '@/components/Flower';
import Header from '@/components/Header';
import HeroVideo from './HeroVideo';

export default function Hero() {
  return (
    <section id="top" style={{ padding: "12px" }}>
      <div style={{ position: "relative", overflow: "hidden", borderRadius: "32px", minHeight: "max(560px,92vh)", display: "flex", flexDirection: "column", color: "#FFFDFC" }}>
        <HeroVideo />
        <div style={{ position: "absolute", inset: "0", background: "rgba(196,18,104,.58)" }}>
        </div>
        <div style={{ position: "absolute", inset: "0", background: "radial-gradient(ellipse at center,rgba(150,10,80,.28),rgba(150,10,80,0) 65%)" }}>
        </div>
        <div className="hero-flower" style={{ position: "absolute", left: "-80px", top: "90px", width: "260px", height: "260px", pointerEvents: "none", opacity: ".75" }}>
          <Flower veins colors={['#FFFDFC', '#FFD3CA']} animation="spin 120s linear infinite" />
        </div>
        <div style={{ position: "absolute", right: "-60px", bottom: "40px", width: "300px", height: "300px", pointerEvents: "none", opacity: ".6" }}>
          <Flower veins petals={10} colors={['#FFFDFC', '#FFD3CA']} animation="spin 160s linear infinite" />
        </div>
        <Header variant="hero" />
        <div className="mi-stagger" style={{ position: "relative", zIndex: "1", flex: "1", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "30px 6vw 60px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", fontFamily: "var(--display)", fontSize: "12px", letterSpacing: ".34em" }}>
            <span style={{ width: "40px", height: "1px", background: "#FFFDFC" }}>
            </span>
            Anti-Tarnish Collection
            <span style={{ width: "40px", height: "1px", background: "#FFFDFC" }}>
            </span>
          </div>
          <h1 style={{ margin: "28px 0 0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(42px,7.6vw,130px)", lineHeight: "1", letterSpacing: "-.02em", textShadow: "0 2px 30px rgba(120,0,60,.25)" }}>
            <span style={{ display: "block" }}>
              Gold that{' '}
              <em>
                stays
              </em>
            </span>
            <span style={{ display: "block", fontFamily: "var(--script)", fontSize: ".58em", color: "#FFE1DA", lineHeight: "1.15", margin: ".12em 0 .04em" }}>
              forever & always
            </span>
            <span style={{ display: "block", fontWeight: "800", letterSpacing: "-.03em" }}>
              golden.
            </span>
          </h1>
          <p style={{ maxWidth: "520px", fontSize: "17px", lineHeight: "1.75", fontWeight: "300", margin: "30px 0 40px", textWrap: "pretty", color: "#FFF3F6" }}>
            Korean finesse, traditional soul, everyday trends — finished to resist tarnish and keep their first-day glow.
          </p>
          <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", justifyContent: "center" }}>
            <a className="hv-dark" href="#new" style={{ background: "#FFFDFC", color: "#C41268", padding: "18px 36px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".26em", textTransform: "uppercase", fontWeight: "500" }}>
              Shop New Arrivals
            </a>
            <a className="hv-glass" href="#collections" style={{ border: "1px solid rgba(255,253,252,.8)", color: "#FFFDFC", padding: "18px 36px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".26em", textTransform: "uppercase", backdropFilter: "blur(6px)" }}>
              Explore Collections
            </a>
          </div>
        </div>
        <div style={{ position: "relative", zIndex: "1", display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap", padding: "0 20px 32px" }}>
          <span style={{ border: "1px solid rgba(255,253,252,.45)", borderRadius: "999px", padding: "9px 18px", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", background: "rgba(255,253,252,.1)", backdropFilter: "blur(6px)" }}>
            ✦ Anti-tarnish
          </span>
          <span style={{ border: "1px solid rgba(255,253,252,.45)", borderRadius: "999px", padding: "9px 18px", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", background: "rgba(255,253,252,.1)", backdropFilter: "blur(6px)" }}>
            ✦ Korean · Traditional · Trendy
          </span>
          <span style={{ border: "1px solid rgba(255,253,252,.45)", borderRadius: "999px", padding: "9px 18px", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase", background: "rgba(255,253,252,.1)", backdropFilter: "blur(6px)" }}>
            ✦ Shaktinagar, Udaipur
          </span>
        </div>
      </div>
    </section>
  );
}
