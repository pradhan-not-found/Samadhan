import type { ReactNode } from 'react';
import { PointList } from '@/ui/landing/FeaturePoints';
import type { PreviewTab } from '@/ui/landing/HeroDashboardPreview';
import { ShowcaseWindow } from '@/ui/landing/ShowcaseWindow';

interface ShowcaseProps {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly tab: PreviewTab;
  readonly reverse?: boolean;
  readonly children: ReactNode;
}

/** Numbered feature section: sparkle points beside a real dashboard screen. */
export function Showcase({ id, number, title, tab, reverse = false, children }: ShowcaseProps) {
  const text = (
    <div className="smd-showcase-text">
      <span className="section-number">{number}</span>
      <h2 id={`${id}-heading`}>{title}</h2>
      <PointList>{children}</PointList>
    </div>
  );
  const screen = <ShowcaseWindow tab={tab} />;
  return (
    <section id={id} className="section card-page smd-anchor" aria-labelledby={`${id}-heading`}>
      <div className={`container smd-showcase ${reverse ? 'smd-showcase--reverse' : ''}`}>
        {reverse ? screen : text}
        {reverse ? text : screen}
      </div>
    </section>
  );
}
