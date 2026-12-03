'use client';

import { useState, type SyntheticEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { categoryLabel, severityTone, statusTone } from '../lib/presentation';
import type { CivicReport } from '../lib/types';
import { Alert, SpinIcon, ViewHeader } from './shared';
import { EmergencyBanner } from './TriagePlanCard';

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
  const facts: readonly { label: string; value: string; color?: string }[] = [
    { label: 'Category', value: categoryLabel(report.category) },
    { label: 'Priority', value: severity.label, color: severity.color },
    { label: 'Department', value: report.plan.department.name },
    {
      label: 'Location',
      value: report.location || report.plan.location.description || `${report.ward}, ${report.stateRegion}`,
    },
  ];
  return (
    <div className="dashboard-card smd-card-body">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '1.5rem',
          gap: '1rem',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              marginBottom: '0.3rem',
            }}
          >
            Ticket
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 700, fontFamily: 'monospace', color: 'var(--text-main)' }}>
            {report.ticketId}
          </div>
        </div>
        <span
          className="smd-chip"
          style={{
            color: status.color,
            backgroundColor: status.bg,
            border: `1px solid ${status.color}30`,
            padding: '0.4rem 0.9rem',
          }}
        >
          {status.label}
        </span>
      </div>
      {report.imageDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- data URL evidence
        <img
          src={report.imageDataUrl}
          alt={`Photo evidence for ${report.ticketId}`}
          style={{
            width: '100%',
            height: '160px',
            objectFit: 'cover',
            display: 'block',
            borderRadius: '10px',
            marginBottom: '1.25rem',
          }}
        />
      )}
      <p
        style={{
          fontSize: '0.9rem',
          color: 'var(--text-main)',
          lineHeight: 1.6,
          marginBottom: '1.25rem',
          padding: '0.9rem',
          backgroundColor: 'var(--glass-bg)',
          borderRadius: '8px',
          border: '1px solid var(--border-light)',
        }}
      >
        {report.plan.summary || report.text}
      </p>
      <dl className="smd-two-col" style={{ margin: 0, gap: '0.75rem' }}>
        {facts.map((item) => (
          <div
            key={item.label}
            style={{
              padding: '0.75rem',
              backgroundColor: 'var(--glass-bg)',
              borderRadius: '8px',
              border: '1px solid var(--border-light)',
            }}
          >
            <dt
              style={{
                fontSize: '0.65rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '0.25rem',
              }}
            >
              {item.label}
            </dt>
            <dd style={{ margin: 0, fontSize: '0.82rem', fontWeight: 600, color: item.color ?? 'var(--text-main)' }}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      {report.plan.keywords.length > 0 && (
        <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Tags: {report.plan.keywords.join(', ')}
        </div>
      )}
    </div>
  );
}

function Timeline({ report }: { readonly report: CivicReport }) {
  const steps = timelineFor(report);
  return (
    <div className="dashboard-card smd-card-body">
      <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 1.75rem' }}>
        Resolution Timeline
      </h3>
      <ol style={{ position: 'relative', listStyle: 'none', margin: 0, padding: 0 }}>
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '19px',
            top: '12px',
            bottom: '12px',
            width: '2px',
            backgroundColor: 'var(--border-medium)',
          }}
        />
        {steps.map((step, index) => (
          <li
            key={step.label}
            style={{
              display: 'flex',
              gap: '1.25rem',
              marginBottom: index < steps.length - 1 ? '1.75rem' : 0,
              position: 'relative',
              zIndex: 1,
            }}
          >
            <div
              aria-hidden="true"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: step.done ? '#6366f1' : 'var(--bg-card)',
                border: `2px solid ${step.done ? '#6366f1' : 'var(--border-medium)'}`,
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                boxShadow: step.done ? '0 0 0 4px #6366f120' : 'none',
                color: 'white',
              }}
            >
              {step.done ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--border-hover)' }} />
              )}
            </div>
            <div style={{ paddingTop: '0.5rem' }}>
              <div
                style={{
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: step.done ? 'var(--text-main)' : 'var(--text-muted)',
                }}
              >
                {step.label}
                <span className="sr-only">{step.done ? ' (completed)' : ' (pending)'}</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{step.detail}</div>
            </div>
          </li>
        ))}
      </ol>
      {report.routedTo && (
        <div
          style={{
            marginTop: '2rem',
            padding: '1rem',
            backgroundColor: '#3b82f610',
            borderRadius: '10px',
            border: '1px solid #3b82f625',
          }}
        >
          <div
            style={{
              fontSize: '0.7rem',
              color: '#2563eb',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              marginBottom: '0.25rem',
            }}
          >
            Assigned Department
          </div>
          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1d4ed8' }}>{report.routedTo}</div>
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
      <form
        onSubmit={(event) => void track(event)}
        style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}
        role="search"
      >
        <div style={{ flex: '1 1 260px', position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          >
            {SEARCH_ICON}
          </div>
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
            className="smd-field"
            style={{
              padding: '1rem 1rem 1rem 3rem',
              backgroundColor: '#fdfdfd',
              border: '1.5px solid var(--border-medium)',
              borderRadius: '12px',
              fontSize: '0.95rem',
              fontFamily: 'monospace',
              letterSpacing: '0.05em',
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.9rem 2rem',
            background: 'linear-gradient(to bottom, #3a3f5c 0%, #1e2033 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '30px',
            fontWeight: 600,
            fontSize: '0.9rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            whiteSpace: 'nowrap',
          }}
        >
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
        <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <div style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
            Search for a ticket
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Enter your Ticket ID (e.g.{' '}
            <code style={{ backgroundColor: 'var(--glass-bg)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
              SMD-1A2B3C4D
            </code>
            ) above to track progress
          </div>
        </div>
      )}
    </div>
  );
}
