import React, { type RefObject } from 'react';

interface SceneProgressProps {
  progressBarRef: RefObject<HTMLDivElement | null>;
}

/**
 * Hairline scroll progress line along the top viewport edge.
 */
export function SceneProgress({ progressBarRef }: SceneProgressProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-px bg-[#AFC8FA]/10"
    >
      <div
        ref={progressBarRef}
        className="h-full w-full origin-left bg-[#AFC8FA]/70"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
