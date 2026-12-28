import Image from 'next/image';
import Link from 'next/link';
import Flower from '@/components/Flower';
import PolicyLinks from '@/components/PolicyLinks';
import { CATEGORIES, byId, inCat } from '@/lib/catalog';
import { SHOP } from '@/lib/site';

const NUMS = ['I', 'II', 'III', 'IV', 'V'];
const TINTS = ['#F8E6EE', '#F3EEFB', '#FFEDE9', '#F8E6EE', '#F3EEFB'];

export function Marquee() {
  return (
    <div style={{ overflow: "hidden", whiteSpace: "nowrap", padding: "30px 0" }}>
      <div style={{ display: "inline-flex", gap: "40px", alignItems: "center", animation: "marquee 46s linear infinite", paddingLeft: "40px", fontFamily: "var(--serif)", fontStyle: "italic", fontSize: "clamp(28px,3.4vw,46px)", color: "#2B1326" }}>
        <span>
          Chain Pendants
        </span>
        <span style={{ color: "#E0177A", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Chain Bracelets
        </span>
        <span style={{ color: "#F2735F", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Stud Earrings
        </span>
        <span style={{ color: "#B7A2E3", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Hoop Earrings
        </span>
        <span style={{ color: "#E0177A", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Drop Earrings
        </span>
        <span style={{ color: "#F2735F", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Chain Pendants
        </span>
        <span style={{ color: "#E0177A", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Chain Bracelets
        </span>
        <span style={{ color: "#F2735F", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Stud Earrings
        </span>
        <span style={{ color: "#B7A2E3", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Hoop Earrings
        </span>
        <span style={{ color: "#E0177A", fontSize: ".5em" }}>
          ✦
        </span>
        <span>
          Drop Earrings
        </span>
        <span style={{ color: "#F2735F", fontSize: ".5em" }}>
          ✦
        </span>
      </div>
    </div>
  );
}

export function GardenEdit() {
  return (
    <section style={{ padding: "0 12px" }}>
      <div style={{ background: "#FBF1F5", borderRadius: "32px", padding: "clamp(60px,7vw,110px) 5vw", position: "relative", overflow: "clip" }}>
        <div className="reveal-kids" style={{ maxWidth: "1300px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))", gap: "clamp(18px,2vw,26px)", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "22px", paddingRight: "2vw" }}>
            <span style={{ alignSelf: "flex-start", fontSize: "11px", letterSpacing: ".28em", textTransform: "uppercase", background: "#FFFDFC", color: "#E0177A", padding: "9px 16px", borderRadius: "999px" }}>
              The Garden Edit
            </span>
            <h2 style={{ margin: "0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(48px,5.4vw,86px)", lineHeight: ".98", letterSpacing: "-.02em" }}>
              In full{' '}
              <em style={{ color: "#E0177A" }}>
                bloom
              </em>
              <span style={{ fontFamily: "var(--script)", color: "#F2735F", fontSize: ".7em", display: "block", marginTop: ".1em" }}>
                all season long
              </span>
            </h2>
            <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.8", fontWeight: "300", color: "#5D3C54", maxWidth: "380px", textWrap: "pretty" }}>
              Petal-soft pinks, orchid violets and a little emerald — a shine made for weddings, festivals and every ordinary Tuesday.
            </p>
            <a className="hv-dark" href="#new" style={{ alignSelf: "flex-start", background: "#E0177A", color: "#FFFDFC", padding: "16px 30px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase" }}>
              Shop the edit
            </a>
          </div>
          <div style={{ aspectRatio: "3/4", borderRadius: "28px", overflow: "hidden" }}>
            <Image className="hv-zoom" src="/media/petal-studs.jpg" alt="Floral earrings among anthuriums" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 1.2s ease" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "clamp(18px,2vw,26px)" }}>
            <div style={{ aspectRatio: "1", borderRadius: "28px", overflow: "hidden" }}>
              <Image className="hv-zoom" src="/media/emerald-cascade.jpg" alt="Emerald drops on orchid" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 60%", display: "block", transition: "transform 1.2s ease" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
            </div>
            <div style={{ aspectRatio: "4/3", borderRadius: "28px", overflow: "hidden" }}>
              <Image className="hv-zoom" src="/media/rose-geode.jpg" alt="Rose drop earring among peonies" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%", display: "block", transition: "transform 1.2s ease" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Collections() {
  const cats = CATEGORIES.map((c, i) => {
    const big = i === 0;
    const cover = byId(c.cover);
    return { ...c, num: NUMS[i], tint: TINTS[i], img: cover.img, href: cover.href, count: inCat(i).length + ' styles', col: big ? 'span 2' : 'span 1', row: big ? 'span 2' : 'span 1', nameSize: big ? 'clamp(40px,4.4vw,64px)' : 'clamp(18px,1.7vw,22px)', noteSize: big ? '32px' : '0px' };
  });
  return (
    <section id="collections" style={{ position: "relative", maxWidth: "1440px", margin: "0 auto", padding: "clamp(80px,9vw,140px) 5vw" }}>
      <div style={{ position: "absolute", right: "0", top: "-20px", width: "90px", height: "90px", pointerEvents: "none", opacity: ".8" }}>
        <Flower veins petals={9} animation="sway 10s ease-in-out infinite" />
      </div>
      <div className="reveal" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "28px", flexWrap: "wrap", marginBottom: "clamp(36px,4vw,56px)", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <span style={{ alignSelf: "flex-start", fontSize: "11px", letterSpacing: ".28em", textTransform: "uppercase", background: "#FBF1F5", color: "#E0177A", padding: "9px 16px", borderRadius: "999px" }}>
            The Collections
          </span>
          <h2 style={{ margin: "0", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(46px,5.6vw,92px)", lineHeight: ".98", letterSpacing: "-.02em" }}>
            Find your{' '}
            <em style={{ color: "#E0177A" }}>
              signature
            </em>
            <span style={{ fontFamily: "var(--script)", color: "#F2735F", fontSize: ".62em", display: "block", marginTop: ".08em" }}>
              five ways to shine
            </span>
          </h2>
        </div>
        <p style={{ margin: "0", maxWidth: "360px", fontSize: "16px", lineHeight: "1.8", fontWeight: "300", color: "#5D3C54", textWrap: "pretty" }}>
          From dainty studs to layered chains — every collection carries the same anti-tarnish finish. Tap one to see its newest pieces.
        </p>
      </div>
      <div className="col-grid reveal-kids" style={{ display: "grid", gridAutoFlow: "dense", gap: "clamp(14px,1.6vw,22px)" }}>
        {cats.map((c, i) => (
          <div className="hv-lift" key={i} style={{ position: "relative", gridColumn: c.col, gridRow: c.row, borderRadius: "30px", overflow: "hidden", background: c.tint, transition: "transform .5s cubic-bezier(.2,.7,.2,1),box-shadow .5s" }}>
            <Link href={c.href} aria-label={c.name} style={{ position: "absolute", inset: "0", display: "block" }}>
              <Image className="hv-zoom" src={c.img} alt={c.name} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} width={700} height={700} sizes="(max-width: 700px) 100vw, 400px" />
            </Link>
            <div style={{ position: "absolute", inset: "0", background: "linear-gradient(180deg,rgba(43,19,38,0) 62%,rgba(120,10,70,.75) 100%)", pointerEvents: "none" }}>
            </div>
            <span style={{ position: "absolute", left: "18px", top: "18px", width: "44px", height: "44px", borderRadius: "50%", background: "#FFFDFC", color: "#E0177A", display: "grid", placeItems: "center", fontFamily: "var(--display)", fontSize: "13px", pointerEvents: "none" }}>
              {c.num}
            </span>
            <span style={{ position: "absolute", right: "18px", top: "18px", background: "#E0177A", color: "#FFFDFC", borderRadius: "999px", padding: "7px 11px", fontSize: "10px", letterSpacing: ".14em", textTransform: "uppercase", pointerEvents: "none" }}>
              {c.count}
            </span>
            <div style={{ position: "absolute", left: "0", right: "0", bottom: "0", padding: "16px 16px 16px 22px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "14px", color: "#FFFDFC", pointerEvents: "none" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                <span style={{ fontFamily: "var(--script)", fontSize: c.noteSize, color: "#FFE1DA", lineHeight: "1" }}>
                  {c.note}
                </span>
                <span style={{ fontFamily: "var(--serif)", fontSize: c.nameSize, lineHeight: "1.02", letterSpacing: "-.01em" }}>
                  {c.name}
                </span>
              </div>
              <Link className="hv-pink" href={c.href} style={{ pointerEvents: "auto", flex: "0 0 auto", width: "50px", height: "50px", borderRadius: "50%", background: "#FFFDFC", color: "#E0177A", display: "grid", placeItems: "center", fontSize: "18px" }}>
                <span className="mi-arrow">→</span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AntiTarnishPromise() {
  return (
    <section style={{ padding: "0 12px" }}>
      <div style={{ background: "#F3EEFB", borderRadius: "32px", padding: "clamp(70px,8vw,110px) 5vw", position: "relative", overflow: "clip" }}>
        <div style={{ position: "absolute", left: "-60px", bottom: "-60px", width: "240px", height: "240px", pointerEvents: "none" }}>
          <Flower veins petals={10} animation="spin 160s linear infinite" />
        </div>
        <div style={{ maxWidth: "1240px", margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", gap: "52px", position: "relative" }}>
          <h2 style={{ margin: "0", textAlign: "center", fontFamily: "var(--serif)", fontWeight: "400", fontSize: "clamp(38px,4.4vw,66px)", lineHeight: "1.05" }}>
            The{' '}
            <span style={{ fontFamily: "var(--script)", color: "#E0177A", fontSize: "1.15em" }}>
              anti-tarnish
            </span>
            {' '}promise
          </h2>
          <div className="reveal-kids" style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: "20px" }}>
            <div className="hv-lift" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "14px", padding: "40px 30px", background: "#FFFDFC", borderRadius: "28px", boxShadow: "0 20px 50px -34px rgba(110,70,180,.45)" }}>
              <span style={{ width: "64px", height: "64px", borderRadius: "50%", display: "grid", placeItems: "center", background: "#FDE3EE", color: "#E0177A", fontFamily: "var(--display)", fontSize: "20px" }}>
                I
              </span>
              <span style={{ fontFamily: "var(--serif)", fontSize: "25px" }}>
                Lasting lustre
              </span>
              <span style={{ fontSize: "15px", lineHeight: "1.75", fontWeight: "300", color: "#5D3C54", textWrap: "pretty" }}>
                A protective finish keeps the gold tone warm and bright, wear after wear.
              </span>
            </div>
            <div className="hv-lift" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "14px", padding: "40px 30px", background: "#FFFDFC", borderRadius: "28px", boxShadow: "0 20px 50px -34px rgba(110,70,180,.45)" }}>
              <span style={{ width: "64px", height: "64px", borderRadius: "50%", display: "grid", placeItems: "center", background: "#FFE6E1", color: "#D9533F", fontFamily: "var(--display)", fontSize: "20px" }}>
                II
              </span>
              <span style={{ fontFamily: "var(--serif)", fontSize: "25px" }}>
                Made for every day
              </span>
              <span style={{ fontSize: "15px", lineHeight: "1.75", fontWeight: "300", color: "#5D3C54", textWrap: "pretty" }}>
                Stack it, layer it, live in it — from college mornings to wedding nights.
              </span>
            </div>
            <div className="hv-lift" style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "14px", padding: "40px 30px", background: "#FFFDFC", borderRadius: "28px", boxShadow: "0 20px 50px -34px rgba(110,70,180,.45)" }}>
              <span style={{ width: "64px", height: "64px", borderRadius: "50%", display: "grid", placeItems: "center", background: "#ECE4FA", color: "#7A5BC4", fontFamily: "var(--display)", fontSize: "20px" }}>
                III
              </span>
              <span style={{ fontFamily: "var(--serif)", fontSize: "25px" }}>
                Curated in Udaipur
              </span>
              <span style={{ fontSize: "15px", lineHeight: "1.75", fontWeight: "300", color: "#5D3C54", textWrap: "pretty" }}>
                Korean, traditional and trendy pieces hand-picked fresh, every week.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function InstagramCta() {
  return (
    <section style={{ maxWidth: "1440px", margin: "0 auto", padding: "clamp(80px,9vw,130px) 5vw clamp(40px,5vw,60px)" }}>
      <div className="reveal" style={{ position: "relative", overflow: "hidden", borderRadius: "32px", background: "#E0177A", color: "#FFFDFC", padding: "clamp(48px,6vw,80px) clamp(28px,5vw,72px)", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", gap: "40px", alignItems: "center" }}>
        <div style={{ position: "absolute", right: "-50px", top: "-50px", width: "230px", height: "230px", pointerEvents: "none", opacity: ".7" }}>
          <Flower veins colors={['#FFFDFC', '#FFD3CA']} animation="spin 120s linear infinite" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", position: "relative" }}>
          <span style={{ fontFamily: "var(--script)", fontSize: "clamp(44px,5vw,72px)", lineHeight: "1", color: "#FFE1DA" }}>
            follow the sparkle
          </span>
          <span style={{ fontFamily: "var(--serif)", fontSize: "clamp(26px,3vw,40px)" }}>
            @k_pop_imitation_shop
          </span>
          <span style={{ fontSize: "15px", fontWeight: "300", lineHeight: "1.7", color: "#FFF0F4", maxWidth: "380px" }}>
            New stock, ring stacks and festive offers — first on Instagram. DM us to order.
          </span>
        </div>
        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", position: "relative", justifyContent: "flex-end" }}>
          <a className="hv-dark" href="https://instagram.com/k_pop_imitation_shop" style={{ background: "#FFFDFC", color: "#C41268", padding: "18px 34px", borderRadius: "999px", fontSize: "12px", letterSpacing: ".24em", textTransform: "uppercase", fontWeight: "500" }}>
            Follow on Instagram
          </a>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer id="visit" style={{ padding: "clamp(40px,5vw,70px) 5vw 32px" }}>
      <div style={{ maxWidth: "1340px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,240px),1fr))", gap: "48px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <span style={{ fontFamily: "var(--script)", fontSize: "44px", color: "#E0177A", lineHeight: "1" }}>
            Come say hello
          </span>
          <span style={{ fontFamily: "var(--serif)", fontSize: "23px", lineHeight: "1.35" }}>
            K-POP & Trendy Imitation Shop
            <br />
            <em>
              Shaktinagar, Udaipur
            </em>
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "15px", fontWeight: "300" }}>
          <span style={{ fontFamily: "var(--display)", fontSize: "11px", letterSpacing: ".3em", color: "#9C6E8E" }}>
            Shop
          </span>
          <a href="#new" style={{ color: "#5D3C54" }}>
            Chain Pendants
          </a>
          <a href="#new" style={{ color: "#5D3C54" }}>
            Chain Bracelets
          </a>
          <a href="#new" style={{ color: "#5D3C54" }}>
            Stud Earrings
          </a>
          <a href="#new" style={{ color: "#5D3C54" }}>
            Hoop Earrings
          </a>
          <a href="#new" style={{ color: "#5D3C54" }}>
            Drop Earrings
          </a>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "15px", fontWeight: "300", color: "#5D3C54" }}>
          <span style={{ fontFamily: "var(--display)", fontSize: "11px", letterSpacing: ".3em", color: "#9C6E8E" }}>
            Connect
          </span>
          <a href="https://instagram.com/k_pop_imitation_shop" style={{ color: "#5D3C54" }}>
            Instagram
          </a>
          <a href={'tel:+91' + SHOP.phone} style={{ color: "#5D3C54" }}>
            {SHOP.phoneText}
          </a>
          <a href={'mailto:' + SHOP.email} style={{ color: "#5D3C54" }}>
            {SHOP.email}
          </a>
        </div>
      </div>
      <div style={{ marginTop: "clamp(36px,4vw,60px)" }}><PolicyLinks /></div>
      <div style={{ maxWidth: "1340px", margin: "clamp(50px,6vw,90px) auto 0", display: "flex", alignItems: "center", justifyContent: "center", gap: ".1em", flexWrap: "wrap", overflow: "hidden" }}>
        <span style={{ fontFamily: "var(--display)", fontWeight: "700", fontSize: "clamp(44px,12vw,200px)", lineHeight: ".9", color: "transparent", WebkitTextStroke: "1px #B7A2E3", letterSpacing: ".04em" }}>
          K·POP
        </span>
        <span style={{ fontFamily: "var(--script)", fontSize: "clamp(40px,7vw,120px)", color: "#E0177A", lineHeight: "1" }}>
          trendy
        </span>
      </div>
      <div style={{ maxWidth: "1340px", margin: "30px auto 0", paddingTop: "22px", borderTop: "1px solid #EEE1EA", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", fontSize: "11px", letterSpacing: ".2em", textTransform: "uppercase", color: "#9C6E8E" }}>
        <span>
          © 2026 K-POP & Trendy Imitation Shop
        </span>
        <span>
          Anti-tarnish ✦ Made to glow
        </span>
      </div>
    </footer>
  );
}
