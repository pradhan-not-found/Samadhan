'use client';

import { HeroDashboardPreview, type PreviewTab } from './HeroDashboardPreview';
import { useFitToFrame } from './use-fit-to-frame';

/** Natural size of the app window; it is scaled down to fit inside its frame. */
const WINDOW_WIDTH = 840;
/** Share of the frame's width the window occupies (it sinks only at the bottom). */
const FILL = 0.86;

function fitWindow(frame: HTMLDivElement): void {
  frame.style.setProperty('--window-scale', String((frame.clientWidth * FILL) / WINDOW_WIDTH));
}

/**
 * A real dashboard screen as a clean card, set on the brand gradient.
 * Decorative: `inert` keeps its buttons out of the tab order and away from assistive tech.
 */
export function ShowcaseWindow({ tab }: { readonly tab: PreviewTab }) {
  const frameRef = useFitToFrame(fitWindow);

  return (
    <div ref={frameRef} className="smd-showcase-frame">
      <div className="smd-showcase-window" inert aria-hidden="true">
        <div className="smd-window-body">
          <HeroDashboardPreview initialTab={tab} variant="window" />
        </div>
      </div>
    </div>
  );
}
