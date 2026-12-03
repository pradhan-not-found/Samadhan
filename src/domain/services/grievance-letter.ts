import { categoryLabel } from '@/domain/models/labels';
import type { TriagePlan } from '@/domain/models/triage';

function formatLocation(plan: TriagePlan): string {
  const parts = [plan.location.description, plan.location.landmark, plan.location.city].filter(
    (part) => part.length > 0,
  );
  if (plan.coordinates) {
    const { latitude, longitude } = plan.coordinates;
    parts.push(`GPS ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
  }
  return parts.length > 0 ? parts.join(', ') : 'Not specified (to be confirmed)';
}

/**
 * Drafts a formal grievance the citizen can file with the ward office or CPGRAMS.
 * Only verified plan fields are used; nothing is invented beyond the triage output.
 */
export function draftGrievanceLetter(plan: TriagePlan): string {
  const date = plan.createdAt.slice(0, 10);
  const facts = plan.evidence
    .filter((record) => record.status === 'VERIFIED' || record.status === 'CONSISTENT')
    .map((record) => `  • ${record.statement}`);
  const requested = plan.actions
    .filter((step) => step.actor !== 'CITIZEN')
    .map((step) => `  • ${step.title}: ${step.detail}`);

  return [
    `To: ${plan.department.name}`,
    `Via: ${plan.department.channel}`,
    `Date: ${date}`,
    `Reference: ${plan.ticketId}`,
    '',
    `Subject: ${categoryLabel(plan.category)} (severity ${plan.severity}). Request for action`,
    '',
    'Respected Sir/Madam,',
    '',
    `I wish to report the following issue: ${plan.englishTranslation || plan.summary}`,
    '',
    `Location: ${formatLocation(plan)}`,
    '',
    'Verified details:',
    ...(facts.length > 0 ? facts : ['  • Details as described above.']),
    '',
    'Action requested:',
    ...(requested.length > 0 ? requested : ['  • Inspection and resolution at the earliest.']),
    '',
    'I request that this be resolved urgently and that I be informed of the action taken.',
    '',
    'Yours faithfully,',
    'A concerned citizen',
  ].join('\n');
}
