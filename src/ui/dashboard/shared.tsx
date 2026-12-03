'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import type { CivicReport, SessionUser } from '../lib/types';

export interface DashboardContextValue {
  readonly user: SessionUser;
  readonly setUser: (user: SessionUser) => void;
  readonly refreshSession: () => Promise<void>;
}

export const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard(): DashboardContextValue {
  const value = useContext(DashboardContext);
  if (!value) {
    throw new Error('useDashboard must be used inside the dashboard');
  }
  return value;
}

/**
 * Loads data once on mount and on demand. Ignores results that arrive after unmount,
 * keeps the last good data while refreshing, and exposes the error as a user-facing message.
 */
export function useApiResource<T>(load: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    load()
      .then((result) => {
        if (active) {
          setData(result);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(errorMessage(caught));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [load]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setData(await load());
      setError('');
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [load]);

  return { data, setData, loading, error, refresh };
}

const NO_REPORTS: readonly CivicReport[] = [];

async function loadReports(): Promise<readonly CivicReport[]> {
  return (await apiFetch<{ reports: CivicReport[] }>('/api/reports')).reports;
}

/** Loads the actor's visible tickets (own tickets for citizens, the whole queue for admins). */
export function useReports() {
  const { data: reports, setData, loading, error, refresh } = useApiResource(loadReports, NO_REPORTS);

  const replace = useCallback(
    (updated: CivicReport) => {
      setData((current) => {
        const exists = current.some((report) => report.ticketId === updated.ticketId);
        return exists
          ? current.map((report) => (report.ticketId === updated.ticketId ? updated : report))
          : [updated, ...current];
      });
    },
    [setData],
  );

  return { reports, loading, error, refresh, replace };
}

export function ViewHeader({
  title,
  subtitle,
  actions,
}: {
  readonly title: ReactNode;
  readonly subtitle?: string;
  readonly actions?: ReactNode;
}) {
  return (
    <div className="smd-view-header">
      <div>
        <h2
          style={{
            fontSize: '1.75rem',
            fontWeight: 700,
            color: 'var(--text-main)',
            margin: 0,
            fontFamily: 'var(--font-display)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
          }}
        >
          {title}
        </h2>
        {subtitle && <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.35rem' }}>{subtitle}</p>}
      </div>
      {actions && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>{actions}</div>
      )}
    </div>
  );
}

export function Pill({ children }: { readonly children: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        backgroundColor: 'var(--glass-bg)',
        padding: '0.5rem 1rem',
        borderRadius: '10px',
        border: '1px solid var(--border-medium)',
        fontSize: '0.85rem',
        color: 'var(--text-muted)',
      }}
    >
      {children}
    </div>
  );
}

export function PinIcon({ size = 13, color = 'currentColor' }: { readonly size?: number; readonly color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function SpinIcon({ size = 14 }: { readonly size?: number }) {
  return (
    <svg
      className="animate-spin"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export function Alert({
  tone,
  children,
}: {
  readonly tone: 'error' | 'success' | 'info';
  readonly children: ReactNode;
}) {
  return (
    <div className={`smd-alert smd-alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

export function EmptyState({ children }: { readonly children: ReactNode }) {
  return (
    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0' }}>
      {children}
    </div>
  );
}

export function RefreshButton({ onClick, busy }: { readonly onClick: () => void; readonly busy?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        backgroundColor: 'var(--glass-bg)',
        padding: '0.5rem 1rem',
        borderRadius: '10px',
        border: '1px solid var(--border-medium)',
        fontSize: '0.85rem',
        color: 'var(--text-muted)',
        cursor: 'pointer',
      }}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <polyline points="23 4 23 10 17 10" />
        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
      </svg>
      Refresh
    </button>
  );
}

/** Report photo, rendered from the stored data URL (CSP allows data: images only). */
export function ReportThumb({ src, size, alt }: { readonly src: string; readonly size: number; readonly alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- data URL evidence, not optimisable
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '10px',
        objectFit: 'cover',
        border: '1px solid var(--border-medium)',
        flexShrink: 0,
      }}
    />
  );
}
