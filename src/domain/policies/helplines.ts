import type { EmergencyContact } from '@/domain/models/triage';

/**
 * National Indian helplines that are valid across states. Every number here is
 * a published Government of India / national service line; state-specific
 * numbers are intentionally excluded so the app never routes to a dead line.
 */
export const HELPLINES = {
  ERSS: { label: 'Emergency Response (ERSS)', number: '112' },
  POLICE: { label: 'Police', number: '100' },
  FIRE: { label: 'Fire Services', number: '101' },
  AMBULANCE: { label: 'Ambulance', number: '108' },
  WOMEN: { label: 'Women Helpline', number: '181' },
  CHILD: { label: 'Childline', number: '1098' },
  TELE_MANAS: { label: 'Tele-MANAS mental health', number: '14416' },
  LPG: { label: 'LPG Emergency', number: '1906' },
  ELECTRICITY: { label: 'Electricity Complaints', number: '1912' },
  DISASTER: { label: 'NDMA Disaster Helpline', number: '1078' },
  HIGHWAY: { label: 'National Highway Helpline', number: '1033' },
} as const satisfies Record<string, EmergencyContact>;

export function uniqueContacts(contacts: readonly EmergencyContact[]): EmergencyContact[] {
  const seen = new Set<string>();
  return contacts.filter((contact) => {
    if (seen.has(contact.number)) {
      return false;
    }
    seen.add(contact.number);
    return true;
  });
}
