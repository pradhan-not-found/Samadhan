'use client';

import { useEffect, useRef } from 'react';
import { HeroDashboardPreview, type PreviewTab } from './HeroDashboardPreview';

/** Natural size of the app window; it is scaled down to fit inside its frame. */
const WINDOW_WIDTH = 840;
/** Share of the frame's width the window occupies (it sinks only at the bottom). */
const FILL = 0.86;

/**
 * A real dashboard screen inside a desktop-app window, set on the brand gradient.
 * Decorative: `inert` keeps its buttons out of the tab order and away from assistive tech.
 */
export function ShowcaseWindow({ tab, title }: { readonly tab: PreviewTab; readonly title: string }) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const fit = () => {
      frame.style.setProperty('--window-scale', String((frame.clientWidth * FILL) / WINDOW_WIDTH));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={frameRef} className="smd-showcase-frame">
      <div className="smd-showcase-window" inert aria-hidden="true">
        <div className="smd-window-bar">
          <span className="smd-window-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="smd-window-title">{title}</span>
        </div>
        <div className="smd-window-body">
          <HeroDashboardPreview initialTab={tab} variant="window" />
        </div>
      </div>
    </div>
  );
}
