import type { ReactNode } from 'react';
import { AnalyticsView } from './AnalyticsView';
import { AutoRoutingView } from './AutoRoutingView';
import { ImageAnalysisView } from './ImageAnalysisView';
import { ImpactScoreView } from './ImpactScoreView';
import { IncomingIssuesView } from './IncomingIssuesView';
import { IssueCategorizationView } from './IssueCategorizationView';
import { LeaderboardView } from './LeaderboardView';
import { MyReportsView } from './MyReportsView';
import { ProfileView } from './ProfileView';
import { TrackReportView } from './TrackReportView';

interface ViewContext {
  readonly focusTicket: string | null;
  readonly openTicket: (ticketId: string) => void;
}

const VIEWS: Readonly<Record<string, (context: ViewContext) => ReactNode>> = {
  'my-reports': () => <MyReportsView />,
  'track-report': () => <TrackReportView />,
  'impact-score': () => <ImpactScoreView />,
  leaderboard: () => <LeaderboardView />,
  profile: () => <ProfileView />,
  analytics: () => <AnalyticsView />,
  'incoming-issues': ({ openTicket }) => <IncomingIssuesView onOpen={openTicket} />,
  'issue-categorization': ({ focusTicket }) => <IssueCategorizationView focusTicket={focusTicket} />,
  'auto-routing': () => <AutoRoutingView />,
  'image-analysis': () => <ImageAnalysisView />,
};

/** Renders the view for a dashboard tab id, or nothing for an unknown id. */
export function DashboardView({ tab, ...context }: ViewContext & { readonly tab: string }) {
  return VIEWS[tab]?.(context) ?? null;
}
