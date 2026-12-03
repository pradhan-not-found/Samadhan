import type { CivicReport, ImageVerdict, UserProfile } from '@/domain/models/report';
import {
  approveTriage,
  resolveReport,
  routeReport,
  WorkflowError,
  type ReviewDecision,
} from '@/domain/policies/report-workflow';
import { conflict, forbidden, invalidInput, notFound } from '@/shared/errors/app-error';
import { isImageMime, parseDataUrl } from '@/shared/validation/data-url';
import type { SubmitReportInput } from '@/shared/validation/report-schemas';
import type { ImageAnalyzerPort, ReportRepository } from '../ports/repositories';
import { processTriageRequest, type TriageDependencies } from './process-triage-request';

export interface ReportDependencies {
  readonly reports: ReportRepository;
  readonly triage: TriageDependencies;
  readonly imageAnalyzer: ImageAnalyzerPort;
}

function imageAttachment(imageDataUrl: string | null) {
  if (imageDataUrl === null) {
    return [];
  }
  const parsed = parseDataUrl(imageDataUrl);
  if (!parsed || !isImageMime(parsed.mimeType)) {
    throw invalidInput('Photo must be a JPG, PNG or WebP image.');
  }
  return [{ name: 'photo-evidence', ...parsed }];
}

/** Citizen submission: full Gemini + safety-rule triage, then persisted as a ticket. */
export async function submitReport(
  input: SubmitReportInput,
  reporter: UserProfile,
  deps: ReportDependencies,
  signal?: AbortSignal,
): Promise<CivicReport> {
  const plan = await processTriageRequest(
    {
      text: input.text,
      voiceTranscript: input.voiceTranscript,
      locationHint: input.location,
      coordinates: input.coordinates,
      attachments: imageAttachment(input.imageDataUrl),
    },
    deps.triage,
    signal,
  );
  const report: CivicReport = {
    ticketId: plan.ticketId,
    createdAt: plan.createdAt,
    updatedAt: plan.createdAt,
    reporterId: reporter.id,
    reporterName: reporter.name,
    text:
      [input.text.trim(), input.voiceTranscript.trim()].filter((part) => part.length > 0).join('\n') || plan.summary,
    location: input.location.trim(),
    ward: reporter.ward,
    stateRegion: reporter.stateRegion,
    imageDataUrl: input.imageDataUrl,
    plan,
    category: plan.category,
    severity: plan.severity,
    status: 'PENDING_TRIAGE',
    aiOverridden: false,
    reviewedBy: null,
    routedTo: null,
    routedAt: null,
    resolvedAt: null,
    imageAnalysis: null,
  };
  await deps.reports.save(report);
  return report;
}

async function load(deps: ReportDependencies, ticketId: string): Promise<CivicReport> {
  const report = await deps.reports.get(ticketId);
  if (!report) {
    throw notFound('Ticket');
  }
  return report;
}

async function transition(
  deps: ReportDependencies,
  ticketId: string,
  apply: (report: CivicReport) => CivicReport,
): Promise<CivicReport> {
  const current = await load(deps, ticketId);
  let next: CivicReport;
  try {
    next = apply(current);
  } catch (error) {
    if (error instanceof WorkflowError) {
      throw conflict(error.message);
    }
    throw error;
  }
  await deps.reports.save(next);
  return next;
}

export function assertAdmin(actor: UserProfile): void {
  if (actor.role !== 'admin') {
    throw forbidden();
  }
}

export function reviewReport(
  ticketId: string,
  decision: Omit<ReviewDecision, 'reviewer'>,
  actor: UserProfile,
  deps: ReportDependencies,
  now: () => Date,
): Promise<CivicReport> {
  assertAdmin(actor);
  return transition(deps, ticketId, (report) =>
    approveTriage(report, { ...decision, reviewer: actor.name }, now().toISOString()),
  );
}

export function routeTicket(ticketId: string, actor: UserProfile, deps: ReportDependencies, now: () => Date) {
  assertAdmin(actor);
  return transition(deps, ticketId, (report) => routeReport(report, now().toISOString()));
}

export function resolveTicket(ticketId: string, actor: UserProfile, deps: ReportDependencies, now: () => Date) {
  assertAdmin(actor);
  return transition(deps, ticketId, (report) => resolveReport(report, now().toISOString()));
}

export async function analyzeTicketImage(
  ticketId: string,
  actor: UserProfile,
  deps: ReportDependencies,
  signal?: AbortSignal,
): Promise<CivicReport> {
  assertAdmin(actor);
  const report = await load(deps, ticketId);
  const [image] = imageAttachment(report.imageDataUrl);
  if (!image) {
    throw invalidInput('This ticket has no photo evidence.');
  }
  const analysis = await deps.imageAnalyzer.analyze(image, signal);
  const next = { ...report, imageAnalysis: { ...analysis, verdict: 'PENDING' as const } };
  await deps.reports.save(next);
  return next;
}

export async function analyzeUploadedImage(imageDataUrl: string, deps: ReportDependencies, signal?: AbortSignal) {
  const [image] = imageAttachment(imageDataUrl);
  if (!image) {
    throw invalidInput('Attach a photo to analyse.');
  }
  return { ...(await deps.imageAnalyzer.analyze(image, signal)), verdict: 'PENDING' as const };
}

export function setImageVerdict(
  ticketId: string,
  verdict: Exclude<ImageVerdict, 'PENDING'>,
  actor: UserProfile,
  deps: ReportDependencies,
): Promise<CivicReport> {
  assertAdmin(actor);
  return transition(deps, ticketId, (report) => {
    if (!report.imageAnalysis) {
      throw new WorkflowError('Analyse the photo before verifying it.');
    }
    return { ...report, imageAnalysis: { ...report.imageAnalysis, verdict } };
  });
}
