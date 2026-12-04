'use client';

import { useEffect, useState } from 'react';
import { AvatarCircle } from '../brand/Avatar';
import { Spinner } from '../brand/Spinner';
import { apiFetch, errorMessage } from '../lib/api-client';
import type { LeaderboardEntry } from '../lib/types';
import { Alert, Pill, PinIcon, useDashboard, ViewHeader } from './shared';

const PODIUM = ['#f59e0b', '#94a3b8', '#cd7c3e'];

function Medal({ rank }: { readonly rank: number }) {
  const fill = PODIUM[rank - 1];
  if (!fill) {
    return <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>#{rank}</span>;
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label={`Rank ${String(rank)}`}>
      <circle cx="12" cy="12" r="9" fill={fill} />
      <text x="12" y="16" textAnchor="middle" fontSize="10" fontWeight="bold" fill="white">
        {rank}
      </text>
    </svg>
  );
}

export function LeaderboardView() {
  const { user } = useDashboard();
  const [leaders, setLeaders] = useState<readonly LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((result) => {
        setLeaders(result.leaderboard);
      })
      .catch((caught: unknown) => {
        setError(errorMessage(caught));
        setLeaders([]);
      });
  }, []);

  const podium = leaders ? [leaders[1], leaders[0], leaders[2]] : [];
  return (
    <div className="animate-fade-in smd-view">
      <ViewHeader
        title={
          <>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M18 2H6v7a6 6 0 0 0 12 0V2z" />
            </svg>
            Community Leaderboard
          </>
        }
        subtitle="Top contributors on Samadhan"
        actions={
          <Pill>
            <PinIcon />
            {user.ward}, {user.stateRegion}
          </Pill>
        }
      />
      {error && <Alert tone="error">{error}</Alert>}
      {leaders === null ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4rem 0', gap: '1rem' }}>
          <Spinner label="Loading leaderboard" style={{ width: '2.5rem', height: '2.5rem', color: '#f59e0b' }} />
        </div>
      ) : leaders.length === 0 ? (
        <div className="dashboard-card" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No leaders found yet. Be the first to earn impact points!
        </div>
      ) : (
        <>
          <div className="smd-podium">
            {podium.map((leader, index) => {
              if (!leader) {
                return <div key={`empty-${String(index)}`} />;
              }
              const color = PODIUM[leader.rank - 1] ?? '#94a3b8';
              const center = index === 1;
              return (
                <div
                  key={leader.userId}
                  className="dashboard-card"
                  style={{
                    padding: '1.5rem 1rem',
                    textAlign: 'center',
                    border: `1px solid ${color}30`,
                    background: center ? `linear-gradient(160deg, ${color}12, transparent)` : undefined,
                    transform: center ? 'scale(1.03)' : undefined,
                  }}
                >
                  <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>
                    <AvatarCircle seed={leader.name} size={56} padding={4} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                    <Medal rank={leader.rank} />
                  </div>
                  <div
                    style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.25rem' }}
                  >
                    {leader.name}
                  </div>
                  <div
                    style={{
                      fontSize: '1.4rem',
                      fontWeight: 800,
                      color: 'var(--text-main)',
                      fontFamily: 'var(--font-display)',
                    }}
                  >
                    {leader.score.toLocaleString('en-IN')}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {leader.reports} reports
                  </div>
                </div>
              );
            })}
          </div>
          <div className="dashboard-card smd-table-scroll" style={{ padding: '1.5rem' }}>
            <table className="admin-table">
              <caption className="sr-only">All contributors ranked by impact score</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ width: '56px', textAlign: 'center' }}>
                    Rank
                  </th>
                  <th scope="col">Contributor</th>
                  <th scope="col" className="smd-lb-hide-sm" style={{ textAlign: 'center' }}>
                    Reports
                  </th>
                  <th scope="col" style={{ textAlign: 'right' }}>
                    Score
                  </th>
                </tr>
              </thead>
              <tbody>
                {leaders.map((leader) => {
                  const isYou = leader.userId === user.id;
                  return (
                    <tr key={leader.userId} style={isYou ? { backgroundColor: 'rgba(59,130,246,0.08)' } : undefined}>
                      <td style={{ textAlign: 'center' }}>
                        <Medal rank={leader.rank} />
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <AvatarCircle seed={leader.name} size={36} padding={2} />
                          <span style={{ fontWeight: 600, color: isYou ? '#2563eb' : 'var(--text-main)' }}>
                            {leader.name}
                            {isYou && (
                              <span
                                className="smd-chip"
                                style={{ marginLeft: '0.4rem', color: '#2563eb', backgroundColor: '#3b82f615' }}
                              >
                                You
                              </span>
                            )}
                          </span>
                        </div>
                      </td>
                      <td className="smd-lb-hide-sm" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        {leader.reports}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                        {leader.score.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p
              style={{
                marginTop: '1.25rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-light)',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
              }}
            >
              Scores combine your base score with points from submitted, approved and resolved tickets.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
