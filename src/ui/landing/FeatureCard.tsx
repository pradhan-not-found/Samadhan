import { Activity, Award, Camera, MapPin, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';

interface Feature {
  readonly title: string;
  readonly subtitle: string;
  readonly Icon: LucideIcon;
  readonly color?: string;
}

/** Original feature list; icons are React components instead of injected SVG strings. */
export const FEATURES: readonly Feature[] = [
  {
    title: 'Image & Video Reporting',
    subtitle: 'Capture and report issues directly from your phone',
    Icon: Camera,
    color: '#818cf8',
  },
  { title: 'AI Categorization', subtitle: 'Gemini tags, triages and verifies every incoming report', Icon: Sparkles },
  { title: 'Geo-location', subtitle: 'Pinpoint exact locations on a digital map', Icon: MapPin },
  { title: 'Community Verification', subtitle: 'Human review of every AI decision before routing', Icon: ShieldCheck },
  { title: 'Gamified Rewards', subtitle: 'Earn badges and reputation for reporting and resolving issues', Icon: Award },
  { title: 'Real-time Tracking', subtitle: 'Follow every ticket from submission to resolution', Icon: Activity },
];

export function FeatureCard({ feature }: { readonly feature: Feature }) {
  const { Icon } = feature;
  return (
    <article className="custom-card">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative local SVG motif */}
      <img src="/assets/motifs/models/model-03.svg" alt="" aria-hidden="true" className="card-blob" />
      <div className="card-icon-wrapper">
        <Icon
          width={24}
          height={24}
          strokeWidth={2}
          aria-hidden="true"
          style={feature.color ? { color: feature.color } : undefined}
        />
      </div>
      <div className="card-content">
        <h3 className="card-title">{feature.title}</h3>
        <span className="card-subtitle">{feature.subtitle}</span>
      </div>
    </article>
  );
}
