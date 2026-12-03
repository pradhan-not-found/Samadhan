import { categoryLabel, severityTone } from '../lib/presentation';
import type { TriagePlan } from '../lib/types';

const STATUS_COLORS = {
  VERIFIED: '#047857',
  CONSISTENT: '#2563eb',
  UNVERIFIED: '#b45309',
  CONFLICT: '#dc2626',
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
        style={{ flexShrink: 0, marginTop: '2px' }}
      >
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <div>
        <strong>Possible emergency. If anyone is in danger, call now:</strong>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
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
    <section
      className="dashboard-card animate-fade-in"
      style={{ padding: '1.5rem', marginBottom: '2rem' }}
      aria-labelledby="plan-heading"
    >
      <EmergencyBanner plan={plan} />
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
          marginBottom: '1rem',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            Ticket {plan.ticketId}
          </div>
          <h3 id="plan-heading" style={{ margin: '0.25rem 0 0', fontSize: '1.15rem', color: 'var(--text-main)' }}>
            {plan.summary}
          </h3>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <span className="smd-chip" style={{ color: severity.color, background: severity.bg }}>
            {severity.label} priority
          </span>
          <span className="smd-chip" style={{ color: '#4f46e5', background: '#6366f115' }}>
            {categoryLabel(plan.category)}
          </span>
          <span className="smd-chip" style={{ color: 'var(--text-muted)', background: 'var(--glass-bg)' }}>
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

      <div className="smd-two-col" style={{ marginBottom: '1rem' }}>
        <div>
          <h4
            style={{
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              margin: '0 0 0.5rem',
            }}
          >
            Routed to
          </h4>
          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{plan.department.name}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{plan.department.channel}</div>
          {plan.detectedLanguage !== 'English' && plan.englishTranslation && (
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
              <strong>{plan.detectedLanguage} → English:</strong> {plan.englishTranslation}
            </p>
          )}
        </div>
        <div>
          <h4
            style={{
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              margin: '0 0 0.5rem',
            }}
          >
            Next actions
          </h4>
          <ol
            style={{
              margin: 0,
              paddingLeft: '1.1rem',
              fontSize: '0.85rem',
              color: 'var(--text-main)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
            }}
          >
            {plan.actions.slice(0, 4).map((action) => (
              <li key={action.title}>
                <strong>{action.title}</strong>{' '}
                <span style={{ color: 'var(--text-muted)' }}>({URGENCY_LABEL[action.urgency]})</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <details>
        <summary style={{ cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
          Evidence ledger ({plan.evidence.length})
        </summary>
        <ul className="smd-evidence-list" style={{ marginTop: '0.75rem' }}>
          {plan.evidence.map((item) => (
            <li key={`${item.source}-${item.statement}`}>
              <span>{item.statement}</span>
              <strong style={{ color: STATUS_COLORS[item.status], whiteSpace: 'nowrap' }}>{item.status}</strong>
            </li>
          ))}
        </ul>
      </details>
      {plan.requiresHumanReview && (
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
          Flagged for officer review: {plan.reviewReasons.join('; ')}
        </p>
      )}
    </section>
  );
}
