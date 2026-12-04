import { categoryLabel, severityTone } from '../lib/presentation';
import type { TriagePlan } from '../lib/types';
import styles from './TriagePlanCard.module.css';

const STATUS_CLASS = {
  VERIFIED: styles.verified,
  CONSISTENT: styles.consistent,
  UNVERIFIED: styles.unverified,
  CONFLICT: styles.conflict,
} as const;
const URGENCY_LABEL = { IMMEDIATE: 'Now', WITHIN_24H: '24 h', ROUTINE: 'Routine' } as const;

/** Life-safety banner shown whenever the deterministic pre-screen or Gemini flags danger. */
export function EmergencyBanner({ plan }: { readonly plan: TriagePlan }) {
  if (!plan.lifeThreatening && plan.severity !== 'CRITICAL') {
    return null;
  }
  return (
    <div className="smd-emergency" role="alert">
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#dc2626"
        strokeWidth="2"
        aria-hidden="true"
        className={styles.alertIcon}
      >
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <div>
        <strong>Possible emergency. If anyone is in danger, call now:</strong>
        <div className={styles.contacts}>
          {plan.emergencyContacts.map((contact) => (
            <a key={contact.number} href={`tel:${contact.number}`}>
              {contact.label} · {contact.number}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The verified action plan returned for a submission: what Gemini understood and what happens next. */
export function TriagePlanCard({ plan }: { readonly plan: TriagePlan }) {
  const severity = severityTone(plan.severity);
  return (
    <section className={`dashboard-card animate-fade-in ${styles.card}`} aria-labelledby="plan-heading">
      <EmergencyBanner plan={plan} />
      <div className={styles.header}>
        <div>
          <div className={styles.ticket}>Ticket {plan.ticketId}</div>
          <h3 id="plan-heading" className={styles.summary}>
            {plan.summary}
          </h3>
        </div>
        <div className={styles.chips}>
          <span className="smd-chip" style={{ color: severity.color, background: severity.bg }}>
            {severity.label} priority
          </span>
          <span className={`smd-chip ${styles.categoryChip}`}>{categoryLabel(plan.category)}</span>
          <span className={`smd-chip ${styles.engineChip}`}>
            {plan.engine === 'gemini' ? `Gemini · ${plan.model}` : 'Offline safety rules'} ·{' '}
            {Math.round(plan.confidence * 100)}% confidence
          </span>
        </div>
      </div>

      {plan.degraded && (
        <p className="smd-alert smd-alert-info">
          Gemini was unavailable, so the offline safety rules triaged this report. An officer will review it.
        </p>
      )}

      <div className={`smd-two-col ${styles.columns}`}>
        <div>
          <h4 className={styles.columnHeading}>Routed to</h4>
          <div className={styles.department}>{plan.department.name}</div>
          <div className={styles.note}>{plan.department.channel}</div>
          {plan.detectedLanguage !== 'English' && plan.englishTranslation && (
            <p className={styles.spacedNote}>
              <strong>{plan.detectedLanguage} → English:</strong> {plan.englishTranslation}
            </p>
          )}
        </div>
        <div>
          <h4 className={styles.columnHeading}>Next actions</h4>
          <ol className={styles.actions}>
            {plan.actions.slice(0, 4).map((action) => (
              <li key={action.title}>
                <strong>{action.title}</strong> <span className={styles.muted}>({URGENCY_LABEL[action.urgency]})</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <details>
        <summary className={styles.evidenceToggle}>Evidence ledger ({plan.evidence.length})</summary>
        <ul className={`smd-evidence-list ${styles.evidenceList}`}>
          {plan.evidence.map((item) => (
            <li key={`${item.source}-${item.statement}`}>
              <span>{item.statement}</span>
              <strong className={`${styles.status} ${STATUS_CLASS[item.status]}`}>{item.status}</strong>
            </li>
          ))}
        </ul>
      </details>
      {plan.requiresHumanReview && (
        <p className={styles.spacedNote}>Flagged for officer review: {plan.reviewReasons.join('; ')}</p>
      )}
    </section>
  );
}
