'use client';

import { type ChangeEvent } from 'react';
import { Alert } from './shared';
import { HeaderRow } from './AdminWidgets';
import { cx } from '../lib/cx';
import { DetectionPanel, EvidenceStage, EvidenceStrip } from './ImageAnalysisView.parts';
import { useImageAnalysis, type Target } from './use-image-analysis';
import panels from './panels.module.css';
import styles from './ImageAnalysisView.module.css';

function reviewingLabel(target: Target | null): string {
  return target ? (target.ticketId ?? 'Direct Upload') : 'No evidence selected';
}

function PhotoHeader({
  canScan,
  busy,
  onUpload,
  onScan,
}: {
  readonly canScan: boolean;
  readonly busy: boolean;
  readonly onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly onScan: () => void;
}) {
  return (
    <div className={styles.photoHeader}>
      <h3 className={styles.photoTitle}>Attached Photo</h3>
      <div className={styles.photoActions}>
        <label className={styles.uploadButton}>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onUpload} />
          Upload New
        </label>
        <button type="button" onClick={onScan} disabled={!canScan || busy} className={styles.scanButton}>
          {busy ? 'Scanning…' : 'Scan with Gemini'}
        </button>
      </div>
    </div>
  );
}

/** Gemini vision over photo evidence, with an officer verdict stored on the ticket. */
export function ImageAnalysisView() {
  const { evidence, target, result, busy, notice, select, canDecide, upload, rescan, verdict } = useImageAnalysis();
  const ticketId = target?.ticketId ?? null;
  return (
    <div className="animate-fade-in smd-view">
      <HeaderRow title="Visual Evidence Engine">
        <span className={styles.reviewing}>
          {'Reviewing Evidence for:'} <strong>{reviewingLabel(target)}</strong>
        </span>
      </HeaderRow>
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      <div className={cx('dashboard-card', panels.card)}>
        <div className={cx('analysis-flex', panels.wrap)}>
          <div className={styles.photoColumn}>
            <PhotoHeader
              canScan={Boolean(ticketId)}
              busy={busy}
              onUpload={(event) => void upload(event)}
              onScan={() => void rescan()}
            />
            <EvidenceStage target={target} result={result} busy={busy} />
            <EvidenceStrip evidence={evidence} selectedId={ticketId} onSelect={select} />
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
