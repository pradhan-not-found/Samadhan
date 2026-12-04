'use client';

import { useState, type ChangeEvent, type CSSProperties } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { ImageInputError, prepareImage } from '../lib/image';
import type { CivicReport, ImageAnalysis } from '../lib/types';
import { Alert, SpinIcon, useReports } from './shared';
import { HeaderRow } from './AdminWidgets';
import { cx } from '../lib/cx';
import panels from './panels.module.css';
import styles from './ImageAnalysisView.module.css';

interface Target {
  readonly ticketId: string | null;
  readonly imageDataUrl: string;
}

function Meter({
  label,
  value,
  accent,
}: {
  readonly label: string;
  readonly value: number | null;
  readonly accent?: boolean;
}) {
  const pct = value ?? 0;
  return (
    <div className={cx(styles.meter, accent && styles.accent)}>
      <div className={styles.meterHead}>
        <span className={styles.meterLabel}>{label}</span>
        <span className={styles.meterValue}>{value === null ? '—' : `${String(pct)}%`}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className={styles.track}
      >
        <div className={styles.fill} style={{ '--pct': `${String(pct)}%` } as CSSProperties} />
      </div>
    </div>
  );
}

type Evidence = CivicReport & { imageDataUrl: string };

function EvidenceStage({
  target,
  result,
  busy,
}: {
  readonly target: Target | null;
  readonly result: ImageAnalysis | null;
  readonly busy: boolean;
}) {
  return (
    <div className={styles.stage}>
      {target ? (
        // eslint-disable-next-line @next/next/no-img-element -- data URL evidence
        <img
          src={target.imageDataUrl}
          alt={`Photo evidence${target.ticketId ? ` for ${target.ticketId}` : ''}`}
          className={styles.stageImage}
        />
      ) : (
        <div className={styles.stageEmpty}>
          No photo evidence in the queue yet.
          <br />
          Upload an image or submit a citizen report with a photo.
        </div>
      )}
      {busy && (
        <div className={styles.scanning}>
          <SpinIcon size={32} />
          Gemini is scanning the image…
        </div>
      )}
      {result && !busy && (
        <div className={styles.caption}>
          <div className={styles.captionEngine}>Vision analysis · {result.engine}</div>
          <div className={styles.captionText}>{result.description}</div>
        </div>
      )}
    </div>
  );
}

function EvidenceStrip({
  evidence,
  selectedId,
  onSelect,
}: {
  readonly evidence: readonly Evidence[];
  readonly selectedId: string | null;
  readonly onSelect: (report: Evidence) => void;
}) {
  if (evidence.length < 2) {
    return null;
  }
  return (
    <div className={styles.strip}>
      {evidence.map((report) => (
        <button
          key={report.ticketId}
          type="button"
          onClick={() => {
            onSelect(report);
          }}
          aria-label={`Show evidence for ${report.ticketId}`}
          aria-pressed={selectedId === report.ticketId}
          className={styles.thumb}
          style={{ '--thumb': `url(${report.imageDataUrl})` } as CSSProperties}
        >
          {report.imageAnalysis && <span aria-hidden="true" className={styles.analysedDot} />}
        </button>
      ))}
    </div>
  );
}

function DetectionPanel({
  result,
  canDecide,
  directUpload,
  onVerdict,
}: {
  readonly result: ImageAnalysis | null;
  readonly canDecide: boolean;
  readonly directUpload: boolean;
  readonly onVerdict: (value: 'VERIFIED' | 'FALSE_POSITIVE') => void;
}) {
  const verdict = result?.verdict;
  return (
    <div className={panels.column}>
      <h3 className={panels.panelTitle}>Detection Results</h3>
      <div className={cx(styles.detections, !result && styles.idle)}>
        <Meter label="Pothole Detected" value={result?.pothole ?? null} accent />
        <Meter label="Water Logging" value={result?.waterlogging ?? null} />
        <Meter label="Faded Markings" value={result?.fadedMarkings ?? null} />
        {result && result.hazards.length > 0 && (
          <p className={panels.note}>Other hazards: {result.hazards.join(', ')}</p>
        )}
      </div>
      <div className={panels.actions}>
        <button
          type="button"
          onClick={() => {
            onVerdict('VERIFIED');
          }}
          disabled={!canDecide}
          className={cx(panels.primaryAction, verdict === 'VERIFIED' && panels.done, !result && styles.awaitingResult)}
        >
          {verdict === 'VERIFIED' ? 'Evidence Verified' : 'Verify Detection'}
        </button>
        <button
          type="button"
          onClick={() => {
            onVerdict('FALSE_POSITIVE');
          }}
          disabled={!canDecide}
          className={cx(panels.secondaryAction, verdict === 'FALSE_POSITIVE' && panels.flagged)}
        >
          {verdict === 'FALSE_POSITIVE' ? 'Flagged as False Positive' : 'Flag as False Positive'}
        </button>
      </div>
      {directUpload && (
        <p className={styles.uploadNote}>
          Direct uploads are analysed but not stored; verdicts apply to ticket evidence.
        </p>
      )}
    </div>
  );
}

