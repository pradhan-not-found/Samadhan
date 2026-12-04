import type { ReactNode } from 'react';
import styles from './FeaturePoints.module.css';

/** Gradient referenced by every sparkle; render once per page. */
export function SparkleGradientDefs() {
  return (
    <svg width="0" height="0" className={styles.defs} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sparkleGrad1" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a3e635" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Sparkle() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2C12 7.52 16.48 12 22 12C16.48 12 12 16.48 12 22C12 16.48 7.52 12 2 12C7.52 12 12 7.52 12 2Z"
        fill="url(#sparkleGrad1)"
      />
    </svg>
  );
}

export function Point({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <li className="smd-point">
      <Sparkle />
      <div>
        <h3>{title}</h3>
        <p>{children}</p>
      </div>
    </li>
  );
}

export function PointList({ children }: { readonly children: ReactNode }) {
  return <ul className="smd-point-list">{children}</ul>;
}
