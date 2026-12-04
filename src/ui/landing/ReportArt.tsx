import styles from './ReportArt.module.css';

export type ReportArtKind = 'lamp' | 'pothole' | 'garbage';

const LABELS: Readonly<Record<ReportArtKind, string>> = {
  lamp: 'Illustration of a broken streetlight at dusk',
  pothole: 'Illustration of a large pothole on a road',
  garbage: 'Illustration of an uncollected garbage pile',
};

/**
 * Vector scenes that replace the three report photos (≈2.9 MB of PNG) in the landing
 * preview. They render at any size, cost no network request, and carry alt text.
 */
export function ReportArt({ kind, style }: { readonly kind: ReportArtKind; readonly style?: React.CSSProperties }) {
  return (
    <svg
      viewBox="0 0 120 120"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={LABELS[kind]}
      className={styles.art}
      style={style}
    >
      {kind === 'lamp' && <LampScene />}
      {kind === 'pothole' && <PotholeScene />}
      {kind === 'garbage' && <GarbageScene />}
    </svg>
  );
}

function LampScene() {
  return (
    <>
      <defs>
        <linearGradient id="smd-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e1b4b" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill="url(#smd-dusk)" />
      <circle cx="96" cy="22" r="7" fill="#fde68a" opacity="0.85" />
      <rect y="92" width="120" height="28" fill="#334155" />
      <rect y="104" width="120" height="3" fill="#facc15" opacity="0.6" />
      <rect x="40" y="28" width="5" height="66" fill="#94a3b8" />
      <path d="M42 30 q18-8 30 0" stroke="#94a3b8" strokeWidth="4" fill="none" />
      <path d="M64 30 h16 l-4 8 h-8z" fill="#475569" />
      <path d="M70 39 l-3 6 M74 39 l1 7" stroke="#f59e0b" strokeWidth="1.5" />
      <rect x="20" y="62" width="14" height="30" fill="#1e293b" />
      <rect x="84" y="56" width="22" height="36" fill="#1e293b" />
      <rect x="88" y="62" width="4" height="5" fill="#fde68a" opacity="0.7" />
      <rect x="98" y="72" width="4" height="5" fill="#fde68a" opacity="0.5" />
    </>
  );
}

function PotholeScene() {
  return (
    <>
      <rect width="120" height="120" fill="#bae6fd" />
      <rect y="38" width="120" height="82" fill="#57534e" />
      <path d="M0 38 h120 v6 H0z" fill="#a8a29e" />
      <rect x="10" y="74" width="16" height="3" fill="#fafaf9" opacity="0.8" />
      <rect x="94" y="74" width="16" height="3" fill="#fafaf9" opacity="0.8" />
      <ellipse cx="60" cy="82" rx="30" ry="14" fill="#292524" />
      <ellipse cx="60" cy="85" rx="22" ry="8" fill="#0c4a6e" opacity="0.65" />
      <path d="M30 78 l-8 -4 M88 76 l9 -5 M58 68 l2 -8" stroke="#292524" strokeWidth="2" />
      <path d="M20 30 l8 -14 8 14z" fill="#f97316" />
      <rect x="27" y="22" width="2" height="5" fill="#fff" />
    </>
  );
}

function GarbageScene() {
  return (
    <>
      <rect width="120" height="120" fill="#dcfce7" />
      <rect y="84" width="120" height="36" fill="#a8a29e" />
      <rect x="70" y="40" width="34" height="46" rx="3" fill="#15803d" />
      <rect x="66" y="36" width="42" height="7" rx="2" fill="#166534" />
      <path d="M8 96 q14-30 32-22 q10-16 26 -2 q16 -6 22 24z" fill="#78716c" />
      <circle cx="28" cy="80" r="8" fill="#0f172a" opacity="0.85" />
      <circle cx="48" cy="74" r="9" fill="#334155" />
      <rect x="56" y="82" width="12" height="9" rx="2" fill="#f59e0b" transform="rotate(-18 62 86)" />
      <rect x="16" y="88" width="10" height="6" rx="1" fill="#e2e8f0" />
      <path d="M40 56 q2 -6 0 -10 M50 54 q3 -5 0 -11" stroke="#64748b" strokeWidth="1.5" fill="none" opacity="0.6" />
    </>
  );
}
