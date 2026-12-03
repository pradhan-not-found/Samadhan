import type { Department, IssueCategory } from '@/domain/models/triage';
import { HELPLINES } from './helplines';

const MUNICIPAL_CHANNEL = 'Municipal corporation ward office · escalate via CPGRAMS (pgportal.gov.in)';

const MUNICIPAL_WORKS: Department = {
  code: 'MUN-PWD',
  name: 'Municipal Public Works (Roads & Drains)',
  channel: MUNICIPAL_CHANNEL,
  contacts: [],
};

/** Deterministic category → responsible authority table (AI never picks the department). */
const ROUTING_TABLE: Readonly<Record<IssueCategory, Department>> = {
  MEDICAL_EMERGENCY: {
    code: 'EMS-108',
    name: 'Emergency Medical Services',
    channel: 'Dispatch through 108 / 112 ERSS',
    contacts: [HELPLINES.AMBULANCE, HELPLINES.ERSS],
  },
  FIRE_HAZARD: {
    code: 'FIRE-101',
    name: 'Fire & Emergency Services',
    channel: 'Dispatch through 101 / 112 ERSS',
    contacts: [HELPLINES.FIRE, HELPLINES.ERSS],
  },
  ROAD_ACCIDENT: {
    code: 'TRAFFIC-POL',
    name: 'Traffic Police & Ambulance',
    channel: 'Dispatch through 112 ERSS; highways via 1033',
    contacts: [HELPLINES.AMBULANCE, HELPLINES.ERSS, HELPLINES.HIGHWAY],
  },
  FLOOD_WEATHER: {
    code: 'DM-CELL',
    name: 'District Disaster Management Authority',
    channel: 'District control room · NDMA 1078',
    contacts: [HELPLINES.DISASTER, HELPLINES.ERSS],
  },
  ELECTRICAL_HAZARD: {
    code: 'DISCOM-EMG',
    name: 'Electricity Distribution Company (Emergency)',
    channel: 'DISCOM fault desk 1912 · 112 if anyone is in danger',
    contacts: [HELPLINES.ERSS, HELPLINES.ELECTRICITY],
  },
  GAS_LEAK: {
    code: 'LPG-1906',
    name: 'LPG Emergency Service',
    channel: 'Oil-company emergency line 1906 · Fire 101',
    contacts: [HELPLINES.LPG, HELPLINES.FIRE],
  },
  PUBLIC_SAFETY: {
    code: 'POLICE-100',
    name: 'Local Police Station',
    channel: 'Dispatch through 112 ERSS',
    contacts: [HELPLINES.POLICE, HELPLINES.ERSS],
  },
  WOMEN_CHILD_SAFETY: {
    code: 'WCD-181',
    name: 'Women & Child Protection Services',
    channel: 'Women Helpline 181 · Childline 1098 · 112',
    contacts: [HELPLINES.WOMEN, HELPLINES.CHILD, HELPLINES.ERSS],
  },
  MENTAL_HEALTH: {
    code: 'TELE-MANAS',
    name: 'Tele-MANAS (National Tele Mental Health)',
    channel: 'Free 24×7 counselling on 14416',
    contacts: [HELPLINES.TELE_MANAS, HELPLINES.ERSS],
  },
  PUBLIC_HEALTH: {
    code: 'MUN-HEALTH',
    name: 'Municipal Health Department',
    channel: MUNICIPAL_CHANNEL,
    contacts: [HELPLINES.AMBULANCE],
  },
  ROAD_INFRASTRUCTURE: MUNICIPAL_WORKS,
  WATER_SUPPLY: {
    code: 'MUN-WATER',
    name: 'Municipal Water Supply Department',
    channel: MUNICIPAL_CHANNEL,
    contacts: [],
  },
  SANITATION_WASTE: {
    code: 'MUN-SWM',
    name: 'Solid Waste Management & Sanitation',
    channel: MUNICIPAL_CHANNEL,
    contacts: [],
  },
  STREETLIGHT_POWER: {
    code: 'DISCOM-SVC',
    name: 'Electricity Distribution Company (Service)',
    channel: 'DISCOM complaint line 1912',
    contacts: [HELPLINES.ELECTRICITY],
  },
  OTHER: {
    code: 'MUN-GEN',
    name: 'Municipal Grievance Cell',
    channel: MUNICIPAL_CHANNEL,
    contacts: [],
  },
};

export function routeToDepartment(category: IssueCategory): Department {
  return ROUTING_TABLE[category];
}
