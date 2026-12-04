'use client';

import { severityTone } from '../lib/presentation';
import type { ReportStatus, Severity } from '../lib/types';
import { cx } from '../lib/cx';
import styles from './AdminWidgets.module.css';
import tone from './tone.module.css';

export type Notice = { tone: 'success' | 'error'; text: string } | null;

const SEVERITY_TONE_CLASS: Readonly<Record<Severity, string | undefined>> = {
  CRITICAL: tone.severityCritical,
  HIGH: tone.severityHigh,
  MODERATE: tone.severityModerate,
  LOW: tone.severityLow,
};

const STATUS_TONE_CLASS: Readonly<Record<ReportStatus, string | undefined>> = {
  PENDING_TRIAGE: tone.statusPendingTriage,
  TRIAGE_APPROVED: tone.statusTriageApproved,
  ROUTED: tone.statusRouted,
  RESOLVED: tone.statusResolved,
};

/** Class setting `--tone` / `--tone-bg` to the severity's palette. */
export function severityToneClass(severity: Severity): string | undefined {
  return SEVERITY_TONE_CLASS[severity];
}

/** Class setting `--tone` / `--tone-bg` / `--tone-border` to the status's palette. */
export function statusToneClass(status: ReportStatus): string | undefined {
  return STATUS_TONE_CLASS[status];
}

export function SeverityPill({ severity }: { readonly severity: Severity }) {
  return <span className={cx(severityToneClass(severity), styles.pill)}>{severityTone(severity).label}</span>;
}

export function HeaderRow({ title, children }: { readonly title: string; readonly children?: React.ReactNode }) {
  return (
    <div className={styles.headerRow}>
      <h2 className={cx('section-title', styles.title)}>{title}</h2>
      {children}
    </div>
  );
}
