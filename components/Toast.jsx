import Link from 'next/link';

export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div key={message} className="toast" role="status" style={{ position: "fixed", left: "16px", right: "16px", bottom: "max(20px, env(safe-area-inset-bottom))", width: "fit-content", margin: "0 auto", display: "flex", alignItems: "center", gap: "18px", background: "#2B1326", color: "#FFFDFC", padding: "10px 10px 10px 24px", borderRadius: "28px", fontSize: "13px", letterSpacing: ".04em", zIndex: "20", boxShadow: "0 14px 40px rgba(43,19,38,.25)" }}>
      <span>
        {message}
      </span>
      <Link className="hv-white" href="/cart" style={{ flex: "0 0 auto", background: "#E0177A", color: "#FFFDFC", padding: "10px 18px", borderRadius: "999px", fontSize: "11px", letterSpacing: ".22em", textTransform: "uppercase" }}>
        View bag
      </Link>
    </div>
  );
}
