'use client';

import { useEffect, useState, type SyntheticEvent } from 'react';
import type { StoredKeyStatus, UsageEvent, UsageSummary } from '@/application/ports/ai-usage';
import { apiFetch, errorMessage } from '../lib/api-client';
import { timeAgo } from '../lib/format';
import { Alert, EmptyState, RefreshButton, SpinIcon, ViewHeader } from './shared';

interface KeyState {
  readonly enabled: boolean;
  readonly key: StoredKeyStatus | null;
}

type Notice = { tone: 'success' | 'error' | 'info'; text: string } | null;

const NUMBER = new Intl.NumberFormat('en-IN');
const OPERATION_LABEL: Record<UsageEvent['operation'], string> = { triage: 'Report triage', image: 'Image analysis' };

function UsageStat({ label, value, hint }: { readonly label: string; readonly value: string; readonly hint: string }) {
  return (
    <div className="dashboard-card" style={{ padding: '1.25rem 1.5rem' }}>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>{label}</div>
      <div
        style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-main)', fontFamily: 'var(--font-display)' }}
      >
        {value}
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{hint}</div>
    </div>
  );
}

function KeyCard({
  state,
  onChange,
}: {
  readonly state: KeyState;
  readonly onChange: (next: KeyState, notice: Notice) => void;
}) {
  const [apiKey, setApiKey] = useState('');
  const [busy, setBusy] = useState(false);
  const saved = state.key?.configured === true ? state.key : null;
  const configured = saved !== null;

  const save = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    try {
      const next = await apiFetch<KeyState>('/api/ai-key', 'PUT', { apiKey });
      setApiKey('');
      onChange(next, {
        tone: 'success',
        text: 'Key verified with Google and saved encrypted. Your AI requests now use it.',
      });
    } catch (caught) {
      onChange(state, { tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      onChange(await apiFetch<KeyState>('/api/ai-key', 'DELETE'), {
        tone: 'info',
        text: 'Your key was deleted. Requests use the platform key again.',
      });
    } catch (caught) {
      onChange(state, { tone: 'error', text: errorMessage(caught) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="dashboard-card" style={{ padding: '1.75rem' }} aria-labelledby="byok-title">
      <h3
        id="byok-title"
        style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 0.5rem' }}
      >
        Your Gemini API key
      </h3>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 1.25rem', lineHeight: 1.6 }}>
        Use your own Google Gemini quota for triage and image analysis. The key is verified with Google, encrypted
        (AES-256-GCM) before it is stored, and can never be read back: only its last four characters are shown.
      </p>
      {!state.enabled && <Alert tone="info">Personal keys are not enabled on this server.</Alert>}
      {saved && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
            padding: '0.9rem 1rem',
            borderRadius: '10px',
            border: '1px solid var(--border-light)',
            background: 'var(--glass-bg)',
            marginBottom: '1rem',
          }}
        >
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
      <form onSubmit={(event) => void save(event)} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <label htmlFor="byok-input" className="sr-only">
          Gemini API key
        </label>
        <input
          id="byok-input"
          type="password"
          className="smd-field"
          autoComplete="off"
          spellCheck={false}
          placeholder={configured ? 'Paste a new key to replace it' : 'Paste your key (starts with AIza…)'}
          value={apiKey}
          onChange={(event) => {
            setApiKey(event.target.value);
          }}
          disabled={!state.enabled || busy}
          maxLength={200}
          required
          style={{ flex: '1 1 260px' }}
        />
        <button
          type="submit"
          disabled={!state.enabled || busy || apiKey.trim().length === 0}
          style={{
            padding: '0.7rem 1.25rem',
            background: 'linear-gradient(to right, #4f46e5, #7c3aed)',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: busy ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          {busy && <SpinIcon />}
          {configured ? 'Replace key' : 'Verify & save'}
        </button>
      </form>
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.75rem 0 0' }}>
        Get a key at{' '}
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#4f46e5' }}
        >
          Google AI Studio
        </a>
        . Without one, Samadhan uses the platform key.
      </p>
    </section>
  );
}

function UsageTable({ events }: { readonly events: readonly UsageEvent[] }) {
  if (events.length === 0) {
    return <EmptyState>No Gemini calls yet. Submit a report or scan a photo to see usage here.</EmptyState>;
  }
  return (
    <div className="smd-table-scroll">
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
        <caption className="sr-only">Your most recent Gemini calls</caption>
        <thead>
          <tr style={{ textAlign: 'left', color: 'var(--text-muted)' }}>
            {['When', 'Operation', 'Key', 'Model', 'Tokens (in / out)', 'Latency', 'Result'].map((heading) => (
              <th
                key={heading}
                scope="col"
                style={{
                  padding: '0.6rem 0.75rem',
                  fontWeight: 500,
                  borderBottom: '1px solid var(--border-light)',
                  whiteSpace: 'nowrap',
                }}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={`${event.createdAt}-${event.operation}`} style={{ color: 'var(--text-main)' }}>
              <td style={{ padding: '0.6rem 0.75rem', whiteSpace: 'nowrap' }}>{timeAgo(event.createdAt)}</td>
              <td style={{ padding: '0.6rem 0.75rem' }}>{OPERATION_LABEL[event.operation]}</td>
              <td style={{ padding: '0.6rem 0.75rem' }}>{event.keySource === 'own' ? 'Your key' : 'Platform'}</td>
              <td style={{ padding: '0.6rem 0.75rem', fontFamily: 'monospace', fontSize: '0.8rem' }}>{event.model}</td>
              <td style={{ padding: '0.6rem 0.75rem' }}>
                {NUMBER.format(event.inputTokens)} / {NUMBER.format(event.outputTokens)}
              </td>
              <td style={{ padding: '0.6rem 0.75rem' }}>{(event.latencyMs / 1000).toFixed(1)} s</td>
              <td style={{ padding: '0.6rem 0.75rem', color: event.success ? '#047857' : '#b91c1c', fontWeight: 500 }}>
                {event.success ? 'OK' : 'Failed'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Bring-your-own Gemini key plus a transparent ledger of every AI call made for this user. */
export function AiSettingsView() {
  const [keyState, setKeyState] = useState<KeyState | null>(null);
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [nextKey, nextUsage] = await Promise.all([
      apiFetch<KeyState>('/api/ai-key'),
      apiFetch<{ usage: UsageSummary }>('/api/usage'),
    ]);
    return { nextKey, nextUsage: nextUsage.usage };
  };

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
          setNotice({ tone: 'error', text: errorMessage(caught) });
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
  }, []);

  const refresh = async () => {
    setLoading(true);
    try {
      const { nextKey, nextUsage } = await load();
      setKeyState(nextKey);
      setUsage(nextUsage);
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setLoading(false);
    }
  };

  const totals = usage?.totals;
  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <ViewHeader
        title="Gemini & Usage"
        subtitle="Bring your own Gemini API key and see every AI call made on your behalf."
        actions={<RefreshButton onClick={() => void refresh()} busy={loading} />}
      />
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      <div className="smd-stat-grid">
        <UsageStat
          label="AI requests"
          value={NUMBER.format(totals?.requests ?? 0)}
          hint={`${NUMBER.format(totals?.successful ?? 0)} successful`}
        />
        <UsageStat
          label="Input tokens"
          value={NUMBER.format(totals?.inputTokens ?? 0)}
          hint="Prompt, photos and documents"
        />
        <UsageStat
          label="Output tokens"
          value={NUMBER.format(totals?.outputTokens ?? 0)}
          hint="Structured triage and vision results"
        />
        <UsageStat
          label="On your key"
          value={NUMBER.format(totals?.ownKeyRequests ?? 0)}
          hint="Requests billed to your own quota"
        />
      </div>
      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {keyState && (
          <KeyCard
            state={keyState}
            onChange={(next, nextNotice) => {
              setKeyState(next);
              setNotice(nextNotice);
            }}
          />
        )}
        <section
          className="dashboard-card"
          style={{ padding: '1.75rem' }}
          aria-labelledby="usage-title"
          aria-busy={loading}
        >
          <h3
            id="usage-title"
            style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', margin: '0 0 1rem' }}
          >
            Recent Gemini calls
          </h3>
          <UsageTable events={usage?.recent ?? []} />
        </section>
      </div>
    </div>
  );
}
