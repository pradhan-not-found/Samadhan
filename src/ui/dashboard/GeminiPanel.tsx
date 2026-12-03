'use client';

import { useCallback, useEffect, useState, type SyntheticEvent } from 'react';
import type { StoredKeyStatus, UsageEvent, UsageSummary } from '@/application/ports/ai-usage';
import { GeminiMark } from '../brand/GeminiMark';
import { apiFetch, errorMessage } from '../lib/api-client';
import { timeAgo } from '../lib/format';
import { Alert, SpinIcon } from './shared';

interface KeyState {
  readonly enabled: boolean;
  readonly key: StoredKeyStatus | null;
}

type Notice = { tone: 'success' | 'error' | 'info'; text: string } | null;

const NUMBER = new Intl.NumberFormat('en-IN');
const COMPACT = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });
const OPERATION_LABEL: Record<UsageEvent['operation'], string> = { triage: 'Report triage', image: 'Image analysis' };

/** The same dark pill as the report form's "Submit Report" button. */
export const PRIMARY_BUTTON = {
  padding: '0.8rem 1.6rem',
  background: 'linear-gradient(to bottom, #3a3f5c 0%, #1e2033 100%)',
  color: '#fff',
  border: 'none',
  borderRadius: '30px',
  fontWeight: 600,
  fontSize: '0.9rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5rem',
  whiteSpace: 'nowrap',
} as const;

/** The user's Gemini key status and metered usage, loaded together. */
export function useGemini() {
  const [keyState, setKeyState] = useState<KeyState | null>(null);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const [nextKey, nextUsage] = await Promise.all([
      apiFetch<KeyState>('/api/ai-key'),
      apiFetch<{ usage: UsageSummary }>('/api/usage'),
    ]);
    return { nextKey, nextUsage: nextUsage.usage };
  }, []);

  useEffect(() => {
    let active = true;
    load()
      .then(({ nextKey, nextUsage }) => {
        if (active) {
          setKeyState(nextKey);
          setUsage(nextUsage);
        }
      })
      .catch((caught: unknown) => {
        if (active) {
          setError(errorMessage(caught));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [load]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { nextKey, nextUsage } = await load();
      setKeyState(nextKey);
      setUsage(nextUsage);
      setError('');
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [load]);

  return { keyState, setKeyState, usage, loading, error, refresh };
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

/** Compact Gemini block for the profile card: logo, key status, request and token counts. */
export function GeminiUsageSummary({ gemini }: { readonly gemini: GeminiState }) {
  const totals = gemini.usage?.totals;
  const saved = gemini.keyState?.key?.configured === true ? gemini.keyState.key : null;
  const requests = totals?.requests ?? 0;
  const successful = totals?.successful ?? 0;
  const inputTokens = totals?.inputTokens ?? 0;
  const outputTokens = totals?.outputTokens ?? 0;
  const totalTokens = inputTokens + outputTokens;
  const inputShare = totalTokens === 0 ? 0 : Math.round((inputTokens / totalTokens) * 100);
  const successRate = requests === 0 ? '–' : `${String(Math.round((successful / requests) * 100))}%`;

  return (
    <section className="smd-gemini-summary" aria-labelledby="gemini-summary-title" aria-busy={gemini.loading}>
      <div className="smd-gemini-summary-head">
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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
        <div className="smd-skeleton" style={{ height: '62px', borderRadius: '10px' }} aria-hidden="true" />
      ) : (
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
            <span style={{ width: `${String(totalTokens === 0 ? 0 : inputShare)}%` }} />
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
      )}
    </section>
  );
}

/** Add, replace or remove the user's own Gemini key. */
export function GeminiKeyCard({ gemini }: { readonly gemini: GeminiState }) {
  const [apiKey, setApiKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const state = gemini.keyState;
  const saved = state?.key?.configured === true ? state.key : null;
  const enabled = state?.enabled === true;

  const save = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      gemini.setKeyState(await apiFetch<KeyState>('/api/ai-key', 'PUT', { apiKey }));
      setApiKey('');
      setNotice({ tone: 'success', text: 'Key verified with Google and saved encrypted. Your reports now use it.' });
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setNotice(null);
    try {
      gemini.setKeyState(await apiFetch<KeyState>('/api/ai-key', 'DELETE'));
      setNotice({ tone: 'info', text: 'Key removed. New reports use the built-in rules engine.' });
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="dashboard-card" style={{ padding: '1.75rem' }} aria-labelledby="byok-title">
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
      {saved && (
        <div className="smd-key-row">
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-main)', fontFamily: 'monospace' }}>
              AIza••••••••{saved.hint}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Saved {saved.updatedAt ? timeAgo(saved.updatedAt) : ''} · in use for your requests
            </div>
          </div>
          <button
            type="button"
            className="smd-plain-btn"
            onClick={() => void remove()}
            disabled={busy}
            style={{ width: 'auto', color: '#b91c1c', fontWeight: 600, fontSize: '0.85rem' }}
          >
            Remove key
          </button>
        </div>
      )}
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
          placeholder={saved ? 'Paste a new key to replace it' : 'Paste your key (starts with AIza…)'}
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
          style={{ ...PRIMARY_BUTTON, cursor: busy ? 'wait' : 'pointer' }}
        >
          {busy && <SpinIcon />}
          {saved ? 'Replace Key' : 'Verify & Save'}
        </button>
      </form>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.85rem 0 0' }}>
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
    <section className="dashboard-card" style={{ padding: '1.75rem' }} aria-labelledby="usage-title">
      <h3 id="usage-title" className="smd-card-title">
        Recent Gemini activity
      </h3>
      {gemini.loading && gemini.usage === null ? (
        <div style={{ display: 'grid', gap: '0.6rem' }} aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <div key={index} className="smd-skeleton" style={{ height: '44px', borderRadius: '10px' }} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <p className="smd-card-text" style={{ margin: 0 }}>
          No Gemini calls yet. Each report you submit with your key is metered and listed here.
        </p>
      ) : (
        <ul className="smd-activity-list">
          {events.map((event) => (
            <li key={`${event.createdAt}-${event.operation}`}>
              <span className={`smd-activity-dot ${event.success ? 'is-ok' : 'is-fail'}`} aria-hidden="true" />
              <span className="smd-activity-main">
                <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{OPERATION_LABEL[event.operation]}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  {event.keySource === 'own' ? 'Your key' : 'Platform'} · {event.model} ·{' '}
                  {(event.latencyMs / 1000).toFixed(1)} s
                </span>
              </span>
              <span className="smd-activity-meta">
                <span>
                  {NUMBER.format(event.inputTokens + event.outputTokens)} tokens
                  {event.success ? '' : ' · failed'}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{timeAgo(event.createdAt)}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
