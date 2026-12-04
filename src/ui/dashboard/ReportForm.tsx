'use client';

import { useState, type ChangeEvent, type SyntheticEvent } from 'react';
import { LogoMark } from '../brand/Logo';
import { apiFetch, errorMessage } from '../lib/api-client';
import { ImageInputError, prepareImage } from '../lib/image';
import type { CivicReport } from '../lib/types';
import { useDictation } from '../lib/use-dictation';
import { Alert, PinIcon, SpinIcon } from './shared';
import styles from './ReportForm.module.css';

interface Coordinates {
  readonly latitude: number;
  readonly longitude: number;
}

function locate(): Promise<Coordinates | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: Number(position.coords.latitude.toFixed(4)),
          longitude: Number(position.coords.longitude.toFixed(4)),
        });
      },
      () => {
        resolve(null);
      },
      { timeout: 8000, maximumAge: 60000 },
    );
  });
}

const PHOTO_ICON = (color: string) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

/** Multimodal report form: typed text, voice dictation, GPS and a photo, all sent to Gemini. */
export function ReportForm({ onSubmitted }: { readonly onSubmitted: (report: CivicReport) => void }) {
  const [text, setText] = useState('');
  const [transcript, setTranscript] = useState('');
  const [location, setLocation] = useState('');
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [image, setImage] = useState<{ name: string; dataUrl: string } | null>(null);
  const [busy, setBusy] = useState<'idle' | 'locating' | 'image' | 'submitting'>('idle');
  const [error, setError] = useState('');
  const dictation = useDictation((spoken) => {
    setTranscript((current) => `${current} ${spoken}`.trim());
  });

  const fetchLocation = async () => {
    setBusy('locating');
    const point = await locate();
    setBusy('idle');
    if (point) {
      setCoordinates(point);
      setLocation((current) => current || `${String(point.latitude)}, ${String(point.longitude)}`);
    } else {
      setError('Location permission was denied. Please type a landmark instead.');
    }
  };

  const onImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }
    setBusy('image');
    setError('');
    try {
      setImage({ name: file.name, dataUrl: await prepareImage(file) });
    } catch (caught) {
      setError(caught instanceof ImageInputError ? caught.message : 'This photo could not be processed.');
    } finally {
      setBusy('idle');
    }
  };

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text.trim() && !transcript.trim() && !image) {
      setError('Please enter a description, use voice input or upload a photo.');
      return;
    }
    setBusy('submitting');
    setError('');
    try {
      const { report } = await apiFetch<{ report: CivicReport }>('/api/reports', 'POST', {
        text,
        voiceTranscript: transcript,
        location,
        coordinates,
        imageDataUrl: image?.dataUrl ?? null,
      });
      setText('');
      setTranscript('');
      setLocation('');
      setCoordinates(null);
      setImage(null);
      onSubmitted(report);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy('idle');
    }
  };

  return (
    <div className={`dashboard-card ${styles.card}`}>
      <form onSubmit={(event) => void submit(event)} className={styles.form} aria-label="Report a civic issue">
        <div className={styles.fields}>
          {error && <Alert tone="error">{error}</Alert>}
          <div className={styles.group}>
            <div className={styles.labelRow}>
              <label htmlFor="report-text" className={`smd-label ${styles.inlineLabel}`}>
                Issue Description
              </label>
              {dictation.supported && (
                <button
                  type="button"
                  className="smd-icon-btn"
                  onClick={dictation.toggle}
                  aria-pressed={dictation.listening}
                  aria-label={dictation.listening ? 'Stop voice input' : 'Describe the issue by voice'}
                  title="Voice input"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                  >
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" x2="12" y1="19" y2="22" />
                  </svg>
                </button>
              )}
            </div>
            <textarea
              id="report-text"
              className={`smd-field ${styles.textarea}`}
              placeholder="e.g. Large pothole on Main Street near the school... (any language)"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
              }}
              maxLength={8000}
            />
            {(transcript || dictation.listening) && (
              <div aria-live="polite" className={styles.transcript}>
                <strong>{dictation.listening ? 'Listening… ' : 'Voice transcript: '}</strong>
                {transcript}
                {transcript && (
                  <button
                    type="button"
                    onClick={() => {
                      setTranscript('');
                    }}
                    className={`${styles.textButton} ${styles.clearButton}`}
                  >
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={styles.group}>
            <div className={styles.labelRow}>
              <label htmlFor="report-location" className={`smd-label ${styles.inlineLabel}`}>
                Location
              </label>
              <button
                type="button"
                className="smd-icon-btn"
                title="Use my current location"
                aria-label="Use my current location"
                onClick={() => void fetchLocation()}
                disabled={busy === 'locating'}
              >
                {busy === 'locating' ? <SpinIcon /> : <PinIcon size={14} />}
              </button>
            </div>
            <input
              id="report-location"
              type="text"
              className="smd-field"
              placeholder="e.g. 123 Main St or fetch automatically..."
              value={location}
              onChange={(event) => {
                setLocation(event.target.value);
              }}
              maxLength={200}
            />
          </div>

          <div className={styles.photoGroup}>
            <span className="smd-label">Photo Evidence (Optional)</span>
            <label className={image ? `${styles.dropZone} ${styles.dropZoneFilled}` : styles.dropZone}>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => void onImage(event)}
              />
              {busy === 'image' ? <SpinIcon size={20} /> : PHOTO_ICON(image ? '#6366f1' : 'var(--text-faint)')}
              <div className={image ? `${styles.dropText} ${styles.dropTextFilled}` : styles.dropText}>
                {image ? image.name : 'Drop photo or click to upload'}
              </div>
            </label>
            {image && (
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                }}
                className={`${styles.textButton} ${styles.removeButton}`}
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
        <div className={styles.footer}>
          <div className={styles.aiNotice}>
            <LogoMark size={22} className={busy === 'submitting' ? `${styles.aiLogo} animate-spin` : styles.aiLogo} />
            <span className={styles.aiText}>Samadhan AI will classify, verify and route your report</span>
          </div>
          <button type="submit" disabled={busy === 'submitting'} className={styles.submit}>
            {busy === 'submitting' ? 'Gemini is analyzing…' : 'Submit Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
