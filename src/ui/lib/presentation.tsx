import { priorityLabel, statusLabel } from '@/domain/models/report';
import { categoryLabel } from '@/domain/models/labels';
import type { IssueCategory, ReportStatus, Severity } from './types';

export interface Tone {
  /** Bright accent for icons, dots, borders and tints. */
  readonly color: string;
  /** Darker shade of the accent for text: at least 4.5:1 on the tint and on light cards (WCAG AA). */
  readonly text: string;
  readonly bg: string;
  readonly label: string;
}

const TEXT_SHADES: Readonly<Record<string, string>> = {
  '#f59e0b': '#8c5a06',
  '#10b981': '#0a6f4d',
  '#3b82f6': '#2a5eb1',
  '#dc2626': '#b01e1e',
  '#ef4444': '#ac3131',
};

/** Readable text colour for a palette accent (the accent itself when it already passes). */
export function textShade(color: string): string {
  return TEXT_SHADES[color] ?? color;
}

function tone(color: string, alpha: string, label: string): Tone {
  return { color, text: textShade(color), bg: `${color}${alpha}`, label };
}

const STATUS_COLORS: Readonly<Record<ReportStatus, string>> = {
  PENDING_TRIAGE: '#f59e0b',
  TRIAGE_APPROVED: '#10b981',
  ROUTED: '#3b82f6',
  RESOLVED: '#10b981',
};

export function statusTone(status: ReportStatus): Tone {
  return tone(STATUS_COLORS[status], '15', statusLabel(status));
}

const SEVERITY_COLORS: Readonly<Record<Severity, string>> = {
  CRITICAL: '#dc2626',
  HIGH: '#ef4444',
  MODERATE: '#f59e0b',
  LOW: '#3b82f6',
};

export function severityTone(severity: Severity): Tone {
  return tone(SEVERITY_COLORS[severity], '18', priorityLabel(severity));
}

export { categoryLabel };

type IconKind = 'road' | 'water' | 'power' | 'waste' | 'safety' | 'health' | 'fire' | 'doc';

const CATEGORY_ICON: Readonly<Record<IssueCategory, IconKind>> = {
  ROAD_INFRASTRUCTURE: 'road',
  ROAD_ACCIDENT: 'road',
  WATER_SUPPLY: 'water',
  FLOOD_WEATHER: 'water',
  STREETLIGHT_POWER: 'power',
  ELECTRICAL_HAZARD: 'power',
  SANITATION_WASTE: 'waste',
  PUBLIC_SAFETY: 'safety',
  WOMEN_CHILD_SAFETY: 'safety',
  MEDICAL_EMERGENCY: 'health',
  MENTAL_HEALTH: 'health',
  PUBLIC_HEALTH: 'health',
  FIRE_HAZARD: 'fire',
  GAS_LEAK: 'fire',
  OTHER: 'doc',
};

/** Category glyphs from the original dashboard, keyed by the typed category. */
export function CategoryIcon({
  category,
  color = 'currentColor',
  size = 20,
}: {
  readonly category: IssueCategory;
  readonly color?: string;
  readonly size?: number;
}) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    'aria-hidden': true,
  };
  switch (CATEGORY_ICON[category]) {
    case 'road':
      return (
        <svg {...props}>
          <path d="M3 17l2-8h14l2 8" />
          <path d="M5 17h14" />
          <line x1="12" y1="9" x2="12" y2="17" />
        </svg>
      );
    case 'water':
      return (
        <svg {...props}>
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      );
    case 'power':
      return (
        <svg {...props}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case 'waste':
      return (
        <svg {...props}>
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14H6L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M9 6V4h6v2" />
        </svg>
      );
    case 'safety':
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case 'health':
      return (
        <svg {...props}>
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      );
    case 'fire':
      return (
        <svg {...props}>
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
  }
}
