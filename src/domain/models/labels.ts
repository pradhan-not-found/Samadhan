import type { IssueCategory } from './triage';

const CATEGORY_LABELS: Readonly<Record<IssueCategory, string>> = {
  MEDICAL_EMERGENCY: 'Medical emergency',
  FIRE_HAZARD: 'Fire hazard',
  ROAD_ACCIDENT: 'Road accident',
  FLOOD_WEATHER: 'Flood / severe weather',
  ELECTRICAL_HAZARD: 'Electrical hazard',
  GAS_LEAK: 'Gas leak',
  PUBLIC_SAFETY: 'Public safety',
  WOMEN_CHILD_SAFETY: 'Women & child safety',
  MENTAL_HEALTH: 'Mental health crisis',
  PUBLIC_HEALTH: 'Public health',
  ROAD_INFRASTRUCTURE: 'Roads & drains',
  WATER_SUPPLY: 'Water supply',
  SANITATION_WASTE: 'Sanitation & waste',
  STREETLIGHT_POWER: 'Streetlight / power supply',
  OTHER: 'General civic issue',
};

export function categoryLabel(category: IssueCategory): string {
  return CATEGORY_LABELS[category];
}
