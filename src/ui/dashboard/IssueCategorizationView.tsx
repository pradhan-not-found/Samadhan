'use client';

import { statusTone } from '../lib/presentation';
import type { CivicReport } from '../lib/types';
import { Alert, SpinIcon } from './shared';
import { EmergencyBanner } from './TriagePlanCard';
import { HeaderRow } from './AdminWidgets';
import { cx } from '../lib/cx';
import { AiDecisionSummary, OverrideFields, TranscriptPanel } from './IssueCategorizationView.parts';
import { useIssueReview, type IssueReview } from './use-issue-review';
import panels from './panels.module.css';
import styles from './IssueCategorizationView.module.css';

function approveLabel(approved: boolean, overriding: boolean): string {
  if (approved) {
    return 'Triage Approved';
  }
  return overriding ? 'Save Override & Approve' : 'Approve AI Triage';
}

function EmptyQueue() {
  return (
    <div className="animate-fade-in smd-view">
      <h2 className="section-title">Issue Categorization Review</h2>
      <div className={cx('dashboard-card', styles.empty)}>
        No citizen reports in the queue yet. Submit one from a citizen account to see live Gemini triage.
      </div>
    </div>
  );
}

function TicketPicker({
  reports,
  value,
  onSelect,
}: {
  readonly reports: readonly CivicReport[];
  readonly value: string;
  readonly onSelect: (ticketId: string) => void;
}) {
  return (
    <label className={styles.picker}>
      Reviewing ticket
      <select
        className={cx('smd-field', styles.ticketSelect)}
        value={value}
        onChange={(event) => {
          onSelect(event.target.value);
        }}
      >
        {reports.map((report) => (
          <option key={report.ticketId} value={report.ticketId}>
            {report.ticketId} · {statusTone(report.status).label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ReviewActions({ review }: { readonly review: IssueReview }) {
  const { approved, overriding, disabled, busy } = review;
  return (
    <div className={panels.actions}>
      <button
        type="button"
        onClick={() => void review.approve(overriding)}
        disabled={disabled}
        className={cx(panels.primaryAction, approved && panels.done, styles.withIcon)}
      >
        {busy && <SpinIcon />}
        {approveLabel(approved, overriding)}
      </button>
      <button
        type="button"
        onClick={review.toggleOverride}
        disabled={disabled}
        aria-pressed={overriding}
        className={panels.secondaryAction}
      >
        {overriding ? 'Cancel Override' : 'Override AI'}
      </button>
    </div>
  );
}

function DecisionColumn({ review }: { readonly review: IssueReview }) {
  const { ticket, overriding } = review;
  return (
    <div className={panels.column}>
      <h3 className={panels.panelTitle}>AI Extracted Categories</h3>
      {ticket && !overriding && <AiDecisionSummary ticket={ticket} />}
      {ticket && overriding && (
        <OverrideFields
          category={review.category}
          severity={review.severity}
          onCategory={review.setCategory}
          onSeverity={review.setSeverity}
        />
      )}

      <ReviewActions review={review} />
    </div>
  );
}

/** Human-in-the-loop review: approve the AI triage as-is or override category / severity. */
export function IssueCategorizationView({ focusTicket }: { readonly focusTicket: string | null }) {
  const review = useIssueReview(focusTicket);
  const { ticket, notice } = review;

  if (!review.loading && !ticket) {
    return <EmptyQueue />;
  }

  return (
    <div className="animate-fade-in smd-view">
      <HeaderRow title="Issue Categorization Review">
        <TicketPicker reports={review.reports} value={ticket?.ticketId ?? ''} onSelect={review.setSelectedId} />
      </HeaderRow>
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      {ticket && <EmergencyBanner plan={ticket.plan} />}
      <div className={cx('dashboard-card', panels.card)}>
        <div className={cx('categorization-flex', panels.wrap)}>
          <TranscriptPanel ticket={ticket} />
          <DecisionColumn review={review} />
        </div>
      </div>
    </div>
  );
}
