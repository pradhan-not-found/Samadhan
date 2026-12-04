'use client';

import { useState, type SyntheticEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { categoryLabel, severityTone, statusTone } from '../lib/presentation';
import type { CivicReport } from '../lib/types';
import { Alert, SpinIcon, ViewHeader } from './shared';
import { EmergencyBanner } from './TriagePlanCard';
import { severityToneClass, statusToneClass } from './AdminWidgets';
import { cx } from '../lib/cx';
import styles from './TrackReportView.module.css';

const SEARCH_ICON = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

interface Step {
  readonly label: string;
  readonly done: boolean;
  readonly detail: string;
}

function timelineFor(report: CivicReport): readonly Step[] {
  const reached = (statuses: readonly CivicReport['status'][]) => statuses.includes(report.status);
  return [
    { label: 'Report Submitted', done: true, detail: `Received ${new Date(report.createdAt).toLocaleString('en-IN')}` },
    {
      label: 'AI Triage',
      done: true,
      detail: `${categoryLabel(report.category)} · ${severityTone(report.severity).label} priority`,
    },
    {
      label: 'Officer Review',
      done: reached(['TRIAGE_APPROVED', 'ROUTED', 'RESOLVED']),
      detail: report.reviewedBy
        ? `Approved by ${report.reviewedBy}${report.aiOverridden ? ' (AI overridden)' : ''}`
        : 'Awaiting human verification',
    },
    {
      label: 'Auto-Routed',
      done: reached(['ROUTED', 'RESOLVED']),
      detail: report.routedTo ? `Sent to: ${report.routedTo}` : 'Pending routing',
    },
    {
      label: 'Resolved',
      done: report.status === 'RESOLVED',
      detail: report.resolvedAt
        ? `Closed ${new Date(report.resolvedAt).toLocaleDateString('en-IN')}`
        : 'Issue closed and verified',
    },
  ];
}

function TicketCard({ report }: { readonly report: CivicReport }) {
  const status = statusTone(report.status);
  const severity = severityTone(report.severity);
  const facts: readonly { label: string; value: string; toneClass?: string | undefined }[] = [
    { label: 'Category', value: categoryLabel(report.category) },
    { label: 'Priority', value: severity.label, toneClass: severityToneClass(report.severity) },
    { label: 'Department', value: report.plan.department.name },
    {
      label: 'Location',
      value: report.location || report.plan.location.description || `${report.ward}, ${report.stateRegion}`,
    },
  ];
  return (
    <div className={cx('dashboard-card smd-card-body', styles.ticketCard)}>
      <div className={styles.ticketHead}>
        <div>
          <div className={styles.eyebrow}>Ticket</div>
          <div className={styles.ticketId}>{report.ticketId}</div>
        </div>
        <span className={cx('smd-chip', statusToneClass(report.status), styles.statusChip)}>{status.label}</span>
      </div>
      {report.imageDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- data URL evidence
        <img src={report.imageDataUrl} alt={`Photo evidence for ${report.ticketId}`} className={styles.photo} />
      )}
      <p className={styles.summary}>{report.plan.summary || report.text}</p>
      <dl className={cx('smd-two-col', styles.facts)}>
        {facts.map((item) => (
          <div key={item.label} className={styles.fact}>
            <dt className={styles.factLabel}>{item.label}</dt>
            <dd className={cx(styles.factValue, item.toneClass, item.toneClass && styles.toned)}>{item.value}</dd>
          </div>
        ))}
      </dl>
      {report.plan.keywords.length > 0 && <div className={styles.tags}>Tags: {report.plan.keywords.join(', ')}</div>}
    </div>
  );
}

function Timeline({ report }: { readonly report: CivicReport }) {
  const steps = timelineFor(report);
  return (
    <div className="dashboard-card smd-card-body">
      <h3 className={styles.timelineTitle}>Resolution Timeline</h3>
      <ol className={styles.steps}>
        <div aria-hidden="true" className={styles.rail} />
        {steps.map((step) => (
          <li key={step.label} className={styles.step}>
            <div aria-hidden="true" className={cx(styles.stepDot, step.done && styles.done)}>
              {step.done ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span className={styles.pendingPip} />
              )}
            </div>
            <div className={styles.stepBody}>
              <div className={cx(styles.stepLabel, step.done && styles.done)}>
                {step.label}
                <span className="sr-only">{step.done ? ' (completed)' : ' (pending)'}</span>
              </div>
              <div className={styles.stepDetail}>{step.detail}</div>
            </div>
          </li>
        ))}
      </ol>
      {report.routedTo && (
        <div className={styles.assigned}>
          <div className={styles.assignedEyebrow}>Assigned Department</div>
          <div className={styles.assignedName}>{report.routedTo}</div>
        </div>
      )}
    </div>
  );
}

export function TrackReportView({ initialTicket = '' }: { readonly initialTicket?: string }) {
  const [ticket, setTicket] = useState(initialTicket);
  const [report, setReport] = useState<CivicReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const track = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = ticket.trim().toUpperCase();
    if (!id) {
      return;
    }
    setLoading(true);
    setError('');
    setReport(null);
    try {
      const result = await apiFetch<{ report: CivicReport }>(`/api/reports/${encodeURIComponent(id)}`);
      setReport(result.report);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in smd-view">
      <ViewHeader title="Track Your Report" subtitle="Enter your ticket ID to get real-time status updates" />
      <form onSubmit={(event) => void track(event)} className={styles.search} role="search">
        <div className={styles.searchBox}>
          <div className={styles.searchIcon}>{SEARCH_ICON}</div>
          <label htmlFor="track-id" className="sr-only">
            Ticket ID
          </label>
          <input
            id="track-id"
            value={ticket}
            onChange={(event) => {
              setTicket(event.target.value);
            }}
            placeholder="e.g. SMD-1A2B3C4D"
            autoComplete="off"
            spellCheck={false}
            className={cx('smd-field', styles.ticketInput)}
          />
        </div>
        <button type="submit" disabled={loading} className={styles.submit}>
          {loading ? <SpinIcon size={16} /> : SEARCH_ICON}
          Track Report
        </button>
      </form>
      {error && <Alert tone="error">{error}</Alert>}
      {report && (
        <>
          <EmergencyBanner plan={report.plan} />
          <div className="smd-track-grid">
            <TicketCard report={report} />
            <Timeline report={report} />
          </div>
        </>
      )}
      {!report && !error && !loading && (
        <div className={styles.prompt}>
          <div className={styles.promptTitle}>Search for a ticket</div>
          <div className={styles.promptText}>
            Enter your Ticket ID (e.g. <code className={styles.promptCode}>SMD-1A2B3C4D</code>) above to track progress
          </div>
        </div>
      )}
    </div>
  );
}
