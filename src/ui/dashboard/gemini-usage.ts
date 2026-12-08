import type { StoredKeyStatus, UsageSummary } from '@/application/ports/ai-usage';

const NO_TOTALS = { requests: 0, successful: 0, inputTokens: 0, outputTokens: 0 };

/** What the profile card's usage summary shows, with missing totals read as zero. */
export interface UsageFigures {
  readonly requests: number;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly totalTokens: number;
  readonly inputShare: number;
  readonly successRate: string;
}

/** Works out the summary's request, token, share and success figures from the metered usage. */
export function usageFigures(usage: UsageSummary | null): UsageFigures {
  const { requests, successful, inputTokens, outputTokens } = { ...NO_TOTALS, ...usage?.totals };
  const totalTokens = inputTokens + outputTokens;
  const inputShare = totalTokens === 0 ? 0 : Math.round((inputTokens / totalTokens) * 100);
  const successRate = requests === 0 ? '–' : `${String(Math.round((successful / requests) * 100))}%`;
  return { requests, inputTokens, outputTokens, totalTokens, inputShare, successRate };
}

/** The user's stored key, or null when none is configured. */
export function savedKey(keyState: { readonly key: StoredKeyStatus | null } | null): StoredKeyStatus | null {
  return keyState?.key?.configured === true ? keyState.key : null;
}
