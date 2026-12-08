'use client';

import { useCallback, type CSSProperties } from 'react';
import type { StoredKeyStatus, UsageEvent, UsageSummary } from '@/application/ports/ai-usage';
import { GeminiMark } from '../brand/GeminiMark';
import { apiFetch } from '../lib/api-client';
import { timeAgo } from '../lib/format';
import { savedKey, usageFigures, type UsageFigures } from './gemini-usage';
import styles from './GeminiPanel.module.css';
import { Alert, SpinIcon, useApiResource } from './shared';
import { useGeminiKey, type KeyState } from './use-gemini-key';

const NUMBER = new Intl.NumberFormat('en-IN');
const COMPACT = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
const OPERATION_LABEL: Record<UsageEvent['operation'], string> = { triage: 'Report triage', image: 'Image analysis' };

/** Class name for the same dark pill as the report form's "Submit Report" button. */
export const PRIMARY_BUTTON = styles.primaryButton;

interface GeminiData {
  readonly keyState: KeyState | null;
  readonly usage: UsageSummary | null;
}

const NO_GEMINI_DATA: GeminiData = { keyState: null, usage: null };

async function loadGemini(): Promise<GeminiData> {
  const [keyState, usage] = await Promise.all([
    apiFetch<KeyState>('/api/ai-key'),
    apiFetch<{ usage: UsageSummary }>('/api/usage'),
  ]);
  return { keyState, usage: usage.usage };
}

/** The user's Gemini key status and metered usage, loaded together. */
export function useGemini() {
  const { data, setData, loading, error, refresh } = useApiResource(loadGemini, NO_GEMINI_DATA);
  const setKeyState = useCallback(
    (keyState: KeyState) => {
      setData((current) => ({ ...current, keyState }));
    },
    [setData],
  );
  return { keyState: data.keyState, setKeyState, usage: data.usage, loading, error, refresh };
}

export type GeminiState = ReturnType<typeof useGemini>;

function MiniStat({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <div className="smd-gemini-stat">
      <span className="smd-gemini-stat-value">{value}</span>
      <span className="smd-gemini-stat-label">{label}</span>
    </div>
  );
}

function UsageBreakdown({ figures }: { readonly figures: UsageFigures }) {
  const { requests, inputTokens, outputTokens, totalTokens, inputShare, successRate } = figures;
  return (
    <>
      <div className="smd-gemini-stats">
        <MiniStat label="Requests" value={NUMBER.format(requests)} />
        <MiniStat label="Tokens" value={COMPACT.format(totalTokens)} />
        <MiniStat label="Success" value={successRate} />
      </div>
      <div
        className="smd-gemini-bar"
        role="img"
        aria-label={`${NUMBER.format(inputTokens)} input tokens and ${NUMBER.format(outputTokens)} output tokens`}
      >
        <span className={styles.barFill} style={{ '--input-share': `${String(inputShare)}%` } as CSSProperties} />
      </div>
      <div className="smd-gemini-legend">
        <span>
          <i className="is-in" /> In {COMPACT.format(inputTokens)}
        </span>
        <span>
          <i className="is-out" /> Out {COMPACT.format(outputTokens)}
        </span>
      </div>
    </>
  );
}

/** Compact Gemini block for the profile card: logo, key status, request and token counts. */
export function GeminiUsageSummary({ gemini }: { readonly gemini: GeminiState }) {
  const saved = savedKey(gemini.keyState);

  return (
    <section className="smd-gemini-summary" aria-labelledby="gemini-summary-title" aria-busy={gemini.loading}>
      <div className="smd-gemini-summary-head">
        <span className={styles.brand}>
          <GeminiMark size={20} />
          <span id="gemini-summary-title" className="smd-gemini-summary-title">
            Gemini
          </span>
        </span>
        <span className={`smd-gemini-status ${saved ? 'is-on' : ''}`}>
          {saved ? `Key ••${saved.hint ?? ''}` : 'No key'}
        </span>
      </div>
      {gemini.loading && gemini.usage === null ? (
        <div className={`smd-skeleton ${styles.summarySkeleton}`} aria-hidden="true" />
      ) : (
        <UsageBreakdown figures={usageFigures(gemini.usage)} />
      )}
    </section>
  );
}

