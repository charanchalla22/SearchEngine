'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export type InteractiveGlassVariant = 'frosted' | 'periwinkle' | 'refraction';

interface InteractiveGlassOrbProps {
  variant?: InteractiveGlassVariant;
  className?: string;
  children?: React.ReactNode;
  maxTranslate?: number;
  maxTilt?: number;
  hoverScale?: number;
  onActivate?: () => void;
  ariaLabel?: string;
}

/**
 * Cursor-responsive optical glass sphere driven by GSAP quickTo (zero React re-renders per frame).
 * Keep scroll transforms on an outer parent wrapper so ScrollTrigger never collides with pointer motion.
 */
export function InteractiveGlassOrb({
  variant = 'frosted',
  className,
  children,
  maxTranslate = 15,
  maxTilt = 6.5,
  hoverScale = 1.05,
  onActivate,
  ariaLabel,
}: InteractiveGlassOrbProps) {
  const orbRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const orb = orbRef.current;
    if (!orb || reducedMotion || typeof window === 'undefined') return;

    let cleanup = () => {};
    let active = true;

    const init = async () => {
      const { default: gsap } = await import('gsap');
      if (!active || !orbRef.current) return;

      gsap.set(orb, { transformPerspective: 900 });
      const qX = gsap.quickTo(orb, 'x', { duration: 0.45, ease: 'power3.out' });
      const qY = gsap.quickTo(orb, 'y', { duration: 0.45, ease: 'power3.out' });
      const qRX = gsap.quickTo(orb, 'rotationX', { duration: 0.45, ease: 'power3.out' });
      const qRY = gsap.quickTo(orb, 'rotationY', { duration: 0.45, ease: 'power3.out' });
      const qScaleX = gsap.quickTo(orb, 'scaleX', { duration: 0.5, ease: 'power3.out' });
      const qScaleY = gsap.quickTo(orb, 'scaleY', { duration: 0.5, ease: 'power3.out' });
      const qScale = (v: number) => {
        qScaleX(v);
        qScaleY(v);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const rect = orb.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const radius = Math.max(rect.width, rect.height) * 0.55;
        const dist = Math.hypot(dx, dy);

        // Magnetic proximity zone: react subtly within 1.4x orb radius
        const range = radius * 1.45;
        if (dist > range) {
          qX(0);
          qY(0);
          qRX(0);
          qRY(0);
          qScale(1);
          if (ringRef.current) ringRef.current.style.opacity = '0';
          return;
        }

        const falloff = 1 - Math.min(1, dist / range);
        const nx = dx / Math.max(1, radius);
        const ny = dy / Math.max(1, radius);
        const clampedX = Math.max(-1, Math.min(1, nx));
        const clampedY = Math.max(-1, Math.min(1, ny));

        qX(clampedX * maxTranslate * (0.45 + 0.55 * falloff));
        qY(clampedY * maxTranslate * (0.45 + 0.55 * falloff));
        qRX(-clampedY * maxTilt * falloff);
        qRY(clampedX * maxTilt * falloff);
        qScale(1 + (hoverScale - 1) * falloff);

        if (highlightRef.current) {
          const pctX = Math.round(((clampedX + 1) * 0.5) * 70 + 15);
          const pctY = Math.round(((clampedY + 1) * 0.5) * 70 + 15);
          highlightRef.current.style.background =
            variant === 'periwinkle'
              ? `radial-gradient(circle at ${pctX}% ${pctY}%, rgba(147,197,253,0.42) 0%, rgba(59,130,246,0.16) 44%, transparent 72%)`
              : `radial-gradient(circle at ${pctX}% ${pctY}%, var(--orb-specular) 0%, transparent 62%)`;
        }
        if (ringRef.current) {
          ringRef.current.style.opacity = String(0.3 + falloff * 0.55);
        }
      };

      const resetAll = () => {
        gsap.to(orb, {
          x: 0,
          y: 0,
          rotationX: 0,
          rotationY: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.72,
          ease: 'power3.out',
        });
        if (ringRef.current) {
          ringRef.current.style.opacity = '0';
        }
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      orb.addEventListener('pointerleave', resetAll);

      cleanup = () => {
        window.removeEventListener('pointermove', onPointerMove);
        orb.removeEventListener('pointerleave', resetAll);
        gsap.killTweensOf(orb);
      };
    };

    init();

    return () => {
      active = false;
      cleanup();
    };
  }, [hoverScale, maxTilt, maxTranslate, reducedMotion, variant]);

  const surfaceClass =
    variant === 'periwinkle'
      ? 'glass-orb-periwinkle border-[var(--accent)]/35'
      : variant === 'refraction'
        ? 'glass-orb--refraction border-[var(--glass-highlight)]'
        : 'glass-orb--ambient border-[var(--glass-border)]';

  return (
    <div
      ref={orbRef}
      role={onActivate ? 'button' : undefined}
      tabIndex={onActivate ? 0 : undefined}
      aria-label={ariaLabel}
      onClick={onActivate}
      onKeyDown={(e) => {
        if (onActivate && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onActivate();
        }
      }}
      style={{ transformStyle: 'preserve-3d' }}
      className={cn(
        'relative rounded-full border backdrop-blur-xl transition-[border-color,transform] duration-300 will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
        onActivate && 'cursor-pointer active:scale-[0.985]',
        surfaceClass,
        className
      )}
    >
      {/* Radiating perimeter ring on proximity/hover */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none -inset-2.5 absolute rounded-full border border-[var(--accent)]/45 opacity-0 transition-opacity duration-300"
      />

      {/* Dynamic pointer-tracking internal specular light reflection */}
      <div
        ref={highlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-200"
        style={{
          background:
            variant === 'periwinkle'
              ? 'radial-gradient(circle at 32% 28%, rgba(147,197,253,0.3) 0%, rgba(59,130,246,0.12) 45%, transparent 72%)'
              : 'radial-gradient(circle at 30% 26%, var(--orb-specular) 0%, transparent 58%)',
        }}
      />

      {/* Crisp upper curved optical specular arc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[12%] right-[12%] top-[2%] h-[34%] rounded-full opacity-90 dark:opacity-25"
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 50% 10%, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.16) 52%, transparent 78%)',
        }}
      />

      {/* Crisp inner hairline rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1px] rounded-full border border-[var(--glass-highlight)] opacity-60 dark:opacity-45"
      />

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
