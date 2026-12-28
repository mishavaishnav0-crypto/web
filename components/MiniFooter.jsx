import PolicyLinks from '@/components/PolicyLinks';

export default function MiniFooter() {
  return (
    <footer style={{ padding: "clamp(50px,6vw,80px) 5vw 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: "18px", textAlign: "center" }}>
      <span style={{ fontFamily: "var(--script)", fontSize: "40px", color: "#E0177A", lineHeight: "1" }}>
        Come say hello
      </span>
      <span style={{ fontFamily: "var(--serif)", fontSize: "19px" }}>
        K-POP & Trendy Imitation Shop ·{' '}
        <em>
          Shaktinagar, Udaipur
        </em>
      </span>
      <PolicyLinks />
      <span style={{ fontSize: "11px", letterSpacing: ".2em", textTransform: "uppercase", color: "#9C6E8E" }}>
        © 2026 · Anti-tarnish ✦ Made to glow
      </span>
    </footer>
  );
}
