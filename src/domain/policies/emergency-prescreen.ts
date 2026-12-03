import type { EmergencyContact, IssueCategory, Severity } from '@/domain/models/triage';
import { maxSeverity } from '@/domain/models/triage';
import { HELPLINES, uniqueContacts } from './helplines';

export interface RedFlagRule {
  readonly id: string;
  readonly label: string;
  readonly pattern: RegExp;
  readonly minimumSeverity: Severity;
  readonly category: IssueCategory;
  readonly contacts: readonly EmergencyContact[];
}

export interface PreScreenResult {
  readonly flags: readonly RedFlagRule[];
  readonly minimumSeverity: Severity;
  readonly categoryHint: IssueCategory | null;
  readonly contacts: readonly EmergencyContact[];
}

const { ERSS, POLICE, FIRE, AMBULANCE, WOMEN, CHILD, TELE_MANAS, LPG, ELECTRICITY } = HELPLINES;
const { DISASTER, HIGHWAY } = HELPLINES;

/**
 * Deterministic, multilingual (English, Hinglish, Hindi, Bengali) red-flag rules.
 * They run before and independently of the AI so life-safety guidance is never
 * delayed or suppressed by a model error, timeout or prompt-injection attempt.
 * Ordered by priority: the first matching rule provides the category hint.
 */
export const RED_FLAG_RULES: readonly RedFlagRule[] = [
  {
    id: 'self-harm',
    label: 'Risk of self-harm',
    pattern: /suicid|kill myself|end my life|want to die|self[- ]harm|आत्महत्या|मरना चाहता|আত্মহত্যা/iu,
    minimumSeverity: 'CRITICAL',
    category: 'MENTAL_HEALTH',
    contacts: [TELE_MANAS, ERSS],
  },
  {
    id: 'medical-collapse',
    label: 'Possible life-threatening medical event',
    pattern:
      /unconscious|not breathing|collapsed|chest pain|heart attack|seizure|stroke|heavy bleeding|behosh|बेहोश|सांस नहीं|অজ্ঞান|শ্বাস নিচ্ছে না/iu,
    minimumSeverity: 'CRITICAL',
    category: 'MEDICAL_EMERGENCY',
    contacts: [AMBULANCE, ERSS],
  },
  {
    id: 'fire',
    label: 'Fire or smoke reported',
    pattern: /\bfire\b|\bblaze\b|burning|\baag\b|आग|धुआं|আগুন/iu,
    minimumSeverity: 'CRITICAL',
    category: 'FIRE_HAZARD',
    contacts: [FIRE, ERSS],
  },
  {
    id: 'gas-leak',
    label: 'Gas leak',
    pattern: /gas leak|smell of gas|lpg leak|cylinder leak|गैस लीक|গ্যাস লিক/iu,
    minimumSeverity: 'CRITICAL',
    category: 'GAS_LEAK',
    contacts: [LPG, FIRE, ERSS],
  },
  {
    id: 'electrocution',
    label: 'Exposed live wire or electrocution risk',
    pattern:
      /(live|naked|exposed|hanging|fallen|loose|broken|snapped) (electric )?(wire|cable)|electrocut|current lag|करंट|বিদ্যুৎ(স্পৃষ্ট)?|তার ছিঁড়ে/iu,
    minimumSeverity: 'CRITICAL',
    category: 'ELECTRICAL_HAZARD',
    contacts: [ERSS, ELECTRICITY],
  },
  {
    id: 'structural-collapse',
    label: 'Structural collapse',
    pattern: /building collaps|wall collaps|roof (fell|collaps)|इमारत गिर|दीवार गिर|বাড়ি ধসে/iu,
    minimumSeverity: 'CRITICAL',
    category: 'PUBLIC_SAFETY',
    contacts: [ERSS, FIRE, DISASTER],
  },
  {
    id: 'drowning',
    label: 'Drowning or people trapped by water',
    pattern: /drowning|swept away|trapped (in|by) (water|flood)|डूब|ডুবে/iu,
    minimumSeverity: 'CRITICAL',
    category: 'FLOOD_WEATHER',
    contacts: [ERSS, DISASTER],
  },
  {
    id: 'violence',
    label: 'Violence or weapon involved',
    pattern: /assault|stabbed|\bknife\b|\bgun\b|attacked|maar ?peet|मारपीट|হামলা/iu,
    minimumSeverity: 'CRITICAL',
    category: 'PUBLIC_SAFETY',
    contacts: [POLICE, ERSS],
  },
  {
    id: 'women-child-safety',
    label: 'Woman or child at risk',
    pattern:
      /harass|stalk|molest|domestic violence|missing child|child (labour|labor|abuse|missing)|छेड़छाड़|बच्चा लापता|শিশু নিখোঁজ/iu,
    minimumSeverity: 'HIGH',
    category: 'WOMEN_CHILD_SAFETY',
    contacts: [WOMEN, CHILD, ERSS],
  },
  {
    id: 'road-accident',
    label: 'Road accident with possible injuries',
    pattern: /accident|hit by|crash|overturned|durghatna|दुर्घटना|দুর্ঘটনা/iu,
    minimumSeverity: 'HIGH',
    category: 'ROAD_ACCIDENT',
    contacts: [AMBULANCE, ERSS, HIGHWAY],
  },
  {
    id: 'flood',
    label: 'Flooding or waterlogging',
    pattern: /flood|waterlog|water entering (homes|houses)|बाढ़|जलभराव|বন্যা|জল জমে/iu,
    minimumSeverity: 'HIGH',
    category: 'FLOOD_WEATHER',
    contacts: [DISASTER, ERSS],
  },
  {
    id: 'open-manhole',
    label: 'Open manhole or uncovered drain',
    pattern: /open manhole|uncovered (drain|manhole)|manhole (cover )?missing|खुला मैनहोल|ম্যানহোল খোলা/iu,
    minimumSeverity: 'HIGH',
    category: 'ROAD_INFRASTRUCTURE',
    contacts: [ERSS],
  },
];

export function detectRedFlags(narrative: string): PreScreenResult {
  const flags = RED_FLAG_RULES.filter((rule) => rule.pattern.test(narrative));
  const minimumSeverity = flags.reduce<Severity>((current, rule) => maxSeverity(current, rule.minimumSeverity), 'LOW');
  return {
    flags,
    minimumSeverity,
    categoryHint: flags[0]?.category ?? null,
    contacts: uniqueContacts(flags.flatMap((rule) => rule.contacts)),
  };
}
