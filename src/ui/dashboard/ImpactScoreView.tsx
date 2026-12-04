'use client';

import { Spinner } from '../brand/Spinner';
import { timeAgo } from '../lib/format';
import { categoryLabel, statusTone } from '../lib/presentation';
import { EmptyState, useDashboard, useReports } from './shared';

export function ImpactScoreView() {
  const { user } = useDashboard();
  const { reports, loading } = useReports();
  if (loading) {
    return (
      <div
        className="animate-fade-in"
        style={{ padding: '4rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}
      >
        <Spinner label="Calculating impact" style={{ width: '2.5rem', height: '2.5rem', color: '#6366f1' }} />
        <div style={{ color: 'var(--text-muted)' }}>Calculating impact...</div>
      </div>
    );
  }
  const points = user.impactScore;
  const percentage = Math.min(Math.round((points / 500) * 100), 100);
  return (
    <div className="animate-fade-in smd-view">
      <h2 className="section-title">Your Impact Score</h2>
      <div className="impact-grid">
        <div
          className="dashboard-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '3rem',
          }}
        >
          <div
            role="img"
            aria-label={`${String(points)} impact points, ${String(percentage)}% of the way to Civic Champion`}
            style={{
              position: 'relative',
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              background: `conic-gradient(var(--color-primary) ${String(percentage)}%, var(--border-medium) 0)`,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '8px',
                backgroundColor: 'var(--bg-card)',
                borderRadius: '50%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  fontSize: '2.5rem',
                  fontWeight: 'bold',
                  fontFamily: 'var(--font-display)',
                  color: 'var(--text-main)',
                }}
              >
                {points}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Points
              </span>
            </div>
          </div>
          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <div style={{ color: '#c2410c', fontWeight: 'bold', fontSize: '1.25rem' }}>
              {points > 200 ? 'Civic Champion' : 'Civic Hero'}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
              +15 per report · +10 when approved · +25 when resolved
            </div>
          </div>
        </div>
        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', padding: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', fontWeight: 500, color: 'var(--text-main)' }}>
            Recent Activity
          </h3>
          <ul
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              maxHeight: '300px',
              overflowY: 'auto',
              paddingRight: '0.5rem',
              listStyle: 'none',
              margin: 0,
              paddingLeft: 0,
            }}
          >
            {reports.map((report) => {
              const earned =
                15 + (report.status === 'PENDING_TRIAGE' ? 0 : 10) + (report.status === 'RESOLVED' ? 25 : 0);
              return (
                <li
                  key={report.ticketId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem',
                    backgroundColor: 'var(--glass-bg)',
                    borderRadius: '12px',
                    border: '1px solid var(--border-light)',
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.9rem' }}>
                      Reported {categoryLabel(report.category)}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                      {statusTone(report.status).label} · {timeAgo(report.createdAt)}
                    </div>
                  </div>
                  <div
                    style={{
                      color: '#c2410c',
                      fontWeight: 'bold',
                      backgroundColor: 'rgba(249, 115, 12, 0.1)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      fontSize: '0.85rem',
                    }}
                  >
                    +{earned}
                  </div>
                </li>
              );
            })}
          </ul>
          {reports.length === 0 && <EmptyState>No recent activity yet.</EmptyState>}
        </div>
      </div>
    </div>
  );
}
