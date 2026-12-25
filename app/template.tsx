'use client';

import React from 'react';

/**
 * Lightweight opacity-only route transition wrapper.
 * Avoids applying CSS `transform` on an ancestor of `position: fixed` elements
 * (Navbar, CursorGlow, PlaybackControls) and avoids breaking GSAP ScrollTrigger pinning.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="se-route-fade">{children}</div>;
}
