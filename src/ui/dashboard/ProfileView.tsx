'use client';

import { useState, type ReactNode } from 'react';
import { Avatar } from '../brand/Avatar';
import { apiFetch, errorMessage } from '../lib/api-client';
import type { SessionUser } from '../lib/types';
import { GeminiActivity, GeminiKeyCard, GeminiUsageSummary, PRIMARY_BUTTON, useGemini } from './GeminiPanel';
import { Alert, SpinIcon, useDashboard, ViewHeader } from './shared';

type Editable = Pick<SessionUser, 'name' | 'ward' | 'stateRegion' | 'bio'>;

function Field({
  id,
  label,
  value,
  editing,
  onChange,
  multiline,
}: {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly editing: boolean;
  readonly onChange?: (value: string) => void;
  readonly multiline?: boolean;
}) {
  const labelStyle = {
    display: 'block',
    marginBottom: '0.4rem',
    fontSize: '0.75rem',
    fontWeight: 500,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  } as const;
  const readOnly: ReactNode = (
    <div
      style={{
        padding: '0.75rem 0.9rem',
        backgroundColor: 'var(--glass-bg)',
        borderRadius: '9px',
        border: '1px solid var(--border-light)',
        fontSize: '0.875rem',
        color: value ? 'var(--text-main)' : 'var(--text-muted)',
        minHeight: multiline ? '80px' : '42px',
      }}
    >
      {value || 'Not set'}
    </div>
  );
  if (!editing || !onChange) {
    return (
      <div style={{ gridColumn: multiline ? '1 / -1' : undefined }}>
        <span style={labelStyle}>{label}</span>
        {readOnly}
      </div>
    );
  }
  return (
    <div style={{ gridColumn: multiline ? '1 / -1' : undefined }}>
      <label htmlFor={id} style={labelStyle}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className="smd-field"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          maxLength={400}
          style={{ height: '80px', resize: 'none' }}
        />
      ) : (
        <input
          id={id}
          className="smd-field"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          maxLength={80}
        />
      )}
    </div>
  );
}

export function ProfileView() {
  const { user, setUser } = useDashboard();
  const gemini = useGemini();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Editable>({
    name: user.name,
    ward: user.ward,
    stateRegion: user.stateRegion,
    bio: user.bio,
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const set = (key: keyof Editable) => (value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const result = await apiFetch<{ user: SessionUser }>('/api/profile', 'PUT', draft);
      setUser({ ...result.user, impactScore: user.impactScore });
      setEditing(false);
      setNotice({ tone: 'success', text: 'Profile saved.' });
    } catch (caught) {
      setNotice({ tone: 'error', text: errorMessage(caught) });
    } finally {
      setSaving(false);
    }
  };

  const secondaryButton = {
    padding: '0.6rem 1.2rem',
    backgroundColor: 'var(--glass-bg)',
    border: '1px solid var(--border-medium)',
    borderRadius: '30px',
    color: 'var(--text-main)',
    fontSize: '0.85rem',
    cursor: 'pointer',
    fontWeight: 500,
  } as const;
  return (
    <div className="animate-fade-in smd-view">
      <ViewHeader
        title="My Profile"
        subtitle="Manage your account details and preferences"
        actions={
          editing ? (
            <>
              <button
                type="button"
                style={secondaryButton}
                onClick={() => {
                  setEditing(false);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void save()}
                disabled={saving}
                style={{ ...PRIMARY_BUTTON, padding: '0.6rem 1.4rem', fontSize: '0.85rem', cursor: 'pointer' }}
              >
                {saving && <SpinIcon />}
                Save Changes
              </button>
            </>
          ) : (
            <button
              type="button"
              style={secondaryButton}
              onClick={() => {
                setEditing(true);
              }}
            >
              Edit Profile
            </button>
          )
        }
      />
      {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      <div className="smd-profile-grid">
        <div className="dashboard-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <Avatar
              seed={user.name || user.email}
              size={120}
              style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.15)', border: '5px solid rgba(255,255,255,0.6)' }}
            />
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
            {user.name}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', wordBreak: 'break-all' }}>
            {user.email}
          </div>
          <span
            className="smd-chip"
            style={{
              background: 'linear-gradient(135deg, #6366f120, #8b5cf620)',
              border: '1px solid #6366f130',
              color: '#4f46e5',
              padding: '0.3rem 1rem',
            }}
          >
            {user.role === 'admin' ? 'Administrator' : 'Citizen'}
          </span>
          {user.ward && (
            <div
              style={{
                marginTop: '1.25rem',
                padding: '0.75rem 1rem',
                borderRadius: '10px',
                border: '1px solid #6366f120',
                fontSize: '0.8rem',
                color: '#4f46e5',
                fontWeight: 500,
              }}
            >
              {user.ward}, {user.stateRegion}
            </div>
          )}
          <GeminiUsageSummary gemini={gemini} />
        </div>
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          <div className="dashboard-card smd-card-body">
            <h3
              style={{
                fontSize: '0.95rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                margin: '0 0 1.5rem',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-light)',
              }}
            >
              Personal Information
            </h3>
            <div className="smd-two-col">
              <Field id="pf-name" label="Full Name" value={draft.name} editing={editing} onChange={set('name')} />
              <Field id="pf-email" label="Email Address" value={user.email} editing={false} />
              <Field
                id="pf-role"
                label="Role"
                value={user.role === 'admin' ? 'Department admin' : 'Citizen'}
                editing={false}
              />
              <Field id="pf-ward" label="Ward / Sector" value={draft.ward} editing={editing} onChange={set('ward')} />
              <Field
                id="pf-state"
                label="State"
                value={draft.stateRegion}
                editing={editing}
                onChange={set('stateRegion')}
              />
              <Field id="pf-bio" label="Bio" value={draft.bio} editing={editing} onChange={set('bio')} multiline />
            </div>
            <p style={{ marginTop: '1.25rem', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
              Your email and role are fixed. Role changes require an administrator.
            </p>
          </div>
          <GeminiKeyCard gemini={gemini} />
          <GeminiActivity gemini={gemini} />
        </div>
      </div>
    </div>
  );
}
