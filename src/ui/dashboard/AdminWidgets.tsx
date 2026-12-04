'use client';

import { severityTone } from '../lib/presentation';
import type { Severity } from '../lib/types';

export type Notice = { tone: 'success' | 'error'; text: string } | null;

export function SeverityPill({ severity }: { readonly severity: Severity }) {
  const tone = severityTone(severity);
  return (
    <span
      style={{
        color: tone.color,
        backgroundColor: tone.bg,
        padding: '0.25rem 0.75rem',
        borderRadius: '999px',
        fontSize: '0.8rem',
        fontWeight: 'bold',
        whiteSpace: 'nowrap',
      }}
    >
      {tone.label}
    </span>
  );
}

export function HeaderRow({ title, children }: { readonly title: string; readonly children?: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem',
        gap: '1rem',
        flexWrap: 'wrap',
      }}
    >
      <h2 className="section-title" style={{ marginBottom: 0 }}>
        {title}
      </h2>
      {children}
    </div>
  );
}

export const ROW = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '1rem',
  padding: '1rem',
  borderRadius: '8px',
} as const;
