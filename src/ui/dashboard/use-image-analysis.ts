'use client';

import { useState, type ChangeEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { ImageInputError, prepareImage } from '../lib/image';
import type { CivicReport, ImageAnalysis } from '../lib/types';
import type { Notice } from './AdminWidgets';
import { useReports } from './shared';

/** The photo under review: a ticket's evidence, or a direct upload (`ticketId: null`). */
export interface Target {
  readonly ticketId: string | null;
  readonly imageDataUrl: string;
}

/** A report that carries photo evidence. */
export type Evidence = CivicReport & { imageDataUrl: string };

/** An officer's decision on a vision detection. */
export type Verdict = 'VERIFIED' | 'FALSE_POSITIVE';

type ScanBody = { ticketId: string } | { imageDataUrl: string };

interface AnalysisSetters {
  readonly setBusy: (busy: boolean) => void;
  readonly setResult: (result: ImageAnalysis | null) => void;
  readonly setNotice: (notice: Notice) => void;
  readonly setTarget: (target: Target) => void;
  readonly replace: (report: CivicReport) => void;
}

function verdictNotice(value: Verdict, ticketId: string): string {
  return value === 'VERIFIED'
    ? `Image evidence verified for ${ticketId}.`
    : `Detection flagged as a false positive for ${ticketId}.`;
}

function uploadErrorText(caught: unknown): string {
  return caught instanceof ImageInputError ? caught.message : errorMessage(caught);
}

async function runScan(body: ScanBody, set: AnalysisSetters): Promise<void> {
  set.setBusy(true);
  set.setResult(null);
  set.setNotice(null);
  try {
    const response = await apiFetch<{ analysis: ImageAnalysis; report?: CivicReport }>(
      '/api/analyze-image',
      'POST',
      body,
    );
    set.setResult(response.analysis);
    if (response.report) {
      set.replace(response.report);
    }
  } catch (caught) {
    set.setNotice({ tone: 'error', text: errorMessage(caught) });
  } finally {
    set.setBusy(false);
  }
}

async function runUpload(event: ChangeEvent<HTMLInputElement>, set: AnalysisSetters): Promise<void> {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) {
    return;
  }
  try {
    const dataUrl = await prepareImage(file);
    set.setTarget({ ticketId: null, imageDataUrl: dataUrl });
    await runScan({ imageDataUrl: dataUrl }, set);
  } catch (caught) {
    set.setNotice({ tone: 'error', text: uploadErrorText(caught) });
  }
}

async function runVerdict(ticketId: string, value: Verdict, set: AnalysisSetters): Promise<void> {
  set.setBusy(true);
  try {
    const { report } = await apiFetch<{ report: CivicReport }>(`/api/reports/${ticketId}/image`, 'PUT', {
      verdict: value,
    });
    set.replace(report);
    set.setResult(report.imageAnalysis);
    set.setNotice({ tone: 'success', text: verdictNotice(value, report.ticketId) });
  } catch (caught) {
    set.setNotice({ tone: 'error', text: errorMessage(caught) });
  } finally {
    set.setBusy(false);
  }
}

function canDecideOn(result: ImageAnalysis | null, target: Target | null, busy: boolean): boolean {
  const decided = result !== null && result.verdict !== 'PENDING';
  return result !== null && !decided && target?.ticketId != null && !busy;
}

/** State and API calls behind the image-analysis view: evidence selection, Gemini scans and verdicts. */
export function useImageAnalysis() {
  const { reports, replace } = useReports();
  const evidence = reports.filter((report): report is Evidence => report.imageDataUrl !== null);
  const [target, setTarget] = useState<Target | null>(null);
  const [result, setResult] = useState<ImageAnalysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const set: AnalysisSetters = { setBusy, setResult, setNotice, setTarget, replace };

  const select = (report: Evidence) => {
    setTarget({ ticketId: report.ticketId, imageDataUrl: report.imageDataUrl });
    setResult(report.imageAnalysis);
    setNotice(null);
  };

  // Select the first photo once evidence has loaded (adjusting state during render).
  const first = evidence[0];
  if (target === null && first) {
    select(first);
  }

  const ticketId = target?.ticketId ?? null;
  return {
    evidence,
    target,
    result,
    busy,
    notice,
    select,
    canDecide: canDecideOn(result, target, busy),
    upload: (event: ChangeEvent<HTMLInputElement>) => runUpload(event, set),
    rescan: () => (ticketId ? runScan({ ticketId }, set) : undefined),
    verdict: (value: Verdict) => (ticketId ? runVerdict(ticketId, value, set) : undefined),
  };
}