function SavedKeyRow({
  saved,
  busy,
  onRemove,
}: {
  readonly saved: StoredKeyStatus;
  readonly busy: boolean;
  readonly onRemove: () => void;
}) {
  return (
    <div className="smd-key-row">
      <div>
        <div className={styles.keyHint}>AIza••••••••{saved.hint}</div>
        <div className={styles.keyMeta}>
          Saved {saved.updatedAt ? timeAgo(saved.updatedAt) : ''} · in use for your requests
        </div>
      </div>
      <button type="button" className={`smd-plain-btn ${styles.removeButton}`} onClick={onRemove} disabled={busy}>
        Remove key
      </button>
    </div>
  );
}

function KeyForm({
  actions,
  hasSaved,
  enabled,
}: {
  readonly actions: ReturnType<typeof useGeminiKey>;
  readonly hasSaved: boolean;
  readonly enabled: boolean;
}) {
  const { apiKey, setApiKey, busy, save } = actions;
  return (
    <form onSubmit={(event) => void save(event)} className="smd-key-form">
      <label htmlFor="byok-input" className="sr-only">
        Gemini API key
      </label>
      <input
        id="byok-input"
        type="password"
        className="smd-field"
        autoComplete="off"
        spellCheck={false}
        placeholder={hasSaved ? 'Paste a new key to replace it' : 'Paste your key (starts with AIza…)'}
        value={apiKey}
        onChange={(event) => {
          setApiKey(event.target.value);
        }}
        disabled={!enabled || busy}
        maxLength={200}
        required
      />
      <button
        type="submit"
        disabled={!enabled || busy || apiKey.trim().length === 0}
        className={`${PRIMARY_BUTTON} ${styles.submit} ${busy ? styles.busy : ''}`}
      >
        {busy && <SpinIcon />}
        {hasSaved ? 'Replace Key' : 'Verify & Save'}
      </button>
    </form>
  );
}

/** Add, replace or remove the user's own Gemini key. */
export function GeminiKeyCard({ gemini }: { readonly gemini: GeminiState }) {
  const keyActions = useGeminiKey(gemini.setKeyState);
  const { busy, notice, remove } = keyActions;
  const state = gemini.keyState;
  const saved = savedKey(state);
  const enabled = state?.enabled === true;

  return (
    <section className="dashboard-card smd-card-body" aria-labelledby="byok-title">
      <h3 id="byok-title" className="smd-card-title">
        <GeminiMark size={18} />
        Gemini API key
      </h3>
      <p className="smd-card-text">
        Your reports are triaged by Gemini on your own key. It is verified with Google, encrypted before it is stored,
        and never shown again. Only the last four characters are kept visible.
      </p>
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      {gemini.error && <Alert tone="error">{gemini.error}</Alert>}
      {state && !enabled && <Alert tone="info">Personal keys are not enabled on this server.</Alert>}
      {saved && <SavedKeyRow saved={saved} busy={busy} onRemove={() => void remove()} />}
      <KeyForm actions={keyActions} hasSaved={saved !== null} enabled={enabled} />
      <p className={styles.footnote}>
        Get a free key at{' '}
        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="smd-link">
          Google AI Studio
        </a>
        . Without one, reports are triaged by Samadhan&apos;s built-in rules engine.
      </p>
    </section>
  );
}

/** The user's most recent metered Gemini calls. */
export function GeminiActivity({ gemini }: { readonly gemini: GeminiState }) {
  const events = gemini.usage?.recent ?? [];
  return (
    <section className="dashboard-card smd-card-body" aria-labelledby="usage-title">
      <h3 id="usage-title" className="smd-card-title">
        Recent Gemini activity
      </h3>
      {gemini.loading && gemini.usage === null ? (
        <div className={styles.skeletonList} aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <div key={index} className={`smd-skeleton ${styles.activitySkeleton}`} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <p className={`smd-card-text ${styles.flushText}`}>
          No Gemini calls yet. Each report you submit with your key is metered and listed here.
        </p>
      ) : (
        <ul className="smd-activity-list">
          {events.map((event) => (
            <li key={`${event.createdAt}-${event.operation}`}>
              <span className={`smd-activity-dot ${event.success ? 'is-ok' : 'is-fail'}`} aria-hidden="true" />
              <span className="smd-activity-main">
                <span className={styles.operation}>{OPERATION_LABEL[event.operation]}</span>
                <span className={styles.subtle}>
                  {event.keySource === 'own' ? 'Your key' : 'Platform'} · {event.model} ·{' '}
                  {(event.latencyMs / 1000).toFixed(1)} s
                </span>
              </span>
              <span className="smd-activity-meta">
                <span>
                  {NUMBER.format(event.inputTokens + event.outputTokens)} tokens
                  {event.success ? '' : ' · failed'}
                </span>
                <span className={styles.subtle}>{timeAgo(event.createdAt)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
