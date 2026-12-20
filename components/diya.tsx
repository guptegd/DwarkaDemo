// A lit clay lamp (diya). The flame flickers and the glow breathes; both are
// still when the visitor has asked their device for less motion.
export function Diya({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="diya-glow">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset=".5" stopColor="#ffd36a" stopOpacity=".7" />
          <stop offset="1" stopColor="#ffd36a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="diya-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e8451e" />
          <stop offset=".6" stopColor="#f7941d" />
          <stop offset="1" stopColor="#ffd36a" />
        </linearGradient>
      </defs>
      <circle className="glow" cx="32" cy="24" r="22" fill="url(#diya-glow)" />
      <g className="flame">
        <path d="M32 6C38 16 40 24 32 33C24 24 26 16 32 6Z" fill="url(#diya-flame)" />
        <path d="M32 17C35 22 35 27 32 31C29 27 29 22 32 17Z" fill="#fff6cf" />
      </g>
      <line x1="32" y1="33" x2="32" y2="37" stroke="#3b1204" strokeWidth="1.5" />
      <path d="M6 38Q32 33 58 38Q55 53 32 54Q9 53 6 38Z" fill="#b5472a" />
      <path d="M52 38q8-3 10-1q-3 4-9 5z" fill="#b5472a" />
      <ellipse cx="32" cy="38" rx="26" ry="4" fill="#e9b44c" />
      <path d="M14 44q18 5 36 0" fill="none" stroke="#e9b44c" strokeWidth="1.5" strokeDasharray="2 3" />
      <ellipse cx="32" cy="56" rx="11" ry="3" fill="#7a2a14" />
    </svg>
  );
}

const PETALS = [
  { left: "8%", delay: "-1s", dur: "9s", color: "#fff3c4" },
  { left: "22%", delay: "-6s", dur: "11s", color: "#e8451e" },
  { left: "38%", delay: "-3s", dur: "10s", color: "#fff3c4" },
  { left: "55%", delay: "-8s", dur: "12s", color: "#ffd36a" },
  { left: "70%", delay: "-4s", dur: "9.5s", color: "#e8451e" },
  { left: "86%", delay: "-2s", dur: "10.5s", color: "#fff3c4" },
];

/** Marigold petals drifting down behind the title. Hidden when less motion is asked for. */
export function Petals() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {PETALS.map((p) => (
        <span key={p.left} className="petal" style={{ left: p.left, animationDelay: p.delay, animationDuration: p.dur, background: p.color }} />
      ))}
    </div>
  );
}
