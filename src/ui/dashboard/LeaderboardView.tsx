'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { AvatarCircle } from '../brand/Avatar';
import { Spinner } from '../brand/Spinner';
import { apiFetch, errorMessage } from '../lib/api-client';
import type { LeaderboardEntry } from '../lib/types';
import styles from './LeaderboardView.module.css';
import { Alert, Pill, PinIcon, useDashboard, ViewHeader } from './shared';

const PODIUM = ['#f59e0b', '#94a3b8', '#cd7c3e'];
function Medal({ rank }: { readonly rank: number }) {
  const fill = PODIUM[rank - 1];
  if (!fill) {
    return <span className={styles.rankText}>#{rank}</span>;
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

/** Trophy-prefixed title for the leaderboard header. */
function LeaderboardTitle() {
  return (
    <>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" aria-hidden="true">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M18 2H6v7a6 6 0 0 0 12 0V2z" />
      </svg>
      Community Leaderboard
    </>
  );
}

/** Top three contributors, arranged second / first / third. */
function Podium({ leaders }: { readonly leaders: readonly LeaderboardEntry[] }) {
  const podium = [leaders[1], leaders[0], leaders[2]];
  return (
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
            className={`dashboard-card ${styles.podiumCard} ${center ? styles.podiumCenter : ''}`}
            style={{ '--podium-border': `${color}30`, '--podium-tint': `${color}12` } as CSSProperties}
          >
            <div className={styles.podiumAvatar}>
              <AvatarCircle seed={leader.name} size={56} padding={4} />
            </div>
            <div className={styles.podiumMedal}>
              <Medal rank={leader.rank} />
            </div>
            <div className={styles.podiumName}>{leader.name}</div>
            <div className={styles.podiumScore}>{leader.score.toLocaleString('en-IN')}</div>
            <div className={styles.podiumReports}>{leader.reports} reports</div>
          </div>
        );
      })}
    </div>
  );
}

/** Full ranking table, highlighting the signed-in user's row. */
function LeaderTable({ leaders, userId }: { readonly leaders: readonly LeaderboardEntry[]; readonly userId: string }) {
  return (
    <div className={`dashboard-card smd-table-scroll ${styles.tableCard}`}>
      <table className="admin-table">
        <caption className="sr-only">All contributors ranked by impact score</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.rankHead}>
              Rank
            </th>
            <th scope="col">Contributor</th>
            <th scope="col" className={`smd-lb-hide-sm ${styles.center}`}>
              Reports
            </th>
            <th scope="col" className={styles.right}>
              Score
            </th>
          </tr>
        </thead>
        <tbody>
          {leaders.map((leader) => {
            const isYou = leader.userId === userId;
            return (
              <tr key={leader.userId} className={isYou ? styles.youRow : undefined}>
                <td className={styles.center}>
                  <Medal rank={leader.rank} />
                </td>
                <td>
                  <div className={styles.contributor}>
                    <AvatarCircle seed={leader.name} size={36} padding={2} />
                    <span className={isYou ? `${styles.name} ${styles.nameYou}` : styles.name}>
                      {leader.name}
                      {isYou && <span className={`smd-chip ${styles.youChip}`}>You</span>}
                    </span>
                  </div>
                </td>
                <td className={`smd-lb-hide-sm ${styles.reportsCell}`}>{leader.reports}</td>
                <td className={styles.scoreCell}>{leader.score.toLocaleString('en-IN')}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={styles.footnote}>
        Scores combine your base score with points from submitted, approved and resolved tickets.
      </p>
    </div>
  );
}

/** Loading, empty or populated leaderboard content. */
function LeaderboardBody({
  leaders,
  userId,
}: {
  readonly leaders: readonly LeaderboardEntry[] | null;
  readonly userId: string;
}) {
  if (leaders === null) {
    return (
      <div className={styles.loading}>
        <Spinner label="Loading leaderboard" className={styles.loadingSpinner} />
      </div>
    );
  }
  if (leaders.length === 0) {
    return (
      <div className={`dashboard-card ${styles.emptyCard}`}>
        No leaders found yet. Be the first to earn impact points!
      </div>
    );
  }
  return (
    <>
      <Podium leaders={leaders} />
      <LeaderTable leaders={leaders} userId={userId} />
    </>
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

  return (
    <div className="animate-fade-in smd-view">
      <ViewHeader
        title={<LeaderboardTitle />}
        subtitle="Top contributors on Samadhan"
        actions={
          <Pill>
            <PinIcon />
            {user.ward}, {user.stateRegion}
          </Pill>
        }
      />
      {error && <Alert tone="error">{error}</Alert>}
      <LeaderboardBody leaders={leaders} userId={user.id} />
    </div>
  );
}