/** Gemini vision over photo evidence, with an officer verdict stored on the ticket. */
export function ImageAnalysisView() {
  const { reports, replace } = useReports();
  const evidence = reports.filter((report): report is Evidence => report.imageDataUrl !== null);
  const [target, setTarget] = useState<Target | null>(null);
  const [result, setResult] = useState<ImageAnalysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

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

  const scan = async (body: { ticketId: string } | { imageDataUrl: string }) => {
    setBusy(true);
    setResult(null);
    setNotice(null);
    try {
      const response = await apiFetch<{ analysis: ImageAnalysis; report?: CivicReport }>(
        '/api/analyze-image',
        'POST',
        body,
      );
      setResult(response.analysis);
      if (response.report) {
        replace(response.report);
      }
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    try {
      const dataUrl = await prepareImage(file);
      setTarget({ ticketId: null, imageDataUrl: dataUrl });
      await scan({ imageDataUrl: dataUrl });
    } catch (caught) {
      setNotice({
        tone: 'error',
        text: caught instanceof ImageInputError ? caught.message : errorMessage(caught),
      });
    }
  };

  const verdict = async (value: 'VERIFIED' | 'FALSE_POSITIVE') => {
    if (!target?.ticketId) {
      return;
    }
    setBusy(true);
    try {
      const { report } = await apiFetch<{ report: CivicReport }>(`/api/reports/${target.ticketId}/image`, 'PUT', {
        verdict: value,
      });
      replace(report);
      setResult(report.imageAnalysis);
      setNotice({
        tone: 'success',
        text:
          value === 'VERIFIED'
            ? `Image evidence verified for ${report.ticketId}.`
            : `Detection flagged as a false positive for ${report.ticketId}.`,
      });
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  const decided = result !== null && result.verdict !== 'PENDING';
  const canDecide = result !== null && !decided && target?.ticketId != null && !busy;
  return (
    <div className="animate-fade-in smd-view">
      <HeaderRow title="Visual Evidence Engine">
        <span className={styles.reviewing}>
          Reviewing Evidence for:{' '}
          <strong>{target ? (target.ticketId ?? 'Direct Upload') : 'No evidence selected'}</strong>
        </span>
      </HeaderRow>
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      <div className={cx('dashboard-card', panels.card)}>
        <div className={cx('analysis-flex', panels.wrap)}>
          <div className={styles.photoColumn}>
            <div className={styles.photoHeader}>
              <h3 className={styles.photoTitle}>Attached Photo</h3>
              <div className={styles.photoActions}>
                <label className={styles.uploadButton}>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) => void upload(event)}
                  />
                  Upload New
                </label>
                <button
                  type="button"
                  onClick={() => target?.ticketId && void scan({ ticketId: target.ticketId })}
                  disabled={!target?.ticketId || busy}
                  className={styles.scanButton}
                >
                  {busy ? 'Scanning…' : 'Scan with Gemini'}
                </button>
              </div>
            </div>
            <EvidenceStage target={target} result={result} busy={busy} />
            <EvidenceStrip evidence={evidence} selectedId={target?.ticketId ?? null} onSelect={select} />
          </div>

          <DetectionPanel
            result={result}
            canDecide={canDecide}
            directUpload={target !== null && target.ticketId === null}
            onVerdict={(value) => void verdict(value)}
          />
        </div>
      </div>
    </div>
  );
}
