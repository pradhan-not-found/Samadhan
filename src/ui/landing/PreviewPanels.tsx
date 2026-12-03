import { Activity, Award, CheckCircle, Clock } from 'lucide-react';
import { Avatar } from '../brand/Avatar';

const SHELL = {
  backgroundColor: 'white',
  color: '#111',
  width: '100%',
  height: '100%',
  borderRadius: '16px',
  display: 'flex',
  flexDirection: 'column',
} as const;
const HEAD = {
  padding: '1.5rem',
  borderBottom: '1px solid #e2e8f0',
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  backgroundColor: '#f8fafc',
} as const;
const ELLIPSIS = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } as const;

function StreamItem({
  title,
  meta,
  tone,
  label,
  Icon,
}: {
  readonly title: string;
  readonly meta: string;
  readonly tone: { fg: string; bg: string; text: string };
  readonly label: string;
  readonly Icon: typeof Clock;
}) {
  return (
    <li
      style={{
        display: 'flex',
        gap: '1rem',
        alignItems: 'center',
        background: 'white',
        padding: '1rem',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
      }}
    >
      <div
        style={{
          flexShrink: 0,
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          background: tone.bg,
          color: tone.fg,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <Icon size={20} aria-hidden="true" />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: 600,
            marginBottom: '0.25rem',
          }}
        >
          <span style={ELLIPSIS}>{title}</span>
          <span
            style={{
              flexShrink: 0,
              fontSize: '0.75rem',
              background: tone.bg,
              color: tone.text,
              padding: '0.15rem 0.5rem',
              borderRadius: '20px',
            }}
          >
            {label}
          </span>
        </div>
        <div style={{ fontSize: '0.85rem', color: '#64748b', ...ELLIPSIS }}>{meta}</div>
      </div>
    </li>
  );
}

/** "Transparent Tracking" panel from the original Vision section. */
export function VisionPreview() {
  return (
    <div style={SHELL}>
      <div style={HEAD}>
        <Activity size={20} color="#3b82f6" aria-hidden="true" />
        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Transparent Tracking</h3>
      </div>
      <div style={{ padding: '1.5rem', flex: 1, overflow: 'hidden' }}>
        <p style={{ color: '#333', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          Every citizen&apos;s report is transparently tracked. The community can monitor the municipal
          corporation&apos;s response and resolution time in real-time.
        </p>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ flex: 1, background: '#f1f5f9', padding: '1rem', borderRadius: '12px' }}>
            <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.25rem' }}>Resolution Rate</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#047857' }}>92%</div>
          </div>
          <div style={{ flex: 1, background: '#f1f5f9', padding: '1rem', borderRadius: '12px' }}>
            <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.25rem' }}>Avg. Time</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2563eb' }}>48 Hrs</div>
          </div>
        </div>
        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Live Action Stream</h4>
        <ul style={{ display: 'flex', flexDirection: 'column', gap: '1rem', listStyle: 'none', padding: 0, margin: 0 }}>
          <StreamItem
            title="Pothole Fixed"
            meta="PWD • Sector 4 • 2 mins ago"
            label="Resolved"
            Icon={CheckCircle}
            tone={{ fg: '#10b981', bg: '#d1fae5', text: '#065f46' }}
          />
          <StreamItem
            title="Garbage Clearance"
            meta="Sanitation • Market • 1 hr ago"
            label="In Progress"
            Icon={Clock}
            tone={{ fg: '#f59e0b', bg: '#fef3c7', text: '#92400e' }}
          />
        </ul>
      </div>
    </div>
  );
}

function LeaderRow({
  rank,
  name,
  points,
  you,
}: {
  readonly rank: number;
  readonly name: string;
  readonly points: string;
  readonly you?: boolean;
}) {
  return (
    <li
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.85rem',
        background: you ? 'white' : '#f8fafc',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: you ? '0 4px 15px rgba(0,0,0,0.05)' : undefined,
      }}
    >
      <span style={{ fontWeight: 800, color: rank === 1 ? '#b45309' : '#64748b', width: '20px', textAlign: 'center' }}>
        {rank}
      </span>
      <Avatar
        seed={name}
        size={36}
        style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.15)', border: '2px solid rgba(255,255,255,0.85)' }}
      />
      <span style={{ flex: 1, fontSize: '0.95rem', fontWeight: 600, color: '#1e293b', ...ELLIPSIS }}>
        {name} {you && <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#4f46e5' }}>(You)</span>}
      </span>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem',
          fontWeight: 700,
          color: '#047857',
          flexShrink: 0,
        }}
      >
        {points} <span style={{ fontSize: '0.7rem', color: '#64748b' }}>pts</span>
      </div>
    </li>
  );
}

/** "Civic Gamification" panel from the original Gamification section. */
export function GamificationPreview() {
  return (
    <div style={SHELL}>
      <div style={HEAD}>
        <Award size={20} color="#8b5cf6" aria-hidden="true" />
        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Civic Gamification</h3>
      </div>
      <div style={{ padding: '1.5rem', flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2.5rem' }}>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.5rem 0' }}>Your Impact Score</h4>
          <p style={{ fontSize: '0.9rem', color: '#64748b', margin: '0 0 1.5rem 0' }}>Top 5% Civic Guardian</p>
          <div
            role="img"
            aria-label="1,450 points, 82% to the next badge"
            style={{
              width: '160px',
              height: '160px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              background: 'conic-gradient(#059669 0% 82%, #f1f5f9 82% 100%)',
              boxShadow: '0 10px 25px rgba(5, 150, 105, 0.15)',
            }}
          >
            <div
              style={{
                width: '130px',
                height: '130px',
                background: 'white',
                borderRadius: '50%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: '2.2rem', fontWeight: 800, color: '#111', lineHeight: 1.1 }}>1,450</span>
              <span
                style={{
                  fontSize: '0.8rem',
                  color: '#64748b',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                Points
              </span>
            </div>
          </div>
        </div>
        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Weekly Leaderboard</h4>
        <ul
          style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', listStyle: 'none', padding: 0, margin: 0 }}
        >
          <LeaderRow rank={1} name="Anita K." points="2,100" />
          <LeaderRow rank={2} name="Venkatesh D." points="1,450" you />
        </ul>
      </div>
    </div>
  );
}
