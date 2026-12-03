'use client';

import { useEffect, useRef } from 'react';

/**
 * Calls `fit` with the frame element now and whenever it resizes, so fixed-size
 * artwork can be scaled through CSS custom properties instead of re-rendering.
 */
export function useFitToFrame(fit: (frame: HTMLDivElement) => void) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => {
      fit(frame);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => {
      observer.disconnect();
    };
  }, [fit]);

  return frameRef;
}
