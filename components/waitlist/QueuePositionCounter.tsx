'use client';

import React, { useEffect, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface QueuePositionCounterProps {
  value: number;
  prefix?: string;
  className?: string;
}

/**
 * Smooth number counting animation driven strictly by real backend-supplied integers.
 * Never fabricates or randomizes queue positions.
 */
export function QueuePositionCounter({
  value,
  prefix = '',
  className,
}: QueuePositionCounterProps) {
  const reducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (reducedMotion || value <= 0) {
      return;
    }

    const duration = 720;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayValue(Math.round(value * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [value, reducedMotion]);

  const shown = reducedMotion || value <= 0 ? value : displayValue;

  return (
    <span className={className}>
      {prefix}
      {shown.toLocaleString()}
    </span>
  );
}
