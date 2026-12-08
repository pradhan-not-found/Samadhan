'use client';

import { ISSUE_CATEGORIES, SEVERITY_LEVELS } from '@/domain/models/triage';
import { categoryLabel, severityTone } from '../lib/presentation';
import type { CivicReport, IssueCategory, Severity } from '../lib/types';
import { SeverityPill } from './AdminWidgets';
import { cx } from '../lib/cx';
import panels from './panels.module.css';
import styles from './IssueCategorizationView.module.css';

/** The citizen's original text, translation, photo and location for the ticket under review. */
export function TranscriptPanel({ ticket }: { readonly ticket: CivicReport | null }) {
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

/** The AI triage decision (category, severity, keywords, engine) as a description list. */
export function AiDecisionSummary({ ticket }: { readonly ticket: CivicReport }) {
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

/** Category / severity selects that override the AI decision. */
export function OverrideFields({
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
