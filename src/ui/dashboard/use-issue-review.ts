'use client';

import { useMemo, useState } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import type { CivicReport, IssueCategory, Severity } from '../lib/types';
import type { Notice } from './AdminWidgets';
import { useReports } from './shared';

function approvalNotice(report: CivicReport): string {
  const how = report.aiOverridden ? ' with your override' : '';
  return `${report.ticketId} approved${how}. It is ready for routing to ${report.plan.department.name}.`;
}

type ReviewBody = { category: IssueCategory; severity: Severity } | Record<string, never>;

async function postReview(ticketId: string, body: ReviewBody): Promise<CivicReport> {
  const { report } = await apiFetch<{ report: CivicReport }>(`/api/reports/${ticketId}/review`, 'POST', body);
  return report;
}

interface ApprovalSetters {
  readonly setBusy: (busy: boolean) => void;
  readonly setNotice: (notice: Notice) => void;
  readonly setSelectedId: (ticketId: string) => void;
  readonly setOverriding: (overriding: boolean) => void;
  readonly replace: (report: CivicReport) => void;
}

async function runApproval(ticketId: string, body: ReviewBody, set: ApprovalSetters): Promise<void> {
  set.setBusy(true);
  set.setNotice(null);
  try {
    const report = await postReview(ticketId, body);
    set.replace(report);
    set.setSelectedId(report.ticketId);
    set.setOverriding(false);
    set.setNotice({ tone: 'success', text: approvalNotice(report) });
  } catch (caught) {
    set.setNotice({ tone: 'error', text: errorMessage(caught) });
  } finally {
    set.setBusy(false);
  }
}

/** Category / severity override values, reset to the AI decision whenever a different ticket is shown. */
function useOverrideForm(ticket: CivicReport | null) {
  const [category, setCategory] = useState<IssueCategory>('OTHER');
  const [severity, setSeverity] = useState<Severity>('LOW');

  // Reset the override form whenever a different ticket is shown (adjusting state during render).
  const [syncedId, setSyncedId] = useState<string | null>(null);
  if (ticket && ticket.ticketId !== syncedId) {
    setSyncedId(ticket.ticketId);
    setCategory(ticket.category);
    setSeverity(ticket.severity);
  }
  return { category, severity, setCategory, setSeverity };
}

/** State and API call behind the categorization review: ticket selection, override form and approval. */
export function useIssueReview(focusTicket: string | null) {
  const { reports, loading, replace } = useReports();
  const [selectedId, setSelectedId] = useState<string | null>(focusTicket);
  const [overriding, setOverriding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  const pending = useMemo(() => reports.filter((report) => report.status === 'PENDING_TRIAGE'), [reports]);
  const ticket = reports.find((report) => report.ticketId === selectedId) ?? pending[0] ?? null;

  const { category, severity, setCategory, setSeverity } = useOverrideForm(ticket);

  const approve = (override: boolean) =>
    ticket
      ? runApproval(ticket.ticketId, override ? { category, severity } : {}, {
          setBusy,
          setNotice,
          setSelectedId,
          setOverriding,
          replace,
        })
      : Promise.resolve();

  const approved = ticket !== null && ticket.status !== 'PENDING_TRIAGE';
  return {
    reports,
    loading,
    ticket,
    notice,
    busy,
    approve,
    approved,
    overriding,
    category,
    severity,
    setSelectedId,
    setCategory,
    setSeverity,
    disabled: !ticket || approved || busy,
    toggleOverride: () => {
      setOverriding((value) => !value);
    },
  };
}

/** Everything {@link useIssueReview} exposes to the view. */
export type IssueReview = ReturnType<typeof useIssueReview>;
