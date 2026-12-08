'use client';

import { type CSSProperties } from 'react';
import type { ImageAnalysis } from '../lib/types';
import { SpinIcon } from './shared';
import { cx } from '../lib/cx';
import type { Evidence, Target, Verdict } from './use-image-analysis';
import panels from './panels.module.css';
import styles from './ImageAnalysisView.module.css';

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

/** The selected photo with its scanning overlay and vision caption. */
export function EvidenceStage({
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

/** Thumbnail picker over every report with photo evidence (hidden for fewer than two). */
export function EvidenceStrip({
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

function DetectionMeters({ result }: { readonly result: ImageAnalysis | null }) {
  return (
    <div className={cx(styles.detections, !result && styles.idle)}>
      <Meter label="Pothole Detected" value={result?.pothole ?? null} accent />
      <Meter label="Water Logging" value={result?.waterlogging ?? null} />
      <Meter label="Faded Markings" value={result?.fadedMarkings ?? null} />
      {result && result.hazards.length > 0 && <p className={panels.note}>Other hazards: {result.hazards.join(', ')}</p>}
    </div>
  );
}

function VerdictActions({
  result,
  canDecide,
  onVerdict,
}: {
  readonly result: ImageAnalysis | null;
  readonly canDecide: boolean;
  readonly onVerdict: (value: Verdict) => void;
}) {
  const verdict = result?.verdict;
  return (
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
  );
}

/** Detection meters plus the officer's verify / false-positive verdict buttons. */
export function DetectionPanel({
  result,
  canDecide,
  directUpload,
  onVerdict,
}: {
  readonly result: ImageAnalysis | null;
  readonly canDecide: boolean;
  readonly directUpload: boolean;
  readonly onVerdict: (value: Verdict) => void;
}) {
  return (
    <div className={panels.column}>
      <h3 className={panels.panelTitle}>Detection Results</h3>
      <DetectionMeters result={result} />
      <VerdictActions result={result} canDecide={canDecide} onVerdict={onVerdict} />
      {directUpload && (
        <p className={styles.uploadNote}>
          Direct uploads are analysed but not stored; verdicts apply to ticket evidence.
        </p>
      )}
    </div>
  );
}
