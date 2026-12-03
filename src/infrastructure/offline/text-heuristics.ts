import type { HealthRecord } from '@/domain/models/triage';

const CITIES = [
  'Kolkata',
  'Howrah',
  'Delhi',
  'New Delhi',
  'Mumbai',
  'Bengaluru',
  'Bangalore',
  'Chennai',
  'Hyderabad',
  'Pune',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
  'Patna',
  'Bhubaneswar',
  'Guwahati',
  'Siliguri',
  'Durgapur',
  'Asansol',
  'Kochi',
  'Indore',
  'Bhopal',
  'Nagpur',
  'Surat',
  'Chandigarh',
  'Ranchi',
  'Varanasi',
  'Kanpur',
  'Noida',
  'Gurugram',
];

const LANDMARK_PATTERN = /\b(?:near|opposite|behind|beside|outside|next to)\s+([^.,;\n]{3,60})/i;
const MEDICATION_PATTERN = /\b([A-Z][a-zA-Z]{2,}(?:\s[A-Z][a-zA-Z]+)?\s\d+(?:\.\d+)?\s?(?:mg|mcg|ml|g|IU))\b/g;
const ALLERGY_PATTERN = /allerg(?:y|ic)\s(?:to\s)?([^.;\n]{2,60})/gi;

const CONDITIONS: readonly (readonly [string, RegExp])[] = [
  ['Diabetes', /diabet|\bsugar\b|मधुमेह/iu],
  ['Hypertension', /hypertension|\bhigh bp\b|blood pressure/iu],
  ['Asthma', /asthma|দমা|दमा/iu],
  ['Heart disease', /cardiac|heart disease|angina|bypass/iu],
  ['Kidney disease', /kidney|renal|dialysis/iu],
  ['Tuberculosis', /tuberculosis|\btb\b/iu],
  ['Pregnancy', /pregnan|गर्भवती|গর্ভবতী/iu],
];

export function findCity(text: string): string {
  const lower = text.toLowerCase();
  return CITIES.find((city) => lower.includes(city.toLowerCase())) ?? '';
}

export function extractLandmark(text: string): string {
  const match = LANDMARK_PATTERN.exec(text);
  return match?.[1]?.trim() ?? '';
}

function unique(values: readonly string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter((value) => value.length > 0))];
}

/** Lightweight parser for messy medical notes: medications with doses, allergies, conditions. */
export function extractHealthRecord(text: string): HealthRecord {
  const medications = unique([...text.matchAll(MEDICATION_PATTERN)].map((match) => match[1] ?? ''));
  const allergies = unique([...text.matchAll(ALLERGY_PATTERN)].map((match) => match[1] ?? ''));
  const conditions = CONDITIONS.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
  return {
    conditions: conditions.slice(0, 10),
    medications: medications.slice(0, 15),
    allergies: allergies.slice(0, 10),
  };
}
