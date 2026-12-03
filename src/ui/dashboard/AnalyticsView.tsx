'use client';

import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch, errorMessage } from '../lib/api-client';
import type { PlatformStats } from '../lib/types';
import { Alert } from './shared';

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--bg-card)',
  border: '1px solid var(--border-medium)',
  borderRadius: '8px',
  color: 'var(--text-main)',
};

function Kpi({
  label,
  value,
  note,
  noteColor = '#047857',
}: {
  readonly label: string;
  readonly value: string;
  readonly note: string;
  readonly noteColor?: string;
}) {
  return (
    <div className="dashboard-card" style={{ padding: '1.5rem' }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{label}</div>
      <div style={{ fontSize: '2rem', fontFamily: 'var(--font-display)', color: 'var(--text-main)' }}>{value}</div>
      <div style={{ color: noteColor, fontSize: '0.75rem', marginTop: '0.5rem' }}>{note}</div>
    </div>
  );
}

/** Platform analytics computed server-side from real tickets (no hard-coded numbers). */
export function AnalyticsView() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<{ stats: PlatformStats }>('/api/stats')
      .then((result) => {
        setStats(result.stats);
      })
      .catch((caught: unknown) => {
        setError(errorMessage(caught));
      });
  }, []);

  const accuracy = stats?.aiAccuracyPct;
  return (
    <div className="animate-fade-in" style={{ padding: '2rem 0' }}>
      <h2 className="section-title">Platform Analytics</h2>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="analytics-grid" aria-busy={stats === null}>
        <Kpi
          label="Total Issues Reported"
          value={stats ? stats.totalIssues.toLocaleString('en-IN') : '—'}
          note="Live from the ticket store"
        />
        <Kpi
          label="Average Resolution Time"
          value={stats?.avgResolutionDays == null ? 'N/A' : `${String(stats.avgResolutionDays)} Days`}
          note="Based on resolved tickets"
        />
        <Kpi
          label="AI Triage Acceptance"
          value={accuracy == null ? 'N/A' : `${String(accuracy)}%`}
          note={
            stats
              ? `Share of ${String(stats.reviewedCount)} officer-reviewed tickets kept without override`
              : 'Awaiting reviews'
          }
          noteColor="#2563eb"
        />
      </div>
      <div className="smd-chart-grid">
        <figure
          className="dashboard-card"
          style={{ padding: '2rem', height: '350px', display: 'flex', flexDirection: 'column', margin: 0 }}
        >
          <figcaption style={{ color: 'var(--text-main)', fontWeight: 500, marginBottom: '1rem' }}>
            Issues Reported (Past Week)
          </figcaption>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={[...(stats?.analyticsData ?? [])]}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                accessibilityLayer
              >
                <defs>
                  <linearGradient id="colorRoads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorElec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="roads"
                  name="Road Infrastructure"
                  stroke="#f97316"
                  fill="url(#colorRoads)"
                />
                <Area
                  type="monotone"
                  dataKey="water"
                  name="Water & Sanitation"
                  stroke="#3b82f6"
                  fill="url(#colorWater)"
                />
                <Area type="monotone" dataKey="electrical" name="Electrical" stroke="#10b981" fill="url(#colorElec)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </figure>
        <figure
          className="dashboard-card"
          style={{ padding: '2rem', height: '350px', display: 'flex', flexDirection: 'column', margin: 0 }}
        >
          <figcaption style={{ color: 'var(--text-main)', fontWeight: 500, marginBottom: '1rem' }}>
            Top Categories
          </figcaption>
          <div style={{ flex: 1, minHeight: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...(stats?.categoryData ?? [])]}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                accessibilityLayer
              >
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis
                  dataKey="name"
                  type="category"
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={110}
                />
                <Tooltip cursor={{ fill: 'var(--glass-bg)' }} contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Tickets" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>
      </div>
    </div>
  );
}
