const RADIUS = 16;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Circular "form completion" indicator above the signup card. */
export function ProgressRing({ percent }: { readonly percent: number }) {
  return (
    <div
      className="ca-progress-container"
      role="progressbar"
      aria-label="Form completion"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r={RADIUS} fill="transparent" stroke="#e5e7eb" strokeWidth="3" />
        <circle
          className="ca-progress-ring-circle"
          cx="20"
          cy="20"
          r={RADIUS}
          fill="transparent"
          stroke="#111827"
          strokeWidth="3"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE - (percent / 100) * CIRCUMFERENCE}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
