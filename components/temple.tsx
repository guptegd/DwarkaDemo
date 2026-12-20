// Original drawings of a North Indian temple: a curved shikhara spire with its
// flag, a hall on each side, and small shrines on the hills behind, at sunrise.

const BODY = "#8a2f14";
const DARK = "#3b1204";
const GOLD = "#f2b134";
const FAR = "#4f9a52";
const FAR_SHRINE = "#3e7f43";

/** A curved spire (shikhara) standing on its base at (cx, base), with a ribbed top and a kalash. */
function Spire({ cx, base, w, h, fill, bands = true }: { cx: number; base: number; w: number; h: number; fill: string; bands?: boolean }) {
  const top = base - h, l = cx - w / 2, r = cx + w / 2, tw = w * 0.15;
  const d = `M${l} ${base}C${l} ${base - h * 0.4} ${cx - w * 0.28} ${top + h * 0.12} ${cx - tw} ${top}L${cx + tw} ${top}C${cx + w * 0.28} ${top + h * 0.12} ${r} ${base - h * 0.4} ${r} ${base}Z`;
  const id = `spire-${cx}-${base}`;
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={fill} />
      {bands && (
        <g clipPath={`url(#${id})`} stroke={GOLD} strokeOpacity=".45" strokeWidth="2">
          {Array.from({ length: Math.floor(h / 18) }, (_, i) => <line key={i} x1={l} x2={r} y1={base - 14 - i * 18} y2={base - 14 - i * 18} />)}
          <path d={`M${cx - w * 0.16} ${base}C${cx - w * 0.16} ${base - h * 0.4} ${cx - tw * 0.4} ${top + h * 0.2} ${cx} ${top}C${cx + tw * 0.4} ${top + h * 0.2} ${cx + w * 0.16} ${base - h * 0.4} ${cx + w * 0.16} ${base}`} fill="none" strokeOpacity=".7" />
        </g>
      )}
      <ellipse cx={cx} cy={top - 3} rx={w * 0.17} ry={w * 0.055} fill={bands ? GOLD : fill} />
      <path d={`M${cx - w * 0.05} ${top - 7}q-3 -9 ${w * 0.05} -15q${w * 0.05 + 3} 6 ${w * 0.05} 15z`} fill={bands ? GOLD : fill} />
    </g>
  );
}

/** The temple at sunrise, drawn wide so it can fill the width of the page behind the search. */
export function Temple({ className }: { className?: string }) {
  return (
    <svg viewBox="0 -40 1600 340" preserveAspectRatio="xMidYMax slice" className={className} role="presentation" aria-hidden="true">
      <defs>
        <radialGradient id="sun" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset=".55" stopColor="#ffe08a" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffd36a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="800" cy="150" r="190" fill="url(#sun)" />

      {/* birds */}
      <g fill="none" stroke={BODY} strokeWidth="2.5" strokeLinecap="round" opacity=".7">
        <path d="M560 40q9 -9 18 0q9 -9 18 0" />
        <path d="M610 70q6 -6 12 0q6 -6 12 0" />
        <path d="M1010 30q8 -8 16 0q8 -8 16 0" />
      </g>

      {/* hills and distant shrines */}
      <path d="M0 300V232Q200 196 400 228T800 222T1200 226T1600 214V300Z" fill={FAR} />
      <g opacity=".9">
        <rect x="140" y="216" width="56" height="20" fill={FAR_SHRINE} />
        <Spire cx={168} base={216} w={52} h={58} fill={FAR_SHRINE} bands={false} />
        <rect x="1390" y="208" width="56" height="20" fill={FAR_SHRINE} />
        <Spire cx={1418} base={208} w={52} h={58} fill={FAR_SHRINE} bands={false} />
      </g>

      {/* side shrines */}
      <g>
        <rect x="470" y="245" width="60" height="27" fill="#a8401c" />
        <Spire cx={500} base={245} w={58} h={60} fill="#a8401c" />
        <rect x="1070" y="245" width="60" height="27" fill="#a8401c" />
        <Spire cx={1100} base={245} w={58} h={60} fill="#a8401c" />
      </g>

      {/* halls on either side of the main shrine */}
      {[665, 935].map((cx) => (
        <g key={cx}>
          <rect x={cx - 60} y="228" width="120" height="44" fill={BODY} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={cx - 52 + i * 24} y="236" width="8" height="36" fill="#c9673a" />)}
          <rect x={cx - 67} y="222" width="134" height="7" fill={GOLD} />
          <Spire cx={cx} base={222} w={100} h={82} fill={BODY} />
        </g>
      ))}

      {/* main shrine */}
      <rect x="725" y="210" width="150" height="62" fill={BODY} />
      <rect x="718" y="204" width="164" height="7" fill={GOLD} />
      <path d="M785 272v-32a15 15 0 0 1 30 0v32z" fill={DARK} />
      <circle cx="800" cy="260" r="3.5" fill="#ffd36a" />
      <Spire cx={800} base={204} w={140} h={156} fill={BODY} />
      <line x1="800" y1="20" x2="800" y2="-14" stroke={DARK} strokeWidth="2.5" />
      <path d="M800 -14l32 7-32 7z" fill="#e8451e" />

      {/* platform, steps and ground */}
      <rect x="440" y="272" width="720" height="10" fill="#6b2410" />
      <rect x="480" y="282" width="640" height="9" fill="#7a2a14" />
      <rect x="0" y="291" width="1600" height="9" fill="#6b2410" />
    </svg>
  );
}

/** A small temple mark for the header, matching the site icon. */
export function TempleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#c8500a" />
      <line x1="32" y1="17" x2="32" y2="6" stroke="#fff4d6" strokeWidth="2" />
      <path d="M32 6l10 3-10 3z" fill="#f7b500" />
      <path d="M19 47C19 35 26 24 29.5 19.5h5C38 24 45 35 45 47z" fill="#fff4d6" />
      <ellipse cx="32" cy="18.5" rx="5" ry="1.8" fill="#fff4d6" />
      <rect x="15" y="47" width="34" height="9" fill="#fff4d6" />
      <path d="M29 56v-4a3 3 0 0 1 6 0v4z" fill="#c8500a" />
    </svg>
  );
}
