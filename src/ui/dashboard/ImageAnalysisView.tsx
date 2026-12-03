'use client';

import { useState, type ChangeEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { ImageInputError, prepareImage } from '../lib/image';
import type { CivicReport, ImageAnalysis } from '../lib/types';
import { Alert, SpinIcon, useReports } from './shared';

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
    <div
      style={{
        padding: '1rem',
        backgroundColor: accent ? 'rgba(239,68,68,0.05)' : 'var(--glass-bg)',
        borderRadius: '8px',
        border: accent ? '1px solid rgba(239,68,68,0.2)' : '1px solid var(--border-light)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
        <span style={{ color: accent ? '#b91c1c' : 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
        <span style={{ color: 'var(--text-main)', fontWeight: 'bold' }}>
          {value === null ? '—' : `${String(pct)}%`}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        style={{
          width: '100%',
          height: '6px',
          backgroundColor: accent ? 'rgba(239,68,68,0.2)' : 'var(--border-medium)',
          borderRadius: '3px',
        }}
      >
        <div
          style={{
            width: `${String(pct)}%`,
            height: '100%',
            backgroundColor: accent ? '#ef4444' : '#6366f1',
            borderRadius: '3px',
            transition: 'width 1s ease-out',
          }}
        />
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
    <div
      style={{
        position: 'relative',
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid var(--border-medium)',
        height: '350px',
        backgroundColor: 'var(--glass-bg)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      {target ? (
        // eslint-disable-next-line @next/next/no-img-element -- data URL evidence
        <img
          src={target.imageDataUrl}
          alt={`Photo evidence${target.ticketId ? ` for ${target.ticketId}` : ''}`}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        <div
          style={{
            color: 'var(--text-muted)',
            fontSize: '0.9rem',
            textAlign: 'center',
            padding: '2rem',
          }}
        >
          No photo evidence in the queue yet.
          <br />
          Upload an image or submit a citizen report with a photo.
        </div>
      )}
      {busy && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            gap: '1rem',
          }}
        >
          <SpinIcon size={32} />
          Gemini is scanning the image…
        </div>
      )}
      {result && !busy && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            padding: '1rem',
            background: 'linear-gradient(transparent, rgba(0,0,0,0.85))',
            color: '#fff',
          }}
        >
          <div
            style={{
              fontSize: '0.7rem',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              opacity: 0.8,
              marginBottom: '0.3rem',
            }}
          >
            Vision analysis · {result.engine}
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 500 }}>{result.description}</div>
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
    <div
      style={{
        display: 'flex',
        gap: '0.5rem',
        marginTop: '0.75rem',
        overflowX: 'auto',
        paddingBottom: '0.25rem',
      }}
    >
      {evidence.map((report) => (
        <button
          key={report.ticketId}
          type="button"
          onClick={() => {
            onSelect(report);
          }}
          aria-label={`Show evidence for ${report.ticketId}`}
          aria-pressed={selectedId === report.ticketId}
          style={{
            width: '64px',
            height: '48px',
            flexShrink: 0,
            borderRadius: '8px',
            backgroundImage: `url(${report.imageDataUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            cursor: 'pointer',
            border: selectedId === report.ticketId ? '2px solid #7c3aed' : '1px solid var(--border-medium)',
            position: 'relative',
            padding: 0,
          }}
        >
          {report.imageAnalysis && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#10b981',
                border: '2px solid white',
              }}
            />
          )}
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
    <div style={{ flex: 1, minWidth: 'min(300px, 100%)' }}>
      <h3
        style={{
          fontSize: '1.1rem',
          marginBottom: '1rem',
          fontWeight: 500,
          color: 'var(--text-main)',
        }}
      >
        Detection Results
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', opacity: result ? 1 : 0.5 }}>
        <Meter label="Pothole Detected" value={result?.pothole ?? null} accent />
        <Meter label="Water Logging" value={result?.waterlogging ?? null} />
        <Meter label="Faded Markings" value={result?.fadedMarkings ?? null} />
        {result && result.hazards.length > 0 && (
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
            Other hazards: {result.hazards.join(', ')}
          </p>
        )}
      </div>
      <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => {
            onVerdict('VERIFIED');
          }}
          disabled={!canDecide}
          style={{
            flex: 1,
            padding: '0.8rem',
            background: verdict === 'VERIFIED' ? '#047857' : 'linear-gradient(to right, #4f46e5, #7c3aed)',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 500,
            cursor: canDecide ? 'pointer' : 'not-allowed',
            opacity: result ? 1 : 0.7,
          }}
        >
          {verdict === 'VERIFIED' ? 'Evidence Verified' : 'Verify Detection'}
        </button>
        <button
          type="button"
          onClick={() => {
            onVerdict('FALSE_POSITIVE');
          }}
          disabled={!canDecide}
          style={{
            flex: 1,
            padding: '0.8rem',
            background: 'transparent',
            color: verdict === 'FALSE_POSITIVE' ? '#b91c1c' : 'var(--text-main)',
            border: '1px solid var(--border-medium)',
            borderRadius: '8px',
            fontWeight: 500,
            cursor: canDecide ? 'pointer' : 'not-allowed',
            opacity: canDecide || verdict === 'FALSE_POSITIVE' ? 1 : 0.5,
          }}
        >
          {verdict === 'FALSE_POSITIVE' ? 'Flagged as False Positive' : 'Flag as False Positive'}
        </button>
      </div>
      {directUpload && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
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
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <h2 className="section-title" style={{ marginBottom: 0 }}>
          Visual Evidence Engine
        </h2>
        <span
          style={{
            backgroundColor: 'var(--glass-bg)',
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: '1px solid var(--border-medium)',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          Reviewing Evidence for:{' '}
          <strong>{target ? (target.ticketId ?? 'Direct Upload') : 'No evidence selected'}</strong>
        </span>
      </div>
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      <div className="dashboard-card" style={{ padding: '2rem' }}>
        <div className="analysis-flex" style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: 1.5, minWidth: 'min(300px, 100%)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <h3
                style={{
                  fontSize: '1.1rem',
                  fontWeight: 500,
                  color: 'var(--text-main)',
                  margin: 0,
                }}
              >
                Attached Photo
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <label
                  style={{
                    padding: '0.45rem 0.9rem',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-medium)',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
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
                  style={{
                    padding: '0.45rem 0.9rem',
                    background: 'linear-gradient(to right, #4f46e5, #7c3aed)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    cursor: !target?.ticketId || busy ? 'not-allowed' : 'pointer',
                    opacity: !target?.ticketId || busy ? 0.6 : 1,
                  }}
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
