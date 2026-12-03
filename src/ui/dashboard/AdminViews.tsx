'use client';

import { useMemo, useState } from 'react';
import { ISSUE_CATEGORIES, SEVERITY_LEVELS } from '@/domain/models/triage';
import { apiFetch, errorMessage } from '../lib/api-client';
import { truncate } from '../lib/format';
import { categoryLabel, severityTone, statusTone } from '../lib/presentation';
import type { CivicReport, IssueCategory, Severity } from '../lib/types';
import { Alert, EmptyState, RefreshButton, SpinIcon, useReports } from './shared';
import { EmergencyBanner } from './TriagePlanCard';

type Notice = { tone: 'success' | 'error'; text: string } | null;

function SeverityPill({ severity }: { readonly severity: Severity }) {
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

function HeaderRow({ title, children }: { readonly title: string; readonly children?: React.ReactNode }) {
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

export function IncomingIssuesView({ onOpen }: { readonly onOpen: (ticketId: string) => void }) {
  const { reports, loading, error, refresh } = useReports();
  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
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

const ROW = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '1rem',
  padding: '1rem',
  borderRadius: '8px',
} as const;

function TranscriptPanel({ ticket }: { readonly ticket: CivicReport | null }) {
  return (
    <div style={{ flex: 1, minWidth: 'min(300px, 100%)' }}>
      <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', fontWeight: 500, color: 'var(--text-main)' }}>
        Citizen&apos;s Report Transcript
      </h3>
      <div
        style={{
          width: '100%',
          minHeight: '150px',
          padding: '1rem',
          backgroundColor: 'var(--bg-main)',
          borderRadius: '12px',
          border: '1px solid var(--border-medium)',
          color: 'var(--text-main)',
          fontSize: '0.95rem',
          marginBottom: '1rem',
          whiteSpace: 'pre-wrap',
        }}
      >
        {ticket ? `“${ticket.text}”` : 'Loading report…'}
        {ticket && ticket.plan.detectedLanguage !== 'English' && (
          <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <strong>Gemini translation ({ticket.plan.detectedLanguage}):</strong> {ticket.plan.englishTranslation}
          </p>
        )}
      </div>
      {ticket?.imageDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- data URL evidence
        <img
          src={ticket.imageDataUrl}
          alt={`Citizen photo evidence for ${ticket.ticketId}`}
          style={{
            width: '100%',
            maxHeight: '160px',
            objectFit: 'cover',
            display: 'block',
            borderRadius: '12px',
            marginBottom: '1rem',
          }}
        />
      )}
      <div
        style={{
          padding: '1rem',
          backgroundColor: 'var(--glass-bg)',
          borderRadius: '8px',
          border: '1px solid var(--border-light)',
        }}
      >
        <div style={{ color: 'var(--text-main)', fontSize: '0.9rem', fontWeight: 500 }}>Location Data Attached</div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          {ticket
            ? [ticket.location || ticket.plan.location.description, `${ticket.ward}, ${ticket.stateRegion}`]
                .filter(Boolean)
                .join(' · ')
            : '—'}
        </div>
      </div>
    </div>
  );
}

function AiDecisionSummary({ ticket }: { readonly ticket: CivicReport }) {
  return (
    <dl style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', margin: 0 }}>
      <div style={{ ...ROW, backgroundColor: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)' }}>
        <dt style={{ color: '#1d4ed8', fontWeight: 500 }}>Primary Category</dt>
        <dd style={{ margin: 0, color: 'var(--text-main)' }}>{categoryLabel(ticket.category)}</dd>
      </div>
      <div style={{ ...ROW, backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
        <dt style={{ color: '#b91c1c', fontWeight: 500 }}>Severity</dt>
        <dd style={{ margin: 0 }}>
          <SeverityPill severity={ticket.severity} />
        </dd>
      </div>
      <div style={{ ...ROW, backgroundColor: 'var(--glass-bg)', border: '1px solid var(--border-light)' }}>
        <dt style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Keywords</dt>
        <dd style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.9rem', textAlign: 'right' }}>
          {ticket.plan.keywords.join(', ') || '—'}
        </dd>
      </div>
      <div style={{ ...ROW, backgroundColor: 'var(--glass-bg)', border: '1px solid var(--border-light)' }}>
        <dt style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Engine · confidence</dt>
        <dd style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.9rem' }}>
          {ticket.plan.engine === 'gemini' ? 'Gemini' : 'Offline rules'} · {Math.round(ticket.plan.confidence * 100)}%
        </dd>
      </div>
      {ticket.plan.severityRationale.length > 0 && (
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
          Why: {ticket.plan.severityRationale.join('; ')}
        </p>
      )}
    </dl>
  );
}

function OverrideFields({
  category,
  severity,
  onCategory,
  onSeverity,
}: {
  readonly category: IssueCategory;
  readonly severity: Severity;
  readonly onCategory: (value: IssueCategory) => void;
  readonly onSeverity: (value: Severity) => void;
}) {
  return (
    <fieldset
      style={{
        border: '1px solid var(--border-medium)',
        borderRadius: '10px',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}
    >
      <legend style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', padding: '0 0.25rem' }}>
        Override the AI decision
      </legend>
      <label className="smd-label" htmlFor="ov-category">
        Category
      </label>
      <select
        id="ov-category"
        className="smd-field"
        value={category}
        onChange={(event) => {
          onCategory(event.target.value as IssueCategory);
        }}
      >
        {ISSUE_CATEGORIES.map((value) => (
          <option key={value} value={value}>
            {categoryLabel(value)}
          </option>
        ))}
      </select>
      <label className="smd-label" htmlFor="ov-severity">
        Severity
      </label>
      <select
        id="ov-severity"
        className="smd-field"
        value={severity}
        onChange={(event) => {
          onSeverity(event.target.value as Severity);
        }}
      >
        {SEVERITY_LEVELS.map((value) => (
          <option key={value} value={value}>
            {severityTone(value).label}
          </option>
        ))}
      </select>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
        Department routing is recomputed from your decision.
      </p>
    </fieldset>
  );
}

function approveLabel(approved: boolean, overriding: boolean): string {
  if (approved) {
    return 'Triage Approved';
  }
  return overriding ? 'Save Override & Approve' : 'Approve AI Triage';
}

function approvalNotice(report: CivicReport): string {
  const how = report.aiOverridden ? ' with your override' : '';
  return `${report.ticketId} approved${how}. It is ready for routing to ${report.plan.department.name}.`;
}

/** Human-in-the-loop review: approve the AI triage as-is or override category / severity. */
export function IssueCategorizationView({ focusTicket }: { readonly focusTicket: string | null }) {
  const { reports, loading, replace } = useReports();
  const [selectedId, setSelectedId] = useState<string | null>(focusTicket);
  const [overriding, setOverriding] = useState(false);
  const [category, setCategory] = useState<IssueCategory>('OTHER');
  const [severity, setSeverity] = useState<Severity>('LOW');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const pending = useMemo(() => reports.filter((report) => report.status === 'PENDING_TRIAGE'), [reports]);
  const ticket = reports.find((report) => report.ticketId === selectedId) ?? pending[0] ?? null;

  // Reset the override form whenever a different ticket is shown (adjusting state during render).
  const [syncedId, setSyncedId] = useState<string | null>(null);
  if (ticket && ticket.ticketId !== syncedId) {
    setSyncedId(ticket.ticketId);
    setCategory(ticket.category);
    setSeverity(ticket.severity);
  }

  const approve = async (override: boolean) => {
    if (!ticket) {
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const body = override ? { category, severity } : {};
      const { report } = await apiFetch<{ report: CivicReport }>(
        `/api/reports/${ticket.ticketId}/review`,
        'POST',
        body,
      );
      replace(report);
      setSelectedId(report.ticketId);
      setOverriding(false);
      setNotice({
        tone: 'success',
        text: approvalNotice(report),
      });
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  if (!loading && !ticket) {
    return (
      <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
        <h2 className="section-title">Issue Categorization Review</h2>
        <div className="dashboard-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No citizen reports in the queue yet. Submit one from a citizen account to see live Gemini triage.
        </div>
      </div>
    );
  }

  const approved = ticket !== null && ticket.status !== 'PENDING_TRIAGE';
  const disabled = !ticket || approved || busy;
  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <HeaderRow title="Issue Categorization Review">
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          Reviewing ticket
          <select
            className="smd-field"
            style={{ width: 'auto', padding: '0.5rem 0.75rem' }}
            value={ticket?.ticketId ?? ''}
            onChange={(event) => {
              setSelectedId(event.target.value);
            }}
          >
            {reports.map((report) => (
              <option key={report.ticketId} value={report.ticketId}>
                {report.ticketId} · {statusTone(report.status).label}
              </option>
            ))}
          </select>
        </label>
      </HeaderRow>
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      {ticket && <EmergencyBanner plan={ticket.plan} />}
      <div className="dashboard-card" style={{ padding: '2rem' }}>
        <div className="categorization-flex" style={{ flexWrap: 'wrap' }}>
          <TranscriptPanel ticket={ticket} />
          <div style={{ flex: 1, minWidth: 'min(300px, 100%)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', fontWeight: 500, color: 'var(--text-main)' }}>
              AI Extracted Categories
            </h3>
            {ticket && !overriding && <AiDecisionSummary ticket={ticket} />}
            {ticket && overriding && (
              <OverrideFields
                category={category}
                severity={severity}
                onCategory={setCategory}
                onSeverity={setSeverity}
              />
            )}

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => void approve(overriding)}
                disabled={disabled}
                style={{
                  flex: 1,
                  padding: '0.8rem',
                  background: approved ? '#047857' : 'linear-gradient(to right, #4f46e5, #7c3aed)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 500,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                {busy && <SpinIcon />}
                {approveLabel(approved, overriding)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOverriding((value) => !value);
                }}
                disabled={disabled}
                aria-pressed={overriding}
                style={{
                  flex: 1,
                  padding: '0.8rem',
                  background: 'transparent',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-medium)',
                  borderRadius: '8px',
                  fontWeight: 500,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  opacity: disabled ? 0.5 : 1,
                }}
              >
                {overriding ? 'Cancel Override' : 'Override AI'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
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
