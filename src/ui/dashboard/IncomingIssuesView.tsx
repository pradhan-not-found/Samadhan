'use client';

import { categoryLabel, statusTone } from '../lib/presentation';
import { Alert, EmptyState, RefreshButton, useReports } from './shared';
import { HeaderRow, SeverityPill } from './AdminWidgets';

export function IncomingIssuesView({ onOpen }: { readonly onOpen: (ticketId: string) => void }) {
  const { reports, loading, error, refresh } = useReports();
  return (
    <div className="animate-fade-in smd-view">
      <HeaderRow title="Incoming Triage Queue">
        <RefreshButton onClick={() => void refresh()} busy={loading} />
      </HeaderRow>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="dashboard-card smd-table-scroll" style={{ padding: '2rem' }}>
        {!loading && reports.length === 0 ? (
          <EmptyState>No incoming issues right now.</EmptyState>
        ) : (
          <table className="admin-table">
            <caption className="sr-only">All tickets, newest first. Select a ticket to review it.</caption>
            <thead>
              <tr>
                <th scope="col">Ticket ID</th>
                <th scope="col">Report Summary</th>
                <th scope="col">AI Category</th>
                <th scope="col">AI Priority</th>
                <th scope="col">Status</th>
                <th scope="col" style={{ textAlign: 'right' }}>
                  Time
                </th>
              </tr>
            </thead>
            <tbody>
              {reports.map((ticket) => (
                <tr key={ticket.ticketId}>
                  <td>
                    <button
                      type="button"
                      className="smd-plain-btn"
                      style={{ width: 'auto', color: '#4f46e5', fontFamily: 'monospace', textDecoration: 'underline' }}
                      onClick={() => {
                        onOpen(ticket.ticketId);
                      }}
                    >
                      {ticket.ticketId}
                    </button>
                  </td>
                  <td style={{ fontWeight: 500 }}>
                    <div
                      style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      {ticket.plan.lifeThreatening && <span aria-label="Possible emergency">🚨 </span>}
                      {ticket.plan.summary || ticket.text}
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{categoryLabel(ticket.category)}</td>
                  <td>
                    <SeverityPill severity={ticket.severity} />
                  </td>
                  <td style={{ color: statusTone(ticket.status).color, fontWeight: 600, fontSize: '0.85rem' }}>
                    {statusTone(ticket.status).label}
                  </td>
                  <td style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {new Date(ticket.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
