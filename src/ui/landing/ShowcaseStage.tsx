'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { DashboardPanel, HeroDashboardPreview } from './HeroDashboardPreview';
import type { StageVariant } from './stage-variants';

/** The stage is laid out at this width, then scaled as one piece to fit its frame. */
const STAGE_WIDTH = 1400;

function Card({ className, children }: { readonly className: string; readonly children: ReactNode }) {
  return <div className={`smd-stage-card ${className}`}>{children}</div>;
}

function StageContent({ variant }: { readonly variant: StageVariant }) {
  if (variant === 'solo') {
    return (
      <Card className="smd-stage-solo">
        <HeroDashboardPreview variant="window" />
      </Card>
    );
  }
  if (variant === 'panels') {
    return (
      <>
        <Card className="smd-stage-panel-a">
          <DashboardPanel view="my-reports" />
        </Card>
        <Card className="smd-stage-panel-b">
          <DashboardPanel view="leaderboard" />
        </Card>
      </>
    );
  }
  return (
    <>
      <Card className="smd-stage-main">
        <HeroDashboardPreview variant="window" />
      </Card>
      <Card className="smd-stage-float">
        <DashboardPanel view="leaderboard" />
      </Card>
    </>
  );
}

/** Dashboard screens composed on the brand gradient. Decorative, so it is inert. */
export function ShowcaseStage({ variant = 'layered' }: { readonly variant?: StageVariant }) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const fit = () => {
      frame.style.setProperty('--stage-scale', String(frame.clientWidth / STAGE_WIDTH));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={frameRef} className="smd-showcase-frame smd-stage-frame">
      <div className="smd-stage" inert aria-hidden="true">
        <StageContent variant={variant} />
      </div>
    </div>
  );
}
