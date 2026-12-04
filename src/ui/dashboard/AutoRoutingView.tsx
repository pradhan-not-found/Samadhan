'use client';

import { useState } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { truncate } from '../lib/format';
import { statusTone } from '../lib/presentation';
import type { CivicReport } from '../lib/types';
import { Alert, EmptyState, RefreshButton, useReports } from './shared';
import { HeaderRow, type Notice } from './AdminWidgets';
import styles from './AutoRoutingView.module.css';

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
        <div className={styles.toolbar}>
          <RefreshButton onClick={() => void refresh()} busy={loading} />
          <button
            type="button"
            onClick={() => next && void act(next.ticketId, 'route')}
            disabled={busy !== null || !next}
            className={styles.routeBtn}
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
        <div className={styles.nextHint}>
          Next:{' '}
          <code>
            route_issue(ticket=&quot;{next.ticketId}&quot;, category=&quot;{next.category}&quot;)
          </code>{' '}
          → <strong>{next.plan.department.name}</strong>
        </div>
      )}
      <div className={`dashboard-card smd-table-scroll ${styles.tableCard}`}>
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
                <th scope="col" className={styles.alignEnd}>
                  Routing Time
                </th>
                <th scope="col" className={styles.alignEnd}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const tone = statusTone(log.status);
                return (
                  <tr key={log.ticketId}>
                    <td className={styles.summaryCell}>
                      <div className={styles.summaryText}>
                        {truncate(log.plan.summary || log.text, 60)} (ID: {log.ticketId})
                      </div>
                    </td>
                    <td>
                      <strong className={styles.department}>{log.routedTo}</strong>
                    </td>
                    <td>
                      <span className={styles.statusPill} style={{ color: tone.color, backgroundColor: tone.bg }}>
                        {log.status === 'ROUTED' ? 'Routed Successfully' : 'Resolved'}
                      </span>
                    </td>
                    <td className={styles.timeCell}>
                      {log.routedAt ? new Date(log.routedAt).toLocaleString('en-IN') : '—'}
                    </td>
                    <td className={styles.alignEnd}>
                      {log.status === 'ROUTED' ? (
                        <button
                          type="button"
                          onClick={() => void act(log.ticketId, 'resolve')}
                          disabled={busy !== null}
                          className={styles.resolveBtn}
                        >
                          Mark resolved
                        </button>
                      ) : (
                        <span className={styles.closed}>Closed</span>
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
