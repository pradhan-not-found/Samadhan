'use client';

import { useState, type SyntheticEvent, type ReactNode } from 'react';
import { Avatar } from '../brand/Avatar';
import { apiFetch, errorMessage } from '../lib/api-client';
import { categoryLabel, severityTone, statusTone } from '../lib/presentation';
import type { CivicReport, SessionUser } from '../lib/types';
import { Alert, SpinIcon, useDashboard, ViewHeader } from './shared';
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

export function timelineFor(report: CivicReport): readonly Step[] {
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
    <div className="dashboard-card" style={{ padding: '1.75rem' }}>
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
    <div className="dashboard-card" style={{ padding: '1.75rem' }}>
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
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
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

type Editable = Pick<SessionUser, 'name' | 'ward' | 'stateRegion' | 'bio'>;

function Field({
  id,
  label,
  value,
  editing,
  onChange,
  multiline,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly editing: boolean;
  readonly onChange?: (value: string) => void;
  readonly multiline?: boolean;
}) {
  const labelStyle = {
    display: 'block',
    marginBottom: '0.4rem',
    fontSize: '0.75rem',
    fontWeight: 500,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  } as const;
  const readOnly: ReactNode = (
    <div
      style={{
        padding: '0.75rem 0.9rem',
        backgroundColor: 'var(--glass-bg)',
        borderRadius: '9px',
        border: '1px solid var(--border-light)',
        fontSize: '0.875rem',
        color: value ? 'var(--text-main)' : 'var(--text-muted)',
        minHeight: multiline ? '80px' : '42px',
      }}
    >
      {value || 'Not set'}
    </div>
  );
  if (!editing || !onChange) {
    return (
      <div style={{ gridColumn: multiline ? '1 / -1' : undefined }}>
        <span style={labelStyle}>{label}</span>
        {readOnly}
      </div>
    );
  }
  return (
    <div style={{ gridColumn: multiline ? '1 / -1' : undefined }}>
      <label htmlFor={id} style={labelStyle}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className="smd-field"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          maxLength={400}
          style={{ height: '80px', resize: 'none' }}
        />
      ) : (
        <input
          id={id}
          className="smd-field"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          maxLength={80}
        />
      )}
    </div>
  );
}

export function ProfileView() {
  const { user, setUser } = useDashboard();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Editable>({
    name: user.name,
    ward: user.ward,
    stateRegion: user.stateRegion,
    bio: user.bio,
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const set = (key: keyof Editable) => (value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const result = await apiFetch<{ user: SessionUser }>('/api/profile', 'PUT', draft);
      setUser({ ...result.user, impactScore: user.impactScore });
      setEditing(false);
      setNotice({ tone: 'success', text: 'Profile saved.' });
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setSaving(false);
    }
  };

  const secondaryButton = {
    padding: '0.6rem 1.2rem',
    backgroundColor: 'var(--glass-bg)',
    border: '1px solid var(--border-medium)',
    borderRadius: '9px',
    color: 'var(--text-main)',
    fontSize: '0.85rem',
    cursor: 'pointer',
    fontWeight: 500,
  } as const;
  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <ViewHeader
        title="My Profile"
        subtitle="Manage your account details and preferences"
        actions={
          editing ? (
            <>
              <button
                type="button"
                style={secondaryButton}
                onClick={() => {
                  setEditing(false);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving}
                style={{
                  padding: '0.6rem 1.5rem',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  border: 'none',
                  borderRadius: '9px',
                  color: '#fff',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                {saving && <SpinIcon />}
                Save Changes
              </button>
            </>
          ) : (
            <button
              type="button"
              style={secondaryButton}
              onClick={() => {
                setEditing(true);
              }}
            >
              Edit Profile
            </button>
          )
        }
      />
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      <div className="smd-profile-grid">
        <div className="dashboard-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <Avatar
              seed={user.name || user.email}
              size={120}
              style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.15)', border: '5px solid rgba(255,255,255,0.6)' }}
            />
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
            {user.name}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', wordBreak: 'break-all' }}>
            {user.email}
          </div>
          <span
            className="smd-chip"
            style={{
              background: 'linear-gradient(135deg, #6366f120, #8b5cf620)',
              border: '1px solid #6366f130',
              color: '#4f46e5',
              padding: '0.3rem 1rem',
            }}
          >
            {user.role === 'admin' ? 'Administrator' : 'Citizen'}
          </span>
          {user.ward && (
            <div
              style={{
                marginTop: '1.25rem',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #6366f120',
                fontSize: '0.8rem',
                color: '#4f46e5',
                fontWeight: 500,
              }}
            >
              {user.ward}, {user.stateRegion}
            </div>
          )}
        </div>
        <div className="dashboard-card" style={{ padding: '1.75rem' }}>
          <h3
            style={{
              fontSize: '0.95rem',
              fontWeight: 700,
              color: 'var(--text-main)',
              margin: '0 0 1.5rem',
              paddingBottom: '1rem',
              borderBottom: '1px solid var(--border-light)',
            }}
          >
            Personal Information
          </h3>
          <div className="smd-two-col">
            <Field id="pf-name" label="Full Name" value={draft.name} editing={editing} onChange={set('name')} />
            <Field id="pf-email" label="Email Address" value={user.email} editing={false} />
            <Field
              id="pf-role"
              label="Role"
              value={user.role === 'admin' ? 'Department admin' : 'Citizen'}
              editing={false}
            />
            <Field id="pf-ward" label="Ward / Sector" value={draft.ward} editing={editing} onChange={set('ward')} />
            <Field
              id="pf-state"
              label="State"
              value={draft.stateRegion}
              editing={editing}
              onChange={set('stateRegion')}
            />
            <Field id="pf-bio" label="Bio" value={draft.bio} editing={editing} onChange={set('bio')} multiline />
          </div>
          <p style={{ marginTop: '1.25rem', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
            AI features use Samadhan&apos;s server-side Gemini key. No API key is ever stored in your browser. Role
            changes require an administrator.
          </p>
        </div>
      </div>
    </div>
  );
}
