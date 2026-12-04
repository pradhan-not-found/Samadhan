'use client';

import { useState } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { truncate } from '../lib/format';
import { statusTone } from '../lib/presentation';
import type { CivicReport } from '../lib/types';
import { Alert, EmptyState, RefreshButton, useReports } from './shared';
import { HeaderRow, type Notice } from './AdminWidgets';

/** Routes approved tickets to their department and closes routed ones. */
export function AutoRoutingView() {
  const { reports, loading, refresh, replace } = useReports();
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const next = reports.find((report) => report.status === 'TRIAGE_APPROVED') ?? null;
  const logs = reports.filter((report) => report.status === 'ROUTED' || report.status === 'RESOLVED');

  const act = async (ticketId: string, action: 'route' | 'resolve') => {
    setBusy(ticketId);
    setNotice(null);
    try {
      const { report } = await apiFetch<{ report: CivicReport }>(`/api/reports/${ticketId}/${action}`, 'POST');
      replace(report);
      setNotice({
        tone: 'success',
        text:
          action === 'route'
            ? `${report.ticketId} routed to ${report.routedTo ?? 'department'}.`
            : `${report.ticketId} marked resolved.`,
      });
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="animate-fade-in smd-view">
      <HeaderRow title="Auto-Routing Log">
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <RefreshButton onClick={() => void refresh()} busy={loading} />
          <button
            type="button"
            onClick={() => next && void act(next.ticketId, 'route')}
            disabled={busy !== null || !next}
            style={{
              padding: '0.6rem 1.2rem',
              background: '#1e293b',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 500,
              cursor: busy !== null || !next ? 'not-allowed' : 'pointer',
              opacity: busy !== null || !next ? 0.7 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            {busy !== null && next?.ticketId === busy
              ? 'Routing…'
              : next
                ? `Route Ticket ${next.ticketId}`
                : 'No Approved Tickets Waiting'}
          </button>
        </div>
      </HeaderRow>
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      {next && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: 'var(--glass-bg)',
            border: '1px dashed var(--border-hover)',
            borderRadius: '12px',
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
            marginBottom: '1rem',
          }}
        >
          Next:{' '}
          <code>
            route_issue(ticket=&quot;{next.ticketId}&quot;, category=&quot;{next.category}&quot;)
          </code>{' '}
          → <strong>{next.plan.department.name}</strong>
        </div>
      )}
      <div className="dashboard-card smd-table-scroll" style={{ padding: '2rem' }}>
        {logs.length === 0 ? (
          <EmptyState>No routing history yet. Approve a triage, then route it to its department.</EmptyState>
        ) : (
          <table className="admin-table">
            <caption className="sr-only">Routed and resolved tickets</caption>
            <thead>
              <tr>
                <th scope="col">Issue Summary</th>
                <th scope="col">Assigned Department</th>
                <th scope="col">Status</th>
                <th scope="col" style={{ textAlign: 'right' }}>
                  Routing Time
                </th>
                <th scope="col" style={{ textAlign: 'right' }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const tone = statusTone(log.status);
                return (
                  <tr key={log.ticketId}>
                    <td style={{ fontWeight: 500 }}>
                      <div
                        style={{
                          maxWidth: '350px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {truncate(log.plan.summary || log.text, 60)} (ID: {log.ticketId})
                      </div>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-main)' }}>{log.routedTo}</strong>
                    </td>
                    <td>
                      <span
                        style={{
                          color: tone.color,
                          fontSize: '0.85rem',
                          fontWeight: 500,
                          backgroundColor: tone.bg,
                          padding: '0.25rem 0.75rem',
                          borderRadius: '999px',
                        }}
                      >
                        {log.status === 'ROUTED' ? 'Routed Successfully' : 'Resolved'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {log.routedAt ? new Date(log.routedAt).toLocaleString('en-IN') : '—'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {log.status === 'ROUTED' ? (
                        <button
                          type="button"
                          onClick={() => void act(log.ticketId, 'resolve')}
                          disabled={busy !== null}
                          style={{
                            padding: '0.4rem 0.8rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border-medium)',
                            background: 'transparent',
                            color: 'var(--text-main)',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                          }}
                        >
                          Mark resolved
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Closed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
