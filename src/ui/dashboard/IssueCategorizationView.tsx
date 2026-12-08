'use client';

import { useMemo, useState } from 'react';
import { ISSUE_CATEGORIES, SEVERITY_LEVELS } from '@/domain/models/triage';
import { apiFetch, errorMessage } from '../lib/api-client';
import { categoryLabel, severityTone, statusTone } from '../lib/presentation';
import type { CivicReport, IssueCategory, Severity } from '../lib/types';
import { Alert, SpinIcon, useReports } from './shared';
import { EmergencyBanner } from './TriagePlanCard';
import { HeaderRow, SeverityPill, type Notice } from './AdminWidgets';
import { cx } from '../lib/cx';
import panels from './panels.module.css';
import styles from './IssueCategorizationView.module.css';

function TranscriptPanel({ ticket }: { readonly ticket: CivicReport | null }) {
  return (
    <div className={panels.column}>
      <h3 className={panels.panelTitle}>Citizen&apos;s Report Transcript</h3>
      <div className={styles.transcript}>
        {ticket ? `“${ticket.text}”` : 'Loading report…'}
        {ticket && ticket.plan.detectedLanguage !== 'English' && (
          <p className={styles.translation}>
            <strong>Gemini translation ({ticket.plan.detectedLanguage}):</strong> {ticket.plan.englishTranslation}
          </p>
        )}
      </div>
      {ticket?.imageDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- data URL evidence
        <img src={ticket.imageDataUrl} alt={`Citizen photo evidence for ${ticket.ticketId}`} className={styles.photo} />
      )}
      <div className={styles.location}>
        <div className={styles.locationTitle}>Location Data Attached</div>
        <div className={styles.locationText}>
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
    <dl className={styles.decisions}>
      <div className={cx(styles.row, styles.rowCategory)}>
        <dt className={styles.termCategory}>Primary Category</dt>
        <dd className={styles.value}>{categoryLabel(ticket.category)}</dd>
      </div>
      <div className={cx(styles.row, styles.rowSeverity)}>
        <dt className={styles.termSeverity}>Severity</dt>
        <dd className={styles.bare}>
          <SeverityPill severity={ticket.severity} />
        </dd>
      </div>
      <div className={cx(styles.row, styles.rowNeutral)}>
        <dt className={styles.termNeutral}>Keywords</dt>
        <dd className={cx(styles.valueSmall, styles.valueEnd)}>{ticket.plan.keywords.join(', ') || '—'}</dd>
      </div>
      <div className={cx(styles.row, styles.rowNeutral)}>
        <dt className={styles.termNeutral}>Engine · confidence</dt>
        <dd className={styles.valueSmall}>
          {ticket.plan.engine === 'gemini' ? 'Gemini' : 'Offline rules'} · {Math.round(ticket.plan.confidence * 100)}%
        </dd>
      </div>
      {ticket.plan.severityRationale.length > 0 && (
        <div>
          <dt className="sr-only">Severity rationale</dt>
          <dd className={panels.note}>Why: {ticket.plan.severityRationale.join('; ')}</dd>
        </div>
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
    <fieldset className={styles.override}>
      <legend className={styles.overrideLegend}>Override the AI decision</legend>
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
      <p className={styles.hint}>Department routing is recomputed from your decision.</p>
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
      <div className="animate-fade-in smd-view">
        <h2 className="section-title">Issue Categorization Review</h2>
        <div className={cx('dashboard-card', styles.empty)}>
          No citizen reports in the queue yet. Submit one from a citizen account to see live Gemini triage.
        </div>
      </div>
    );
  }

  const approved = ticket !== null && ticket.status !== 'PENDING_TRIAGE';
  const disabled = !ticket || approved || busy;
  return (
    <div className="animate-fade-in smd-view">
      <HeaderRow title="Issue Categorization Review">
        <label className={styles.picker}>
          Reviewing ticket
          <select
            className={cx('smd-field', styles.ticketSelect)}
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
      <div className={cx('dashboard-card', panels.card)}>
        <div className={cx('categorization-flex', panels.wrap)}>
          <TranscriptPanel ticket={ticket} />
          <div className={panels.column}>
            <h3 className={panels.panelTitle}>AI Extracted Categories</h3>
            {ticket && !overriding && <AiDecisionSummary ticket={ticket} />}
            {ticket && overriding && (
              <OverrideFields
                category={category}
                severity={severity}
                onCategory={setCategory}
                onSeverity={setSeverity}
              />
            )}

            <div className={panels.actions}>
              <button
                type="button"
                onClick={() => void approve(overriding)}
                disabled={disabled}
                className={cx(panels.primaryAction, approved && panels.done, styles.withIcon)}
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
                className={panels.secondaryAction}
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
