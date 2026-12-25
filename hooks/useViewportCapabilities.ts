'use client';

import { useSyncExternalStore } from 'react';

interface ViewportMetrics {
  width: number;
  height: number;
  isDesktop: boolean;
  canPinHeight: boolean;
}

const DEFAULT_METRICS: ViewportMetrics = {
  width: 1440,
  height: 900,
  isDesktop: true,
  canPinHeight: true,
};

let cachedMetrics: ViewportMetrics = DEFAULT_METRICS;

function readMetrics(): ViewportMetrics {
  if (typeof window === 'undefined') return DEFAULT_METRICS;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const isDesktop = w >= 1024;
  // Ignore mobile browser address-bar height fluctuations (only recalculate when width changes
  // or on desktop when crossing the 660px short-laptop pin threshold).
  const canPinHeight = isDesktop && h >= 660;
  if (
    cachedMetrics.isDesktop === isDesktop &&
    cachedMetrics.canPinHeight === canPinHeight &&
    Math.abs(cachedMetrics.width - w) < 2 &&
    (!isDesktop || Math.abs(cachedMetrics.height - h) < 2)
  ) {
    return cachedMetrics;
  }
  cachedMetrics = {
    width: w,
    height: h,
    isDesktop,
    canPinHeight,
  };
  return cachedMetrics;
}

function subscribeViewport(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('resize', cb, { passive: true });
  window.addEventListener('orientationchange', cb, { passive: true });
  return () => {
    window.removeEventListener('resize', cb);
    window.removeEventListener('orientationchange', cb);
  };
}

export function useViewportCapabilities(): ViewportMetrics {
  return useSyncExternalStore(
    subscribeViewport,
    readMetrics,
    () => DEFAULT_METRICS
  );
}
