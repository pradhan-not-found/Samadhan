'use client';

import { categoryLabel, statusTone } from '../lib/presentation';
import { Alert, EmptyState, RefreshButton, useReports } from './shared';
import { HeaderRow, SeverityPill, statusToneClass } from './AdminWidgets';
import { cx } from '../lib/cx';
import panels from './panels.module.css';
import styles from './IncomingIssuesView.module.css';

export function IncomingIssuesView({ onOpen }: { readonly onOpen: (ticketId: string) => void }) {
  const { reports, loading, error, refresh } = useReports();
  return (
    <div className="animate-fade-in smd-view">
      <HeaderRow title="Incoming Triage Queue">
        <RefreshButton onClick={() => void refresh()} busy={loading} />
      </HeaderRow>
      {error && <Alert tone="error">{error}</Alert>}
      <div className={cx('dashboard-card smd-table-scroll', panels.card)}>
        {!loading && reports.length === 0 ? (
          <EmptyState>No incoming issues right now.</EmptyState>
        ) : (
          <table className={cx('admin-table', styles.table)}>
            <caption className="sr-only">All tickets, newest first. Select a ticket to review it.</caption>
            <thead>
              <tr>
                <th scope="col">Ticket ID</th>
                <th scope="col">Report Summary</th>
                <th scope="col">AI Category</th>
                <th scope="col">AI Priority</th>
                <th scope="col">Status</th>
                <th scope="col" className={styles.timeHead}>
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
                      className={cx('smd-plain-btn', styles.ticketLink)}
                      onClick={() => {
                        onOpen(ticket.ticketId);
                      }}
                    >
                      {ticket.ticketId}
                    </button>
                  </td>
                  <td className={styles.summaryCell}>
                    <div className={styles.summaryText}>
                      {ticket.plan.lifeThreatening && <span aria-label="Possible emergency">🚨 </span>}
                      {ticket.plan.summary || ticket.text}
                    </div>
                  </td>
                  <td className={styles.mutedCell}>{categoryLabel(ticket.category)}</td>
                  <td>
                    <SeverityPill severity={ticket.severity} />
                  </td>
                  <td className={cx(statusToneClass(ticket.status), styles.statusCell)}>
                    {statusTone(ticket.status).label}
                  </td>
                  <td className={styles.timeCell}>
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
