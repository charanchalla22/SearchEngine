'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import './BorderGlow.css';

export interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  edgeSensitivity?: number;
  glowColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  glowIntensity?: number;
  coneSpread?: number;
  animated?: boolean;
  colors?: [string, string, string] | string[];
  style?: React.CSSProperties;
}

function parseHslTriple(raw: string): string {
  const parts = raw.trim().split(/\s+/);
  if (parts.length !== 3) return '217 91% 60%';
  const h = parts[0];
  const s = parts[1].endsWith('%') ? parts[1] : `${parts[1]}%`;
  const l = parts[2].endsWith('%') ? parts[2] : `${parts[2]}%`;
  return `${h} ${s} ${l}`;
}

/**
 * React Bits BorderGlow adapted to TypeScript & dual themes.
 * Uses direct DOM CSS variables (no React re-renders on pointermove).
 */
export function BorderGlow({
  children,
  className,
  innerClassName,
  edgeSensitivity = 30,
  glowColor = '217 91 60',
  borderRadius = 28,
  glowRadius = 40,
  glowIntensity = 0.85,
  coneSpread = 25,
  animated = false,
  colors = ['#3b82f6', '#38bdf8', '#818cf8'],
  style,
}: BorderGlowProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || animated) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (reduce || coarse) return;

    let rafId = 0;
    let lastX = -9999;
    let lastY = -9999;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = lastX - rect.left;
      const y = lastY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;

      // Distance outside card box
      const outX = Math.max(-x, 0, x - rect.width);
      const outY = Math.max(-y, 0, y - rect.height);
      const outDist = Math.hypot(outX, outY);

      if (outDist > Math.max(glowRadius * 1.4, 56)) {
        el.style.setProperty('--edge-proximity', '0');
        return;
      }

      const angleRad = Math.atan2(y - cy, x - cx);
      const cssAngle = (angleRad * 180) / Math.PI + 90;

      // Edge proximity score (0..100), highest near the perimeter
      let proximity = 0;
      if (outDist > 0) {
        proximity = Math.max(0, 100 - (outDist / Math.max(1, glowRadius * 1.4)) * 100);
      } else {
        const kx = cx / Math.max(1, Math.abs(x - cx));
        const ky = cy / Math.max(1, Math.abs(y - cy));
        proximity = Math.min(100, (1 / Math.min(kx, ky)) * 100);
      }

      el.style.setProperty('--cursor-angle', `${cssAngle.toFixed(1)}deg`);
      el.style.setProperty('--edge-proximity', proximity.toFixed(1));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onLeave = () => {
      el.style.setProperty('--edge-proximity', '0');
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [animated, glowRadius]);

  const handleReset = useCallback(() => {
    cardRef.current?.style.setProperty('--edge-proximity', '0');
  }, []);

  const cssVars = {
    '--edge-sensitivity': String(edgeSensitivity),
    '--glow-color': parseHslTriple(glowColor),
    '--border-radius': `${borderRadius}px`,
    '--glow-padding': `${glowRadius}px`,
    '--glow-intensity': String(glowIntensity),
    '--cone-spread': String(coneSpread),
    '--glow-c1': colors[0] ?? '#3b82f6',
    '--glow-c2': colors[1] ?? '#38bdf8',
    '--glow-c3': colors[2] ?? '#818cf8',
    ...style,
  } as React.CSSProperties;

  return (
    <div
      ref={cardRef}
      style={cssVars}
      onPointerLeave={handleReset}
      className={cn('border-glow-card', className)}
    >
      <div className={cn('border-glow-card__inner', innerClassName)}>{children}</div>
    </div>
  );
}

export default BorderGlow;
