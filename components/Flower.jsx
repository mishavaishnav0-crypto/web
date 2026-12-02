const r3 = (n) => Math.round(n * 1000) / 1000;

export default function Flower({ petals = 8, colors = ['#E0177A', '#F2735F'], dot = colors[0], veins = false, animation = 'spin 140s linear infinite' }) {
  const n = Array.from({ length: petals }, (_, i) => i);
  const dots = Array.from({ length: 10 }, (_, i) => [r3(Math.cos((i * Math.PI) / 5) * 9), r3(Math.sin((i * Math.PI) / 5) * 9)]);
  return (
    <svg aria-hidden="true" viewBox="-50 -50 100 100" style={{ width: '100%', height: '100%', overflow: 'visible', animation }}>
      {n.map((i) => (
        <g key={i}>
          <path d="M0 -4 C 11 -14, 13 -32, 0 -45 C -13 -32, -11 -14, 0 -4Z" transform={`rotate(${r3((i * 360) / petals)})`} fill="none" stroke={colors[0]} strokeWidth=".55" />
          {veins && <path d="M0 -8 L0 -36" transform={`rotate(${r3((i * 360) / petals)})`} stroke={colors[0]} strokeWidth=".3" opacity=".6" />}
          <path d="M0 -3 C 6 -9, 7 -20, 0 -27 C -7 -20, -6 -9, 0 -3Z" transform={`rotate(${r3((i * 360 + 180) / petals)})`} fill="none" stroke={colors[1]} strokeWidth=".45" />
        </g>
      ))}
      {dots.map(([x, y], i) => (
        <g key={i}>
          {veins && <line x1="0" y1="0" x2={x} y2={y} stroke={colors[1]} strokeWidth=".35" />}
          <circle cx={x} cy={y} r=".9" fill={dot} />
        </g>
      ))}
    </svg>
  );
}
