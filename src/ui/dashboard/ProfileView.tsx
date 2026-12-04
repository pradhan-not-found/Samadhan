'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { Avatar } from '../brand/Avatar';
import { apiFetch, errorMessage } from '../lib/api-client';
import type { SessionUser } from '../lib/types';
import { GeminiActivity, GeminiKeyCard, GeminiUsageSummary, PRIMARY_BUTTON, useGemini } from './GeminiPanel';
import styles from './ProfileView.module.css';
import { Alert, SpinIcon, useDashboard, ViewHeader } from './shared';

type Editable = Pick<SessionUser, 'name' | 'ward' | 'stateRegion' | 'bio'>;

const AVATAR_STYLE: CSSProperties = {
  boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
  border: '5px solid rgba(255,255,255,0.6)',
};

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
  const readOnlyClass = [styles.readOnly, value ? '' : styles.readOnlyEmpty, multiline ? styles.readOnlyTall : '']
    .filter(Boolean)
    .join(' ');
  const readOnly: ReactNode = <div className={readOnlyClass}>{value || 'Not set'}</div>;
  const wrapperClass = multiline ? styles.fullWidth : undefined;
  if (!editing || !onChange) {
    return (
      <div className={wrapperClass}>
        <span className={styles.label}>{label}</span>
        {readOnly}
      </div>
    );
  }
  return (
    <div className={wrapperClass}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className={`smd-field ${styles.textarea}`}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
          }}
          maxLength={400}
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
                className={styles.secondaryButton}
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
                className={`${PRIMARY_BUTTON} ${styles.saveButton}`}
              >
                {saving && <SpinIcon />}
                Save Changes
              </button>
            </>
          ) : (
            <button
              type="button"
              className={styles.secondaryButton}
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
        <div className={`dashboard-card ${styles.profileCard}`}>
          <div className={styles.avatarWrap}>
            <Avatar seed={user.name || user.email} size={120} style={AVATAR_STYLE} />
          </div>
          <div className={styles.name}>{user.name}</div>
          <div className={styles.email}>{user.email}</div>
          <span className={`smd-chip ${styles.roleChip}`}>{user.role === 'admin' ? 'Administrator' : 'Citizen'}</span>
          {user.ward && (
            <div className={styles.ward}>
              {user.ward}, {user.stateRegion}
            </div>
          )}
          <GeminiUsageSummary gemini={gemini} />
        </div>
        <div className={styles.column}>
          <div className="dashboard-card smd-card-body">
            <h3 className={styles.sectionTitle}>Personal Information</h3>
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
            <p className={styles.footnote}>Your email and role are fixed. Role changes require an administrator.</p>
          </div>
          <GeminiKeyCard gemini={gemini} />
          <GeminiActivity gemini={gemini} />
        </div>
      </div>
    </div>
  );
}
