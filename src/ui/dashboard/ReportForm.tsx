'use client';

import { LogoMark } from '../brand/Logo';
import type { CivicReport } from '../lib/types';
import { Alert, PinIcon, SpinIcon } from './shared';
import styles from './ReportForm.module.css';
import { useReportSubmission, type ReportSubmission } from './use-report-submission';

const PHOTO_ICON = (color: string) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

type FormProps = { readonly form: ReportSubmission };

function VoiceButton({ dictation }: { readonly dictation: ReportSubmission['dictation'] }) {
  return (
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
  );
}

function Transcript({ form: { transcript, setTranscript, dictation } }: FormProps) {
  return (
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
  );
}

function DescriptionGroup({ form }: FormProps) {
  const { text, setText, transcript, dictation } = form;
  return (
    <div className={styles.group}>
      <div className={styles.labelRow}>
        <label htmlFor="report-text" className={`smd-label ${styles.inlineLabel}`}>
          Issue Description
        </label>
        {dictation.supported && <VoiceButton dictation={dictation} />}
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
      {(transcript || dictation.listening) && <Transcript form={form} />}
    </div>
  );
}

function LocationGroup({ form: { location, setLocation, busy, fetchLocation } }: FormProps) {
  return (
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
  );
}

function PhotoGroup({ form: { image, setImage, busy, onImage } }: FormProps) {
  return (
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
  );
}

function FormFooter({ submitting }: { readonly submitting: boolean }) {
  return (
    <div className={styles.footer}>
      <div className={styles.aiNotice}>
        <LogoMark size={22} className={submitting ? `${styles.aiLogo} animate-spin` : styles.aiLogo} />
        <span className={styles.aiText}>Samadhan AI will classify, verify and route your report</span>
      </div>
      <button type="submit" disabled={submitting} className={styles.submit}>
        {submitting ? 'Gemini is analyzing…' : 'Submit Report'}
      </button>
    </div>
  );
}

/** Multimodal report form: typed text, voice dictation, GPS and a photo, all sent to Gemini. */
export function ReportForm({ onSubmitted }: { readonly onSubmitted: (report: CivicReport) => void }) {
  const form = useReportSubmission(onSubmitted);

  return (
    <div className={`dashboard-card ${styles.card}`}>
      <form onSubmit={(event) => void form.submit(event)} className={styles.form} aria-label="Report a civic issue">
        <div className={styles.fields}>
          {form.error && <Alert tone="error">{form.error}</Alert>}
          <DescriptionGroup form={form} />

          <LocationGroup form={form} />

          <PhotoGroup form={form} />
        </div>
        <FormFooter submitting={form.busy === 'submitting'} />
      </form>
    </div>
  );
}
